const { FEEDS, loadCategory } = require("../lib/news");

module.exports = async (req, res) => {
  const category = req.query.category || "world";

  if (!FEEDS[category]) {
    return res.status(400).json({ error: "Unknown category" });
  }

  try {
    const items = await loadCategory(category);

    // s-maxage=600: Vercel's CDN keeps this response for 10 minutes.
    // stale-while-revalidate=300: after that, it serves the old copy
    // instantly for up to 5 more minutes while fetching a fresh one.
    if (items.length > 0) {
      res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=300");
    }
    res.status(200).json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load news" });
  }
};