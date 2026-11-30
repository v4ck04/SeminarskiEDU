# Render an exported scene (src/engine/tools/blender_export.mjs) with Blender (4.2+ / 5.x).
#   blender -b -P blender/render_blender.py -- out/blender/<id> [--from 0] [--to 99999] [--engine eevee|cycles] [--samples 32] [--scale 100]
# Writes <dir>/frames/f00000.png ...; frames that already exist are skipped (stop and resume any time).
# Look: the same 2D cut-out characters (unlit, alpha-clipped) and toon-shaded sets, now lit by a real Blender sun with soft
# ray-traced shadows + sky light. Colour management 'Standard' so the flat palette stays exact.
import bpy, sys, os, json, math, base64, struct, time
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
D = os.path.abspath(argv[0] if argv and not argv[0].startswith('--') else 'out/blender/07_junk')
opt = {'from': 0, 'to': 10 ** 9, 'engine': 'eevee', 'samples': 32, 'scale': 100}
for i, a in enumerate(argv):
    if a.startswith('--') and i + 1 < len(argv): opt[a[2:]] = argv[i + 1]
F0, F1, SCALE = int(opt['from']), int(opt['to']), int(opt['scale'])
SC = os.path.join(D, 'scene'); OUT = os.path.join(D, opt.get('out', 'frames')); os.makedirs(OUT, exist_ok=True)
info = json.load(open(os.path.join(SC, 'info.json')))
MATS = json.load(open(os.path.join(SC, 'materials.json')))
GEO = {}
with open(os.path.join(SC, 'geoms.jsonl')) as fh:
    for line in fh:
        g = json.loads(line); GEO[g['k']] = g

# three.js is Y-up, Blender is Z-up: world' = C @ world
C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
def m4(a):  # three.js column-major 16 -> Blender Matrix
    return Matrix(((a[0], a[4], a[8], a[12]), (a[1], a[5], a[9], a[13]), (a[2], a[6], a[10], a[14]), (a[3], a[7], a[11], a[15])))
