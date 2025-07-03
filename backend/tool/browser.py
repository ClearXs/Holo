from typing import Literal, Optional
from backend.config.configure import Configure
from backend.tool.searxng import SearxngTool
from backend.llms.types import Tool
from backend.util.browser import ChromeBrowser

browser_action = Literal['go_to', 'search',
                         'extract_content', 'scroll_down', 'scroll_up', 'done']


class BrowserTool(Tool):
    name: str = "browser"
    description: str = "Browse the web to find information."
    parameters: dict[str, str] = {
        "type": "object",
        "properties": {
            "state": {
                "type": "string",
                "enum": [
                    "go_to",
                    "search",
                    "extract_content",
                    "scroll_down",
                    "scroll_up",
                    "done"
                ],
                "default": "search",
                "description": f"""
                        The action to perform. Supported actions:
                        1. 'search' to perform a web search.
                        2. 'go_to' to navigate to a specific URL.
                        3. 'extract_content' to extract content from the current page.
                        4. 'scroll_down' to scroll down the current page.
                        5. 'scroll_up' to scroll up the current page.
                        6. 'done' accomplish browser tool use.
                """,
            },
            "url": {
                "type": "string",
                "description": "The URL to navigate to (required for 'go_to' action).",
            },
            "query": {
                "type": "string",
                "description": "The search query to use (required for 'search' action).",
            },
            "scroll_amount": {
                "type": "integer",
                "description": "Pixels to scroll (positive for down, negative for up) for 'scroll_down' or 'scroll_up' actions",
            },
            "result": {
                "type": "string",
                "description": "summary collect information not exceeding 1000 words"
            }

        },
        "required": ["query"],
        "dependencies": {
            "go_to": ["url"],
            "search": ["query"],
            "scroll_down": ["scroll_amount"],
            "scroll_up": ["scroll_amount"],
            "done": ['result']
        }
    }

    searxng_tool: SearxngTool

    browser: Optional[ChromeBrowser] = None

    def __init__(self):
        super().__init__(self.name, self.description, self.parameters)
        self.searxng_tool = SearxngTool()

    async def exec(self, action: browser_action, **kwargs):
        if action == 'go_to':
            url = kwargs.get('url')
            if not url:
                raise ValueError("URL is required for 'go_to' action.")
            return await self.navigate(url)
        elif action == 'extract_content':
            return self.get_current_page_source()

    async def navigate(self, url: str) -> bool:
        self._get_browser().go_to(url)

    def get_current_page_source(self) -> Optional[str]:
        """Get current page for html source"""
        return self._get_browser().get_current_page()

    def get_current_tab_info(self):
        url = self.get_current_page_url()
        title = self.get_current_page_title()

        return f"Title {title or 'N/A'} url {url or 'N/A'}"

    def get_current_page_title(self) -> Optional[str]:
        return self._get_browser().get_page_title()

    def get_current_page_url(self) -> Optional[str]:
        return self._get_browser().get_current_url()

    async def web_search(self, query: str) -> str:
        """
        Perform a web search using the Searxng tool.
        """
        return await self.searxng_tool.exec(query=query)

    def graceful_shutdown(self):
        browser = self._get_browser()
        if browser is not None:
            browser.close()

    def _get_browser(self):
        if self.browser is None:
            self.browser = ChromeBrowser(
                headless=Configure.config.browser.headless,
                stealth_mode=Configure.config.browser.stealth_mode,
                crx_path=Configure.config.browser.executable_path,
                lang=Configure.config.browser.lang
            )
        return self.browser

    def to_nl_des(self):
        return f"""
Tool Schema Definition:

{self.to_param()}
        """
