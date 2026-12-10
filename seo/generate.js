// Generates static SEO guide pages from data.js — no build step needed.
// Run:  node seo/generate.js   (from the site/ directory)
// Output: guides/{slug}.html for every guide + guides/index.html
// These are plain HTML so they work on GitHub Pages / Vercel as-is.
"use strict";
const fs = require("fs");
const path = require("path");
const GUIDES = require("./data.js");

const OUT = path.join(__dirname, "..", "guides");

const BASE = {
  bg: "#0a0d12", panel: "#11151c", panel2: "#161c26", line: "#232b38",
  lineSoft: "#1b2230", fg: "#e9edf4", muted: "#8c95a6", faint: "#5c6577",
  signal: "#ff5a3c", signalInk: "#0a0d12", signalSoft: "#2a1712",
  amber: "#f0b45a", calm: "#4cc38a", codeBg: "#0c0f15",
};

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function meta(g) {
  const canonical = "https://divyeshganta.github.io/shoppulse/guides/" + g.slug + ".html";
  const og = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.meta,
    mainEntityOfPage: canonical,
    datePublished: "2026-12-10",
    author: { "@type": "Organization", name: "ShopPulse" },
    about: g.target,
  };
  return JSON.stringify(og);
}

function stepsHtml(g) {
  return g.steps
    .map(
      (s, i) =>
        `<section class="step">
  <div class="step-head"><span class="step-n">${String(i + 1).padStart(2, "0")}</span><h2>${esc(s.h)}</h2></div>
  <p>${esc(s.p)}</p>
</section>`
    )
    .join("\n");
}

function listsHtml(g) {
  const checks = g.checks
    .map((c) => `<li>${esc(c)}</li>`)
    .join("");
  const mistakes = g.mistakes
    .map((m) => `<li>${esc(m)}</li>`)
    .join("");
  const faq = g.faq
    .map(
      (f) => `<details>
  <summary>${esc(f.q)}</summary>
  <p>${esc(f.a)}</p>
</details>`
    )
    .join("\n");
  return { checks, mistakes, faq };
}

function relatedHtml(g) {
  const items = g.related
    .map((slug) => GUIDES.find((x) => x.slug === slug))
    .filter(Boolean)
    .map(
      (r) =>
        `<a class="rel" href="./${r.slug}.html">
  <span class="rel-title">${esc(r.title)}</span>
  <span class="rel-target">Target: ${esc(r.target)}</span>
</a>`
    )
    .join("\n");
  return items;
}

function toolCallout(g) {
  if (!g.tool) return "";
  return `<div class="callout">
  <p class="callout-label">Use the tool</p>
  <p>${esc(g.tool.blurb)}</p>
  <a class="btn primary" href="../#tool">Open the appeal tool &rarr;</a>
</div>`;
}

