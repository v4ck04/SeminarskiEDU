# Podloga od dve licencirane petlje (Orshot biblioteka): "News bed" i "Market update".
# Petlje se ponavljaju unutar svojih loop tačaka, a delovi se smenjuju sa pretapanjem od 2 s.
import numpy as np, subprocess, wave, sys
SR=44100; DUR=525.5
def load(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,dtype='<f4').reshape(-1,2)
def tile(x,a,b,n):
    seg=x[int(a*SR):int(b*SR)]; xf=int(.03*SR)
    out=np.zeros((n,2),'f4'); pos=0; L=len(seg)
    while pos<n:
        k=min(L,n-pos); out[pos:pos+k]+=seg[:k]
        pos+=L-xf
    return out
N=int(DUR*SR)
news=tile(load('audio/news-bed.m4a'),2.4,14.4,N)
mkt=tile(load('audio/market.m4a'),2.069,14.483,N)
t=np.arange(N)/SR
# 1 = news, 0 = market
pts=[(0,1),(205,1),(207,0),(332,0),(334,1),(410,1),(412,0),(497,0),(499,1),(DUR,1)]
w=np.interp(t,*zip(*pts))[:,None]
m=news*np.sqrt(w)+mkt*np.sqrt(1-w)
fade=(np.clip(t/1.5,0,1)*np.clip((DUR-t)/3,0,1))[:,None]
m*=fade
with wave.open(sys.argv[1],'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((np.clip(m,-1,1)*32767).astype('<i2').tobytes())
print('ok')
