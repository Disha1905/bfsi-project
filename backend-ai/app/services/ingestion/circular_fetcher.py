import feedparser

RSS_FEEDS = {
    'RBI':  'https://rbi.org.in/scripts/RSS.aspx',
    'SEBI': 'https://www.sebi.gov.in/rss.xml',
}

class CircularFetcher:
    def fetch_feed(self, regulator: str, url: str):
        feed = feedparser.parse(url)
        return feed.entries

    def fetch_all(self):
        for regulator, url in RSS_FEEDS.items():
            entries = self.fetch_feed(regulator, url)
            print(f'Fetched {len(entries)} from {regulator}')

fetcher = CircularFetcher()
