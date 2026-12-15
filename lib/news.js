const Parser = require("rss-parser");

// timeout stops one slow feed from freezing everything
const parser = new Parser({ timeout: 8000 });

// Add or remove feeds here. Each category is a tab on the page.
const FEEDS = {
  world: [
    { name: "BBC World", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
    { name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" },
  ],
  india: [
    { name: "The Hindu", url: "https://www.thehindu.com/news/national/feeder/default.rss" },
    { name: "Indian Express", url: "https://indianexpress.com/section/india/feed/" },
    { name: "Times of India", url: "https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms" },
  ],
  canada: [
    { name: "CBC Canada", url: "https://www.cbc.ca/webfeed/rss/rss-canada" },
    { name: "CBC Toronto", url: "https://www.cbc.ca/webfeed/rss/rss-canada-toronto" },
    { name: "Globe and Mail", url: "https://www.theglobeandmail.com/arc/outboundfeeds/rss/category/canada/" },
  ],
};

async function loadCategory(category) {
  const feeds = FEEDS[category];

  // allSettled = wait for all feeds, even if some fail
  const results = await Promise.allSettled(
    feeds.map(async (feed) => {
      const data = await parser.parseURL(feed.url);
      return data.items.slice(0, 15).map((item) => ({
        title: item.title || "Untitled",
        link: item.link,
        source: feed.name,
        published: item.isoDate || item.pubDate || null,
        summary: (item.contentSnippet || "").slice(0, 200),
      }));
    })
  );

  results.forEach((result, i) => {
    if (result.status === "rejected") {
      console.warn(`Feed failed: ${feeds[i].name} - ${result.reason.message}`);
    }
  });

  const items = results
    .filter((r) => r.status === "fulfilled")
    .flatMap((r) => r.value);

  // newest first
  items.sort((a, b) => new Date(b.published || 0) - new Date(a.published || 0));
  return items;
}

module.exports = { FEEDS, loadCategory };