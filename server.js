const express = require("express");
const path = require("path");
const { FEEDS, loadCategory } = require("./lib/news");

const app = express();
const PORT = process.env.PORT || 3000;

const CACHE_MS = 10 * 60 * 1000; // 10 minutes
const cache = {};

app.get("/api/news", async (req, res) => {
  const category = req.query.category || "world";

  if (!FEEDS[category]) {
    return res.status(400).json({ error: "Unknown category" });
  }

  const cached = cache[category];
  if (cached && Date.now() - cached.time < CACHE_MS) {
    return res.json({ items: cached.items, cached: true });
  }

  try {
    const items = await loadCategory(category);
    if (items.length > 0) {
      cache[category] = { time: Date.now(), items };
    }
    res.json({ items, cached: false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load news" });
  }
});

app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`News site running at http://localhost:${PORT}`);
});