"""The route table builds and every page module imports cleanly."""

from pages.router import build_routes


def _paths(routes, prefix=""):
    for route in routes:
        path = prefix if route.index else f"{prefix}/{route.path}" if route.path else prefix
        if route.component and (route.index or route.path):
            yield path or "/"
        if route.children:
            yield from _paths(route.children, path)


def test_routes_cover_required_screens():
    paths = set(_paths(build_routes()))
    for required in [
        "/", "/video", "/video/:video_id", "/vesti", "/vesti/:slug", "/o-nama", "/kontakt", "/prijava",
        "/registracija", "/profil", "/omiljeni", "/liste", "/poruke", "/deljeno/:share_id", "/admin",
        "/admin/video", "/admin/vesti", "/admin/korisnici", "/admin/poruke", "/admin/kontakt",
    ]:
        assert required in paths, required
