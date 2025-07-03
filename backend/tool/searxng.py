import requests
from bs4 import BeautifulSoup

from backend.config.configure import Configure
from backend.llms.types import Tool


class SearxngTool(Tool):

    name: str = "Searxng"
    description: str = "A tool to perform web searches using SearxNG."
    parameters: dict = {
        "type": "object",
        "properties": {
            "query": {
                "type": "string",
                "description": "The search query to perform."
            },
            "page": {
                "type": "integer",
                "default": 1,
                "description": "The page number of the search results to retrieve."
            },
            "categories": {
                "type": "string",
                "enum": ["general", "images", "videos", "news", "map", "science", "music",],
                "default": "general",
                "description": "The categories to search in, e.g., 'general', 'images', 'videos', 'news', 'map', 'science', 'music'."
            }
        },
        "required": ["query"]
    }

    def __init__(self):
        super().__init__(self.name, self.description, self.parameters)
        self.base_url = Configure.config.searxng.base_url
        self.user_agent = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36"

    async def exec(self, query: str, page: int = 1, categories: str = "general") -> str:
        search_url = f"{self.base_url}/search"
        headers = {
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
            'Accept-Language': 'en-US,en;q=0.9',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'Content-Type': 'application/x-www-form-urlencoded',
            'Pragma': 'no-cache',
            'Upgrade-Insecure-Requests': '1',
            'User-Agent': self.user_agent
        }
        data = f"q={query}&categories={categories}&pageno={page}&language=auto&time_range=&safesearch=0&theme=simple".encode(
            'utf-8')

        try:
            response = requests.post(
                search_url, headers=headers, data=data, verify=False)
            response.raise_for_status()
            html_content = response.text
            soup = BeautifulSoup(html_content, 'html.parser')
            results = []
            for article in soup.find_all('article', class_='result'):
                url_header = article.find('a', class_='url_header')
                if url_header:
                    url = url_header['href']
                    title = article.find('h3').text.strip(
                    ) if article.find('h3') else "No Title"
                    description = article.find('p', class_='content').text.strip(
                    ) if article.find('p', class_='content') else "No Description"
                    results.append(
                        f"Title:{title}\nSnippet:{description}\nLink:{url}")
            if len(results) == 0:
                return "No search results, web search failed."

            return "\n\n".join(results)
        except requests.exceptions.RequestException as e:
            raise Exception(
                "\nSearxng search failed. did you run start_services.sh? is docker still running?") from e

    def to_nl_des(self):
        return super().to_nl_des()
