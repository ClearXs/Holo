import os
import shutil
import sys
import random
import time

import chromedriver_autoinstaller
from pydantic import BaseModel
from selenium import webdriver
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.common.exceptions import TimeoutException, WebDriverException


from backend.util import logger


class BrowserState(BaseModel):
    tabs: str


def get_chrome_path() -> str:
    """Get the path to the Chrome executable."""
    if sys.platform.startswith("win"):
        paths = [
            "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
            "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
            os.path.join(os.environ.get("LOCALAPPDATA", ""),
                         "Google\\Chrome\\Application\\chrome.exe")  # User install
        ]
    elif sys.platform.startswith("darwin"):  # macOS
        paths = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
                 "/Applications/Google Chrome Beta.app/Contents/MacOS/Google Chrome Beta"]
    else:  # Linux
        paths = ["/usr/bin/google-chrome",
                 "/opt/chrome/chrome",
                 "/usr/bin/chromium-browser",
                 "/usr/bin/chromium",
                 "/usr/local/bin/chrome",
                 "/opt/google/chrome/chrome-headless-shell",
                 # "/app/chrome_bundle/chrome136/chrome-linux64"
                 ]

    for path in paths:
        if os.path.exists(path) and os.access(path, os.X_OK):
            return path
    print("Looking for Google Chrome in these locations failed:")
    print('\n'.join(paths))
    chrome_path_env = os.environ.get("CHROME_EXECUTABLE_PATH")
    if chrome_path_env and os.path.exists(chrome_path_env) and os.access(chrome_path_env, os.X_OK):
        return chrome_path_env
    path = input(
        "Google Chrome not found. Please enter the path to the Chrome executable: ")
    if os.path.exists(path) and os.access(path, os.X_OK):
        os.environ["CHROME_EXECUTABLE_PATH"] = path
        print(f"Chrome path saved to environment variable CHROME_EXECUTABLE_PATH")
        return path
    return None


def get_random_user_agent() -> str:
    """Get a random user agent string with associated vendor."""
    user_agents = [
        {
            "ua": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
            "vendor": "Google Inc."},
        {
            "ua": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
            "vendor": "Apple Inc."},
        {"ua": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
         "vendor": "Google Inc."},
    ]
    return random.choice(user_agents)


def install_chromedriver() -> str:
    """
    Install the ChromeDriver if not already installed. Return the path.
    """
    chromedriver_path = shutil.which("chromedriver")
    if not chromedriver_path:
        try:
            print("ChromeDriver not found, attempting to install automatically...")
            chromedriver_path = chromedriver_autoinstaller.install()
        except Exception as e:
            raise FileNotFoundError(
                "ChromeDriver not found and could not be installed automatically. "
                "Please install it manually from https://chromedriver.chromium.org/downloads."
                "and ensure it's in your PATH or specify the path directly."
                "See know issues in readme if your chrome version is above 115."
            ) from e
    if not chromedriver_path:
        raise FileNotFoundError(
            "ChromeDriver not found. Please install it or add it to your PATH.")
    return chromedriver_path


def create_driver(headless=True, stealth_mode=True, crx_path="./crx/nopecha.crx", lang="en"):
    """Create a Chrome WebDriver instance."""

    # create chrome options
    chrome_options = Options()
    user_agent = get_random_user_agent()
    chrome_path = get_chrome_path()

    if not chrome_path:
        raise FileNotFoundError("Google Chrome not found. Please install it.")
    chrome_options.binary_location = chrome_path

    if headless:
        chrome_options.add_argument("--headless=new")
        chrome_options.add_argument("--disable-gpu")
        chrome_options.add_argument("--disable-webgl")

    width, height = (1920, 1080)
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument('--disable-dev-shm-usage')
    chrome_options.add_argument(
        f"--accept-lang={lang}-{lang.upper()},{lang};q=0.9")
    chrome_options.add_argument("--disable-extensions")
    chrome_options.add_argument("--disable-background-timer-throttling")
    chrome_options.add_argument("--timezone=Europe/Paris")
    chrome_options.add_argument('--remote-debugging-port=9222')
    chrome_options.add_argument('--disable-background-timer-throttling')
    chrome_options.add_argument('--disable-backgrounding-occluded-windows')
    chrome_options.add_argument('--disable-renderer-backgrounding')
    chrome_options.add_argument('--disable-features=TranslateUI')
    chrome_options.add_argument('--disable-ipc-flooding-protection')
    chrome_options.add_argument("--mute-audio")
    chrome_options.add_argument("--disable-notifications")
    chrome_options.add_argument("--autoplay-policy=user-gesture-required")
    chrome_options.add_argument(
        "--disable-features=SitePerProcess,IsolateOrigins")
    chrome_options.add_argument(
        "--enable-features=NetworkService,NetworkServiceInProcess")
    chrome_options.add_argument(
        "--disable-blink-features=AutomationControlled")
    chrome_options.add_argument(f'user-agent={user_agent["ua"]}')
    chrome_options.add_argument(f'--window-size={width},{height}')

    if not stealth_mode:
        if os.path.exists(crx_path):
            chrome_options.add_extension(crx_path)

    chromedriver_path = install_chromedriver()

    service = Service(chromedriver_path)

    driver = webdriver.Chrome(service=service, options=chrome_options)

    return driver