const PAGE_CSS = `
:root{--bg:${BASE.bg};--panel:${BASE.panel};--panel2:${BASE.panel2};--line:${BASE.line};--linesoft:${BASE.lineSoft};--fg:${BASE.fg};--muted:${BASE.muted};--faint:${BASE.faint};--signal:${BASE.signal};--ink:${BASE.signalInk};--signalsoft:${BASE.signalSoft};--amber:${BASE.amber};--calm:${BASE.calm};--code:${BASE.codeBg};
--display:"Sora",system-ui,sans-serif;--body:"Manrope",system-ui,sans-serif;--mono:"JetBrains Mono",ui-monospace,Consolas,monospace;}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font-family:var(--body);font-size:16px;line-height:1.7}
.wrap{max-width:860px;margin:0 auto;padding:0 20px}
header.site{position:sticky;top:0;z-index:20;background:rgba(10,13,18,.92);backdrop-filter:blur(6px);border-bottom:1px solid var(--linesoft)}
.nav{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:14px 0;flex-wrap:wrap}
.logo{display:flex;align-items:center;gap:10px;font-family:var(--display);font-weight:800;font-size:18px}
.logo .shield{width:26px;height:26px;flex:none;border-radius:6px;background:var(--signal);display:grid;place-items:center;color:var(--ink);font-family:var(--mono);font-weight:700;font-size:14px}
.logo .sub{font-family:var(--mono);font-size:10px;color:var(--muted);letter-spacing:.14em;text-transform:uppercase;border-left:1px solid var(--line);padding-left:10px}
.btn{font-family:var(--body);font-weight:700;font-size:14.5px;border-radius:8px;padding:10px 18px;cursor:pointer;text-decoration:none;border:1px solid transparent;display:inline-flex;align-items:center;gap:8px}
.btn.primary{background:var(--signal);color:var(--ink)}
.btn.ghost{background:transparent;color:var(--fg);border-color:var(--line)}
.btn.sm{font-size:12.5px;padding:6px 12px;border-radius:6px}
.kicker{font-family:var(--mono);font-size:11px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:var(--signal);margin:0 0 12px;display:flex;align-items:center;gap:8px}
.kicker::before{content:"";width:22px;height:2px;background:var(--signal)}
h1{font-family:var(--display);letter-spacing:-.02em;font-size:clamp(28px,4.5vw,42px);line-height:1.08;margin:0 0 14px;text-wrap:balance}
h2{font-family:var(--display);letter-spacing:-.01em;font-size:21px;font-weight:700;margin:0 0 8px}
.meta{color:var(--muted);max-width:64ch;margin:0 0 26px;font-size:15.5px}
.crumbs{font-family:var(--mono);font-size:11.5px;color:var(--faint);margin:0 0 22px}
.crumbs a{color:var(--muted);text-decoration:none;border-bottom:1px solid var(--line)}
article{padding:44px 0 60px;border-top:1px dashed var(--line)}
.step{padding:26px 0;border-bottom:1px solid var(--linesoft)}
.step-head{display:flex;align-items:baseline;gap:14px;margin-bottom:8px}
.step-n{font-family:var(--mono);font-size:13px;font-weight:700;color:var(--signal)}
.step p{color:var(--muted);margin:0;max-width:68ch}
.callout{background:var(--panel);border:1px solid var(--line);border-left:3px solid var(--signal);border-radius:10px;padding:18px;margin:30px 0}
.callout p{color:var(--fg);margin:0 0 14px;max-width:60ch}
.callout-label{font-family:var(--mono);font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--signal);margin:0 0 6px}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin:34px 0}
@media(max-width:640px){.cols{grid-template-columns:1fr}}
.cols h3{font-family:var(--display);font-size:16px;margin:0 0 10px}
.cols ul{margin:0;padding-left:18px}
.cols li{color:var(--muted);font-size:14px;margin:6px 0;line-height:1.5}
.cols .good li::marker{color:var(--calm)}
.cols .bad li::marker{color:var(--signal)}
details{border-bottom:1px solid var(--linesoft);padding-block:14px}
details summary{cursor:pointer;font-family:var(--display);font-weight:700;font-size:15px;list-style:none;display:flex;justify-content:space-between;gap:12px}
details summary::-webkit-details-marker{display:none}
details summary::after{content:"+";font-family:var(--mono);color:var(--signal);flex:none;font-size:18px}
details[open] summary::after{content:"\\2013"}
details p{color:var(--muted);font-size:14px;margin:10px 0 0;max-width:68ch}
.rel-grid{display:grid;gap:12px;margin-top:8px}
.rel{display:block;background:var(--panel);border:1px solid var(--linesoft);border-radius:10px;padding:14px 16px;text-decoration:none;min-width:0}
.rel:hover{border-color:var(--line)}
.rel-title{display:block;font-family:var(--display);font-weight:600;font-size:15px;color:var(--fg)}
.rel-target{display:block;font-family:var(--mono);font-size:11px;color:var(--faint);margin-top:4px}
.hedge{font-family:var(--mono);font-size:11.5px;color:var(--faint);border:1px dashed var(--line);border-radius:8px;padding:12px 14px;margin:30px 0;max-width:70ch}
footer{border-top:1px dashed var(--line);padding:28px 0 60px;color:var(--muted);font-size:13px;display:grid;gap:10px}
footer .flinks{display:flex;gap:16px;flex-wrap:wrap;font-family:var(--mono);font-size:11.5px}
footer .flinks a{color:var(--muted);text-decoration:none;border-bottom:1px solid var(--line)}
footer .mono{font-family:var(--mono);font-size:11px;color:var(--faint)}
`;

function pageShell(g) {
  const L = listsHtml(g);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(g.title)}</title>
<meta name="description" content="${esc(g.meta)}">
<meta name="theme-color" content="${BASE.bg}">
<meta property="og:title" content="${esc(g.title)}">
<meta property="og:description" content="${esc(g.meta)}">
<meta property="og:type" content="article">
<meta property="og:url" content="https://divyeshganta.github.io/shoppulse/guides/${g.slug}.html">
<link rel="icon" href="../favicon.svg">
<link rel="canonical" href="https://divyeshganta.github.io/shoppulse/guides/${g.slug}.html">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Manrope:wght@400;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<script type="application/ld+json">${meta(g)}</script>
<style>${PAGE_CSS}</style>
</head>
<body>
<header class="site"><div class="wrap nav">
  <div class="logo"><span class="shield">&#9650;</span><span>ShopPulse</span><span class="sub">Guides</span></div>
  <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
    <a class="btn ghost sm" href="../#tool">Free appeal tool</a>
    <a class="btn primary sm" href="../#pricing">Watchdog $49/mo</a>
  </div>