def floats(s): return struct.unpack('<%df' % (len(base64.b64decode(s)) // 4), base64.b64decode(s)) if s else None
def uints(s): return struct.unpack('<%dI' % (len(base64.b64decode(s)) // 4), base64.b64decode(s)) if s else None
def srgb(h, a=1.0):
    h = (h or '#ffffff').lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]; return (*lin, a)

# ---------------- scene setup ----------------
sc = bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
eng = opt['engine'].lower()
if eng == 'cycles':
    sc.render.engine = 'CYCLES'; sc.cycles.samples = int(opt['samples']); sc.cycles.use_denoising = True
    try:
        prefs = bpy.context.preferences.addons['cycles'].preferences
        for dt in ('OPTIX', 'CUDA', 'HIP', 'METAL', 'ONEAPI'):
            try: prefs.compute_device_type = dt; prefs.get_devices(); sc.cycles.device = 'GPU'; break
            except Exception: pass
    except Exception: pass
else:
    ids = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
    sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in ids else 'BLENDER_EEVEE'
    ee = sc.eevee
    for k, v in (('taa_render_samples', int(opt['samples'])), ('use_shadows', True), ('use_raytracing', False), ('shadow_ray_count', 2), ('shadow_step_count', 6), ('use_soft_shadows', True), ('use_gtao', True)):
        try: setattr(ee, k, v)
        except Exception: pass
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = info['width'], info['height'], SCALE
sc.render.fps = info['fps']; sc.render.image_settings.file_format = 'PNG'; sc.render.film_transparent = False
try: sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
except Exception: pass
TOON = sc.render.engine != 'CYCLES'

cam_data = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_data); sc.collection.objects.link(cam); sc.camera = cam
cam_data.sensor_fit = 'VERTICAL'
sun_data = bpy.data.lights.new('sun', 'SUN'); sun = bpy.data.objects.new('sun', sun_data); sc.collection.objects.link(sun)
sun_data.angle = math.radians(2.5)
try: sun_data.use_shadow = True
except Exception: pass
world = bpy.data.worlds.new('world'); sc.world = world; world.use_nodes = True
bgn = world.node_tree.nodes['Background']

# ---------------- look v2: practical lights per place, ink lines, depth of field, glow + vignette ----------------
LOOK = {}
for cand in (os.path.join(os.path.dirname(os.path.abspath(__file__)), 'looks', info['video'] + '.json'),):
    if os.path.exists(cand): LOOK = json.load(open(cand))
NOLOOK = opt.get('look', '1') == '0'
if NOLOOK: LOOK = {}
col_lines = bpy.data.collections.new('withLines'); sc.collection.children.link(col_lines)
col_flat = bpy.data.collections.new('noLines'); sc.collection.children.link(col_flat)
if LOOK.get('lines'):
    sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'
    sc.render.line_thickness = LOOK['lines'].get('px', 2.0) * info['height'] / 1080 * SCALE / 100
    vl = sc.view_layers[0]; vl.use_freestyle = True; fs = vl.freestyle_settings
    for ls in list(fs.linesets): fs.linesets.remove(ls)
    ls = fs.linesets.new('ink'); ls.select_by_collection = True; ls.collection = col_lines
    ls.select_silhouette, ls.select_border, ls.select_crease, ls.select_external_contour = True, True, True, True
    fs.crease_angle = math.radians(120)
    ls.linestyle.color = srgb(LOOK['lines'].get('color', '#241726'))[:3]; ls.linestyle.thickness = 1.0
PLIGHTS = []
for pl in LOOK.get('places', []):
    objs = []
    for i, L in enumerate(pl.get('lights', [])):
        ld = bpy.data.lights.new('%s_%d' % (pl['name'], i), 'POINT'); ld.energy = L.get('w', 50); ld.color = srgb(L.get('color', '#ffffff'))[:3]
        ld.shadow_soft_size = L.get('r', 0.2)
        lo = bpy.data.objects.new(ld.name, ld); lo.location = C @ Vector(L['p']); sc.collection.objects.link(lo); objs.append(lo)
    PLIGHTS.append((pl, objs))
def place_of(x):
    for pl, objs in PLIGHTS:
        if pl['x'][0] <= x <= pl['x'][1]: return pl
    return None
if LOOK:
    cam_data.dof.use_dof = True; cam_data.dof.aperture_fstop = LOOK.get('fstop', 2.0); cam_data.dof.aperture_blades = 6
    # compositor: glow on the bright bits + a soft vignette
    try:
        if 'compositing_node_group' in bpy.types.Scene.bl_rna.properties:
            ng = bpy.data.node_groups.new('comp', 'CompositorNodeTree'); sc.compositing_node_group = ng
            gin = ng.nodes.new('NodeGroupInput'); gout = ng.nodes.new('NodeGroupOutput')
            ng.interface.new_socket('Image', in_out='INPUT', socket_type='NodeSocketColor'); ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
            rl = ng.nodes.new('CompositorNodeRLayers'); src = rl.outputs['Image']; fin = lambda sock: ng.links.new(sock, gout.inputs[0])
        else:
            sc.use_nodes = True; ng = sc.node_tree
            for n in list(ng.nodes): ng.nodes.remove(n)
            rl = ng.nodes.new('CompositorNodeRLayers'); src = rl.outputs['Image']; comp = ng.nodes.new('CompositorNodeComposite'); fin = lambda sock: ng.links.new(sock, comp.inputs[0])
        cur = src
        if LOOK.get('glow', 0) > 0:
            gl = ng.nodes.new('CompositorNodeGlare'); ng.links.new(cur, gl.inputs[0])
            for k, v in (('glare_type', 'FOG_GLOW'), ('quality', 'MEDIUM'), ('threshold', 0.85), ('mix', LOOK['glow'] - 1.0), ('size', 7)):
                try: setattr(gl, k, v)
                except Exception: pass
            for k, v in (('Type', 'Fog Glow'), ('Threshold', 0.85), ('Strength', LOOK['glow']), ('Size', 0.5)):
                try: gl.inputs[k].default_value = v
                except Exception: pass
            cur = gl.outputs[0]
        if LOOK.get('vignette', 0) > 0:
            el = ng.nodes.new('CompositorNodeEllipseMask')
            for k, v in (('width', 1.15), ('height', 1.05)):
                try: setattr(el, k, v)
                except Exception: pass
            for k, v in (('Size', (1.15, 1.05)),):
                try: el.inputs[k].default_value = v
                except Exception: pass
            bl = ng.nodes.new('CompositorNodeBlur')
            for k, v in (('size_x', 300), ('size_y', 300), ('use_relative', False)):
                try: setattr(bl, k, v)
                except Exception: pass
            try: bl.inputs['Size'].default_value = (300, 300)
            except Exception: pass
            ng.links.new(el.outputs[0], bl.inputs[0])
            try: rmp = ng.nodes.new('CompositorNodeMapRange')
            except Exception: rmp = ng.nodes.new('ShaderNodeMapRange')
            ng.links.new(bl.outputs[0], rmp.inputs[0]); rmp.inputs[3].default_value = 1 - LOOK['vignette']; rmp.inputs[4].default_value = 1.0
            try:
                mx = ng.nodes.new('CompositorNodeMixRGB'); mx.blend_type = 'MULTIPLY'; ng.links.new(cur, mx.inputs[1]); ng.links.new(rmp.outputs[0], mx.inputs[2]); mx.inputs[0].default_value = 1.0; cur = mx.outputs[0]
            except Exception:
                mx = ng.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1.0
                ng.links.new(cur, mx.inputs[6]); ng.links.new(rmp.outputs[0], mx.inputs[7]); cur = mx.outputs[2]
        fin(cur)
    except Exception as e:
        print('compositor skipped:', e)
        try: sc.compositing_node_group = None
        except Exception: pass
        try: sc.use_nodes = False
        except Exception: pass

# ---------------- textures / materials ----------------
IMG = {}
def image(k):
    if k not in IMG:
        im = bpy.data.images.load(os.path.join(SC, 'textures', k + '.png')); im.alpha_mode = 'STRAIGHT'; IMG[k] = im
    return IMG[k]
MAT = {}
def material(k):
    if k in MAT: return MAT[k]
    r = MATS[k]; m = bpy.data.materials.new(k); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links
    for n in list(N): N.remove(n)
    out = N.new('ShaderNodeOutputMaterial')
    base = N.new('ShaderNodeRGB'); base.outputs[0].default_value = srgb(r['color'])
    col, alpha = base.outputs[0], None
    if r.get('map'):
        tx = N.new('ShaderNodeTexImage'); tx.image = image(r['map']); tx.interpolation = 'Closest' if r.get('nearest') else 'Linear'
        tx.extension = 'REPEAT' if r.get('wrap') else 'EXTEND'
        rep, off = r.get('rep') or [1, 1], r.get('off') or [0, 0]
        if rep != [1, 1] or off != [0, 0] or r.get('rot'):
            uv = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (rep[0], rep[1], 1)
            mp.inputs['Location'].default_value = (off[0], off[1], 0); mp.inputs['Rotation'].default_value = (0, 0, r.get('rot') or 0)
            L.new(uv.outputs['UV'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], tx.inputs['Vector'])
        mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
        L.new(col, mul.inputs[6]); L.new(tx.outputs['Color'], mul.inputs[7]); col = mul.outputs[2]; alpha = tx.outputs['Alpha']
    if r.get('vcol'):
        va = N.new('ShaderNodeVertexColor'); mv = N.new('ShaderNodeMix'); mv.data_type = 'RGBA'; mv.blend_type = 'MULTIPLY'; mv.inputs['Factor'].default_value = 1
        L.new(col, mv.inputs[6]); L.new(va.outputs['Color'], mv.inputs[7]); col = mv.outputs[2]
    unlit = r['type'] in ('MeshBasicMaterial', 'SpriteMaterial')
    if unlit:
        sh = N.new('ShaderNodeEmission'); L.new(col, sh.inputs['Color']); sh.inputs['Strength'].default_value = 1.0
    elif TOON:
        # toon: diffuse light -> Shader to RGB -> 3-step ramp -> x base colour (+ emissive) -> emission
        dif = N.new('ShaderNodeBsdfDiffuse'); dif.inputs['Color'].default_value = (1, 1, 1, 1)
        s2r = N.new('ShaderNodeShaderToRGB'); L.new(dif.outputs[0], s2r.inputs[0])
        if LOOK:   # look v2: soft coloured light (lamps tint the room), lifted shadows, a gentle cool shadow hue
            va = N.new('ShaderNodeVectorMath'); va.operation = 'MULTIPLY_ADD'; L.new(s2r.outputs['Color'], va.inputs[0])
            va.inputs[1].default_value = (0.78, 0.78, 0.78); va.inputs[2].default_value = (0.30, 0.31, 0.38)
            cl_ = N.new('ShaderNodeVectorMath'); cl_.operation = 'MINIMUM'; L.new(va.outputs[0], cl_.inputs[0]); cl_.inputs[1].default_value = (1.25, 1.22, 1.18)
            lm = N.new('ShaderNodeMix'); lm.data_type = 'RGBA'; lm.blend_type = 'MULTIPLY'; lm.inputs['Factor'].default_value = 1
            L.new(col, lm.inputs[6]); L.new(cl_.outputs[0], lm.inputs[7]); c2 = lm.outputs[2]
        else:
            bw = N.new('ShaderNodeRGBToBW'); L.new(s2r.outputs['Color'], bw.inputs[0])
            ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'EASE'
            e = ramp.color_ramp.elements; e[0].position, e[0].color = 0.10, (0.50, 0.52, 0.62, 1); e[1].position, e[1].color = 0.42, (1, 1, 1, 1)
            mid = e.new(0.22); mid.color = (0.74, 0.74, 0.80, 1)
            L.new(bw.outputs[0], ramp.inputs['Fac'])
            lm = N.new('ShaderNodeMix'); lm.data_type = 'RGBA'; lm.blend_type = 'MULTIPLY'; lm.inputs['Factor'].default_value = 1
            L.new(col, lm.inputs[6]); L.new(ramp.outputs['Color'], lm.inputs[7]); c2 = lm.outputs[2]
        if r.get('emissive') and r['emissive'] != '#000000':
            ad = N.new('ShaderNodeMix'); ad.data_type = 'RGBA'; ad.blend_type = 'ADD'; ad.inputs['Factor'].default_value = 1
            L.new(c2, ad.inputs[6]); ad.inputs[7].default_value = srgb(r['emissive']); c2 = ad.outputs[2]
        sh = N.new('ShaderNodeEmission'); L.new(c2, sh.inputs['Color'])
    else:
        sh = N.new('ShaderNodeBsdfPrincipled'); L.new(col, sh.inputs['Base Color']); sh.inputs['Roughness'].default_value = 0.8
        if r.get('emissive') and r['emissive'] != '#000000':
            sh.inputs['Emission Color'].default_value = srgb(r['emissive']); sh.inputs['Emission Strength'].default_value = 1.0
    final = sh.outputs[0]
    op = float(r.get('opacity', 1)) if r.get('transparent') else 1.0
    if unlit and op < 1 and alpha is None:   # see-through flat colour (contact blobs, glass): plain alpha on a black-backed Principled
        pr = N.new('ShaderNodeBsdfPrincipled'); L.new(col, pr.inputs['Base Color']); pr.inputs['Roughness'].default_value = 1.0
        try: pr.inputs['Specular IOR Level'].default_value = 0.0
        except Exception: pass
        L.new(col, pr.inputs['Emission Color']); pr.inputs['Emission Strength'].default_value = 1.0; pr.inputs['Alpha'].default_value = min(1.0, op * 1.4)
        L.new(pr.outputs[0], out.inputs['Surface']); m.use_backface_culling = False
        for attr, val in (('surface_render_method', 'DITHERED'), ('blend_method', 'HASHED'), ('use_transparent_shadow', True)):
            try: setattr(m, attr, val)
            except Exception: pass
        MAT[k] = m; return m
    if not (r.get('transparent') or r.get('alphaTest', 0) > 0): alpha = None   # three.js ignores texture alpha on opaque materials
    if alpha is not None or op < 1:
        tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader')
        if alpha is not None and r.get('alphaTest', 0) > 0:   # alpha test -> hard cut
            gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = r['alphaTest']; L.new(alpha, gt.inputs[0]); fac = gt.outputs[0]
        elif alpha is not None:
            mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = op; L.new(alpha, mu.inputs[0]); fac = mu.outputs[0]
        else: fac = None
        if fac is not None: L.new(fac, mx.inputs['Fac'])
        else: mx.inputs['Fac'].default_value = op
        L.new(tr.outputs[0], mx.inputs[1]); L.new(final, mx.inputs[2]); final = mx.outputs[0]
        for attr, val in (('surface_render_method', 'DITHERED'), ('blend_method', 'CLIP' if r.get('alphaTest', 0) > 0 else 'HASHED')):
            try: setattr(m, attr, val)
            except Exception: pass
        if op < 1 or not r.get('depthWrite', True):
            try: m.use_transparency_overlap = False
            except Exception: pass
    L.new(final, out.inputs['Surface'])
    m.use_backface_culling = r.get('side', 0) == 0
    for attr, val in (('use_transparent_shadow', True), ('shadow_method', 'CLIP')):
        try: setattr(m, attr, val)
        except Exception: pass
    MAT[k] = m; return m

MESH = {}
def mesh(k):
    if k in MESH: return MESH[k]
    g = GEO[k]; P = floats(g['pos']); n = len(P) // 3
    verts = [(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) for i in range(n)]
    I = uints(g['idx']) if g.get('idx') else list(range(n))
    tris = [(I[i], I[i + 1], I[i + 2]) for i in range(0, len(I) - 2, 3)]
    me = bpy.data.meshes.new(k); me.from_pydata(verts, [], tris); me.update()
    UV = floats(g.get('uv'))
    if UV:
        uvl = me.uv_layers.new(name='UVMap')
        for li, lp in enumerate(me.loops): v = lp.vertex_index; uvl.data[li].uv = (UV[v * 2], UV[v * 2 + 1])
    CO = floats(g.get('col'))
    if CO:
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); isz = len(CO) // n
        for v in range(n): ca.data[v].color = (CO[v * isz], CO[v * isz + 1], CO[v * isz + 2], 1)
    if g.get('groups'):
        for (st, cnt, mi) in g['groups']:
            for t in range(st // 3, min(len(tris), (st + cnt) // 3)): me.polygons[t].material_index = mi
    NO = floats(g.get('nor'))
    if NO:
        try:
            me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
            me.normals_split_custom_set_from_vertices([(NO[v * 3], NO[v * 3 + 1], NO[v * 3 + 2]) for v in range(n)])
        except Exception: pass
    MESH[k] = me; return me

POOL = {}   # geometry key -> [objects]
def obj_for(gk, i):
    lst = POOL.setdefault(gk, [])
    while len(lst) <= i:
        o = bpy.data.objects.new(gk + '.%d' % len(lst), mesh(gk)); col_flat.objects.link(o); lst.append(o)
    return lst[i]

def apply(fr):
    c = fr['cam']; cam.matrix_world = C @ m4(c['m']); cam_data.angle = math.radians(c['fov']); cam_data.clip_start = c['near']; cam_data.clip_end = c['far']
    amb = [0, 0, 0]
    for L in fr['lights']:
        if L['type'] == 'DirectionalLight':
            p, t = C @ Vector(L['pos']), C @ Vector(L['target']); d = (t - p).normalized()
            sun.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); sun_data.color = srgb(L['color'])[:3]; sun_data.energy = L['i'] * 0.9
        elif L['type'] in ('AmbientLight', 'HemisphereLight'):
            cc = srgb(L['color']); amb = [amb[j] + cc[j] * L['i'] * 0.12 for j in range(3)]
    camx = c['m'][12]; pl = place_of(camx)
    for p2, objs in PLIGHTS:
        for lo in objs: lo.hide_render = p2 is not pl
    if pl:
        sun_data.energy *= pl.get('sun', 1.0); sun_data.color = srgb(pl.get('sunColor', '#ffffff'))[:3]; amb = [a * pl.get('world', 1.0) for a in amb]
    bgn.inputs['Color'].default_value = (*amb, 1); bgn.inputs['Strength'].default_value = 1.0
    used = {}
    for row in fr['meshes']:
        gk, mk, fl = row[0], row[1], row[2]
        if gk not in GEO: continue
        i = used.get(gk, 0); used[gk] = i + 1
        o = obj_for(gk, i); o.matrix_world = C @ m4(row[3:19]); o.hide_render = False
        mks = mk.split(','); me = o.data
        while len(o.material_slots) < max(1, len(me.materials), len(mks)):
            me.materials.append(None)
        for si, slot in enumerate(o.material_slots):
            slot.link = 'OBJECT'; slot.material = material(mks[min(si, len(mks) - 1)])
        r0 = MATS[mks[0]]
        blob = r0['type'] == 'MeshBasicMaterial' and r0.get('color') == '#000000' and r0.get('opacity', 1) < 0.6 and not r0.get('map')
        if blob:
            o.matrix_world = Matrix.Translation((0, 0, 0.012)) @ o.matrix_world   # lift off the ground (depth fight)
            try: o.visible_shadow = False
            except Exception: pass
            continue   # soft contact blob under the feet (no shadow of its own)
        cut = r0['type'] == 'MeshBasicMaterial' and r0.get('alphaTest', 0) > 0   # character cut-out parts now cast real shadows
        try: o.visible_shadow = bool(fl & 1) or cut
        except Exception: pass
        inked = LOOK.get('lines') and r0['type'] != 'MeshBasicMaterial' and not r0.get('transparent') and r0.get('alphaTest', 0) == 0
        want, other = (col_lines, col_flat) if inked else (col_flat, col_lines)
        if o.name not in want.objects: want.objects.link(o)
        if o.name in other.objects: other.objects.unlink(o)
        if o.name in sc.collection.objects: sc.collection.objects.unlink(o)
    for gk, lst in POOL.items():
        for j in range(used.get(gk, 0), len(lst)): lst[j].hide_render = True
    if LOOK:   # focus: first thing hit along the view axis (the subject is framed in the middle)
        bpy.context.view_layer.update(); mw = cam.matrix_world; o0 = mw.translation; d = (mw.to_3x3() @ Vector((0, 0, -1))).normalized()
        best = None
        for dx, dy in ((0, 0), (0.04, 0), (-0.04, 0), (0, 0.06), (0, -0.06)):
            dd = (mw.to_3x3() @ Vector((dx, dy, -1))).normalized()
            hit, loc, *_ = sc.ray_cast(bpy.context.view_layer.depsgraph, o0, dd, distance=200)
            if hit:
                dist = (loc - o0).dot(d)
                if best is None or dist < best: best = dist
        cam_data.dof.focus_distance = best if best else 5.0

t0, done = time.time(), 0
with open(os.path.join(SC, 'frames.jsonl')) as fh:
    for line in fh:
        fr = json.loads(line); f = fr['f']
        if f < F0 or f > F1: continue
        path = os.path.join(OUT, 'f%05d.png' % f)
        if os.path.exists(path): continue
        apply(fr); sc.frame_set(f); sc.render.filepath = path
        bpy.ops.render.render(write_still=True); done += 1
        print('frame %d  %.1fs/frame' % (f, (time.time() - t0) / done), flush=True)
print('done', done, 'frames ->', OUT)