class ChromeBrowser:

    def __init__(self,
                 headless=True,
                 stealth_mode=True,
                 crx_path="./crx/nopecha.crx",
                 lang="en"):
        self.headless = headless
        self.stealth_mode = stealth_mode
        self.crx_path = crx_path
        self.lang = lang

        self.driver = None

        import os
        root = os.getcwd()
        self.js_scripts_folder = root + "/chatbi/util/web_scripts"

    def get_current_url(self):
        return self._get_driver().current_url

    def get_page_title(self):
        return self._get_driver().title

    def load_js(self, file_name: str) -> str:
        """Load javascript from script folder to inject to page."""
        path = os.path.join(self.js_scripts_folder, file_name)
        logger.info(f"Loading js at {path}")
        try:
            with open(path, 'r') as f:
                return f.read()
        except FileNotFoundError as e:
            raise Exception(f"Could not find: {path}") from e
        except Exception as e:
            raise e

    def human_scroll(self):
        for _ in range(random.randint(1, 3)):
            scroll_pixels = random.randint(150, 1200)
            self._get_driver().execute_script(
                f"window.scrollBy(0, {scroll_pixels});")
            time.sleep(random.uniform(0.5, 2.0))
            if random.random() < 0.4:
                self._get_driver().execute_script(
                    f"window.scrollBy(0, -{random.randint(50, 300)});")
                time.sleep(random.uniform(0.3, 1.0))

    def go_to(self, url: str):
        time.sleep(random.uniform(0.4, 2.5))
        try:
            self._get_driver().get(url)
            time.sleep(random.uniform(0.01, 0.3))
            try:
                wait = WebDriverWait(self._get_driver(), timeout=10)
                wait.until(
                    lambda driver: (
                        not any(keyword in driver.page_source.lower()
                                for keyword in ["checking your browser", "captcha"])
                    ),
                    message="stuck on 'checking browser' or verification screen"
                )
            except TimeoutException:
                logger.warning(
                    "Timeout while waiting for page to bypass 'checking your browser'")
            time.sleep(random.uniform(0.01, 0.2))
            self.human_scroll()
            logger.log(f"Navigated to: {url}")
            return True
        except TimeoutException as e:
            logger.error(f"Timeout waiting for {url} to load: {str(e)}")
            return False
        except WebDriverException as e:
            logger.error(f"Error navigating to {url}: {str(e)}")
            return False
        except Exception as e:
            logger.error(f"Fatal error with go_to method on {url}:\n{str(e)}")
            raise e

    def scroll_bottom(self) -> bool:
        """Scroll to the bottom of the page."""
        try:
            logger.info("Scrolling to the bottom of the page...")
            self._get_driver().execute_script(
                "window.scrollTo(0, document.body.scrollHeight);"
            )
            time.sleep(0.5)
            return True
        except Exception as e:
            self.logger.error(f"Error scrolling: {str(e)}")
            return False

    def screenshot(self, filepath: str):
        """Take a screenshot of the current page, attempt to capture the full page by zooming out."""
        logger.info("Taking full page screenshot...")
        time.sleep(0.1)
        try:
            self._get_driver().execute_script(
                "return document.body.style.zoom || 1;")
            self._get_driver().execute_script("document.body.style.zoom='75%'")
            time.sleep(0.1)
            self._get_driver().save_screenshot(filepath)
            logger.info(f"Full page screenshot saved as {filepath}")
        except Exception as e:
            logger.error(f"Error taking full page screenshot: {str(e)}")
            return False
        finally:
            self._get_driver().execute_script(f"document.body.style.zoom='1'")
        return True

    def get_current_page(self):
        return self._get_driver().page_source

    def close(self):
        logger.debug("close browser")
        self._get_driver().quit()

    def _get_driver(self):

        if self.driver is None:
            self.driver = create_driver(
                headless=self.headless,
                stealth_mode=self.stealth_mode,
                crx_path=self.crx_path,
                lang=self.lang
            )

        return self.driver