</div></header>

<div class="wrap">
  <p class="crumbs"><a href="../">Home</a> / <a href="./index.html">Guides</a> / ${esc(g.title)}</p>
  <article>
    <p class="kicker">${esc(g.target)}</p>
    <h1>${esc(g.title)}</h1>
    <p class="meta">${esc(g.meta)}</p>
    ${toolCallout(g)}
    ${stepsHtml(g)}
    <div class="hedge">TikTok updates its seller policies, deadlines, and review behavior regularly. Verify specifics in Seller Center &rarr; Account Health before you submit anything. This guide is process guidance, not legal advice.</div>
    <div class="cols">
      <div><h3>Collect before you submit</h3><ul class="good">${L.checks}</ul></div>
      <div><h3>What usually loses the appeal</h3><ul class="bad">${L.mistakes}</ul></div>
    </div>
    <h2 style="margin-top:34px">Common questions</h2>
    ${L.faq}
    <h2 style="margin-top:34px">Keep going</h2>
    <div class="rel-grid">${relatedHtml(g)}</div>
  </article>
</div>

<footer><div class="wrap" style="display:grid;gap:12px">
  <p style="margin:0;max-width:78ch">ShopPulse is not affiliated with or endorsed by TikTok. No outcome is guaranteed &mdash; suspension rules and deadlines are set by the platform. This is process guidance, not legal advice.</p>
  <div class="flinks">
    <a href="../terms.html">Terms</a><a href="../privacy.html">Privacy</a><a href="../refunds.html">Refunds</a>
    <a href="./index.html">All guides</a>
  </div>
  <p class="mono">ShopPulse &middot; free tool runs 100% in your browser &middot; Watchdog adds monitoring + alerts</p>
</div></footer>
</body>
</html>
`;
}

function indexPage() {
  const cards = GUIDES.map(
    (g) =>
      `<a class="rel" href="./${g.slug}.html">
  <span class="rel-title">${esc(g.title)}</span>
  <span class="rel-target">Search intent: ${esc(g.target)}</span>
</a>`
  ).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>TikTok Shop Suspension &amp; Appeal Guides — ShopPulse</title>
<meta name="description" content="Free, practical guides for TikTok Shop sellers dealing with suspensions, fund holds, IP complaints, OVL violations, and appeal deadlines. No signup, no upload.">
<meta name="theme-color" content="${BASE.bg}">
<link rel="icon" href="../favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Manrope:wght@400;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<style>${PAGE_CSS}</style>
</head>
<body>
<header class="site"><div class="wrap nav">
  <div class="logo"><span class="shield">&#9650;</span><span>ShopPulse</span><span class="sub">Guides</span></div>
  <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
    <a class="btn ghost sm" href="../#tool">Free appeal tool</a>
    <a class="btn primary sm" href="../#pricing">Watchdog $49/mo</a>
  </div>
</div></header>

<div class="wrap">
  <p class="crumbs"><a href="../">Home</a> / Guides</p>
  <article>
    <p class="kicker">The playbook library</p>
    <h1>TikTok Shop survival, one guide at a time</h1>
    <p class="meta">Each guide targets one panic-search a suspended seller actually types. Read it, run the checklist, use the free tool. No signup, no upload &mdash; the tool lives in your browser.</p>
    <div class="rel-grid" style="grid-template-columns:1fr 1fr">${cards}</div>
  </article>
</div>

<footer><div class="wrap" style="display:grid;gap:12px">
  <p style="margin:0;max-width:78ch">ShopPulse is not affiliated with or endorsed by TikTok. No outcome is guaranteed. These are process guides, not legal advice.</p>
  <div class="flinks"><a href="../terms.html">Terms</a><a href="../privacy.html">Privacy</a><a href="../refunds.html">Refunds</a></div>
  <p class="mono">ShopPulse &middot; ${GUIDES.length} guides &middot; updated December 2026</p>
</div></footer>
</body>
</html>
`;
}

// ---- run ----
fs.mkdirSync(OUT, { recursive: true });
let written = 0;
for (const g of GUIDES) {
  fs.writeFileSync(path.join(OUT, g.slug + ".html"), pageShell(g));
  written++;
}
fs.writeFileSync(path.join(OUT, "index.html"), indexPage());
console.log("Wrote " + written + " guide pages + index.html to " + OUT);
console.log("Slugs: " + GUIDES.map((g) => g.slug).join(", "));
