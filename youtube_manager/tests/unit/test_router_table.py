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
        "/admin/video", "/admin/vesti", "/admin/vesti/nova", "/admin/vesti/:news_id", "/admin/korisnici", "/admin/poruke", "/admin/kontakt",
    ]:
        assert required in paths, required


def test_new_news_route_precedes_edit_route():
    """`/admin/vesti/nova` must not be captured by `/admin/vesti/:news_id`."""
    admin = next(r for r in build_routes() if r.path == "admin")
    order = [r.path for r in admin.children]
    assert order.index("vesti/nova") < order.index("vesti/:news_id")


def test_admin_news_list_route_keeps_filters():
    from pages.admin_news import _list_route

    assert _list_route() == "/admin/vesti"
    assert _list_route("đuveč", "scheduled", 2) == "/admin/vesti?q=%C4%91uve%C4%8D&status=scheduled&strana=2"
    assert _list_route("  ", "all", 1) == "/admin/vesti"
