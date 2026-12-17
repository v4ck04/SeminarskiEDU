from ui.navigation.routes import R, safe_next


def test_safe_next_blocks_open_redirects():
    assert safe_next("/omiljeni") == "/omiljeni"
    assert safe_next("//evil.example") == R.HOME
    assert safe_next("https://evil.example") == R.HOME
    assert safe_next(None) == R.HOME


def test_login_next_is_encoded():
    assert R.login_next("/liste/5") == "/prijava?next=%2Fliste%2F5"


def test_route_builders():
    assert R.video("dQw4w9WgXcQ") == "/video/dQw4w9WgXcQ"
    assert R.videos() == "/video"
    assert R.videos("šljive i đuveč", "muzika", "popular", 2) == "/video?q=%C5%A1ljive+i+%C4%91uve%C4%8D&kategorija=muzika&sort=popular&strana=2"
    assert R.videos(sort="newest", page=1) == "/video"
    assert R.shared_list("abc") == "/deljeno/abc"


def test_with_query_drops_empty_values_and_first_page():
    assert R.with_query(R.ADMIN_USERS) == R.ADMIN_USERS
    assert R.with_query(R.ADMIN_USERS, q="  ", uloga=None, strana=1) == R.ADMIN_USERS
    assert R.with_query(R.ADMIN_USERS, q="petar perić", strana=2) == "/admin/korisnici?q=petar+peri%C4%87&strana=2"
