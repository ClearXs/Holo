
from backend.config.configure import Configure
from backend.util.browser import ChromeBrowser

complex_url = "https://bot.sannysoft.com"


def test_browser():
    browser = ChromeBrowser()

    browser.go_to(complex_url)

    data_dir = Configure.data_dir

    browser.screenshot(data_dir / "screenshot.png")

    browser.close()


def test_get_current_page():

    browser = ChromeBrowser()

    browser.go_to(complex_url)

    page = browser.get_current_page()

    browser.close()


def test_markdownify():

    browser = ChromeBrowser()

    browser.go_to(complex_url)

    page_source = browser.get_current_page()

    import markdownify

    page_content = markdownify.markdownify(page_source)

    assert page_content is not None

    browser.close()
