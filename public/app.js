const list = document.getElementById("news-list");
const statusEl = document.getElementById("status");
const tabs = document.querySelectorAll("#tabs button");

function timeAgo(dateString) {
  if (!dateString) return "";
  const minutes = Math.floor((Date.now() - new Date(dateString)) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function renderItem(item) {
  const li = document.createElement("li");

  const a = document.createElement("a");
  a.href = item.link;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.textContent = item.title; // textContent (not innerHTML) is safe against injected HTML

  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = `${item.source} · ${timeAgo(item.published)}`;

  li.append(a, meta);

  if (item.summary) {
    const p = document.createElement("p");
    p.className = "summary";
    p.textContent = item.summary;
    li.append(p);
  }

  return li;
}

async function loadNews(category) {
  statusEl.textContent = "Loading...";
  list.innerHTML = "";

  try {
    const res = await fetch(`/api/news?category=${category}`);
    if (!res.ok) throw new Error("Server error");
    const data = await res.json();

    if (data.items.length === 0) {
      statusEl.textContent = "No news found. Check the terminal for feed errors.";
      return;
    }

    statusEl.textContent = "";
    data.items.forEach((item) => list.appendChild(renderItem(item)));
  } catch (err) {
    statusEl.textContent = "Could not load news. Is the server running?";
  }
}

tabs.forEach((button) => {
  button.addEventListener("click", () => {
    tabs.forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    loadNews(button.dataset.category);
  });
});

loadNews("canada"); // default tab