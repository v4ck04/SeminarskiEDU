from ui.navigation.routes import R, safe_next


def test_safe_next_blocks_open_redirects():
    assert safe_next("/omiljeni") == "/omiljeni"
    assert safe_next("//evil.example") == R.HOME
    assert safe_next("https://evil.example") == R.HOME
    assert safe_next(None) == R.HOME


def test_login_next_is_encoded():
    assert R.login_next("/liste/5") == "/prijava?next=%2Fliste%2F5"


def test_route_builders():
    assert R.video(7) == "/video/7"
    assert R.shared_list("abc") == "/deljeno/abc"
