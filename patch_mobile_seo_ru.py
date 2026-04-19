import re, time, pathlib

PATH = pathlib.Path("index.html")
html = PATH.read_text(encoding="utf-8", errors="ignore")

# 0) backup
ts = time.strftime("%Y-%m-%d_%H%M%S")
bak = pathlib.Path(f"index.html.bak_{ts}")
bak.write_text(html, encoding="utf-8")
print(f"[OK] Backup: {bak}")

# 1) Inject CSS patch once
marker = "/*SEO_MOBILE_PATCH_v1*/"
css_patch = f"""
{marker}
:root {{
  --content-max: 980px;
}}
body {{
  overflow-x: hidden;
}}
/* Общий контейнер для текста (если нет своего) */
.seo-container {{
  max-width: var(--content-max);
  margin: 0 auto;
  padding: 0 16px;
}}
/* Типографика текста */
.seo-article h1, .seo-article h2, .seo-article h3 {{
  line-height: 1.15;
  letter-spacing: -0.02em;
}}
.seo-article p, .seo-article li {{
  line-height: 1.6;
  font-size: 1.02rem;
}}
.seo-article ul, .seo-article ol {{
  padding-left: 1.2rem;
}}
.seo-article h1 {{
  font-size: clamp(28px, 3.2vw, 46px);
  margin: 10px 0 10px;
}}
.seo-article h2 {{
  font-size: clamp(20px, 2.1vw, 30px);
  margin: 18px 0 10px;
}}
.seo-article h3 {{
  font-size: clamp(18px, 1.8vw, 24px);
  margin: 14px 0 8px;
}}
/* Картинки */
.image-container {{
  overflow: hidden;
  border-radius: 18px;
}}
img, .game-image {{
  max-width: 100%;
  height: auto;
  display: block;
}}
/* Аккордеон для длинного текста */
.seo-details {{
  max-width: var(--content-max);
  margin: 16px auto 0;
  padding: 0 16px;
}}
.seo-details > summary {{
  list-style: none;
  cursor: pointer;
  user-select: none;
  font-weight: 800;
  padding: 14px 16px;
  border-radius: 16px;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.14);
  backdrop-filter: blur(10px);
}}
.seo-details > summary::-webkit-details-marker {{
  display:none;
}}
.seo-details[open] > summary {{
  margin-bottom: 12px;
}}
.seo-details .seo-article {{
  background: rgba(0,0,0,0.14);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 16px;
  padding: 14px 16px;
}}
/* Мобила */
@media (max-width: 520px) {{
  .seo-details > summary {{
    padding: 12px 14px;
    font-size: 1rem;
  }}
  .seo-details .seo-article {{
    padding: 12px 14px;
  }}
}}
"""

# Insert into <style> ... </style> if exists; else before </head>
if marker not in html:
  if "</style>" in html:
    html = html.replace("</style>", css_patch + "\n</style>", 1)
    print("[OK] CSS patch injected into existing <style>.")
  elif "</head>" in html:
    html = html.replace("</head>", f"<style>{css_patch}\n</style>\n</head>", 1)
    print("[OK] CSS patch injected as new <style>.")
  else:
    print("[WARN] No </style> or </head> found; CSS patch not injected.")
else:
  print("[OK] CSS patch already present, skipping.")

# 2) Wrap the long text block into <details> (before bonuses section)
# We use your existing anchor: <div class="content-grid" id="bonuses"
bonuses_re = re.compile(r'(<div\s+class="content-grid"\s+id="bonuses"[^>]*>)', re.I)

# Start point: we try to find your RU SEO block by one of these headings:
# "Ice Fishing demo — играть бесплатно" (as seen in screenshot)
start_re = re.compile(r'(<h2[^>]*>\s*Ice\s*Fishing\s*demo\s*—\s*играть\s*бесплатно\s*</h2>)', re.I)

if 'class="seo-details"' not in html:
  m_start = start_re.search(html)
  m_bonus = bonuses_re.search(html)
  if m_start and m_bonus and m_start.start() < m_bonus.start():
    # Insert opening <details> before the h2
    open_details = (
      '<details class="seo-details">'
      '<summary>📘 Полная инструкция: регистрация, промокод ICEPD, касса и запуск Ice Fishing (открыть)</summary>\n'
      '<div class="seo-article seo-container">\n'
    )
    close_details = "\n</div></details>\n"

    html = html[:m_start.start()] + open_details + html[m_start.start():]
    # Re-find bonuses after modification
    m_bonus = bonuses_re.search(html)
    html = html[:m_bonus.start()] + close_details + html[m_bonus.start():]
    print("[OK] Wrapped SEO text into <details> before bonuses section.")
  else:
    print("[WARN] Could not find start h2 or bonuses block in correct order. No wrapping applied.")
else:
  print("[OK] <details> already present, skipping wrapping step.")

# 3) Safety: make sure /cdn-cgi is blocked in robots (fix if needed)
robots = pathlib.Path("robots.txt")
if robots.exists():
  rtxt = robots.read_text(encoding="utf-8", errors="ignore")
  # normalize: ensure Disallow /cdn-cgi/ exists once
  if "Disallow: /cdn-cgi/" not in rtxt:
    # add under first User-agent: *
    if "User-agent:" in rtxt:
      rtxt = re.sub(r'(User-agent:\s*\*\s*)', r'\1\nDisallow: /cdn-cgi/\n', rtxt, count=1, flags=re.I)
    else:
      rtxt = "User-agent: *\nDisallow: /cdn-cgi/\n\n" + rtxt
    robots.write_text(rtxt, encoding="utf-8")
    print("[OK] robots.txt updated: Disallow /cdn-cgi/")
  else:
    print("[OK] robots.txt already has Disallow /cdn-cgi/")
else:
  print("[WARN] robots.txt not found, skipping.")

PATH.write_text(html, encoding="utf-8")
print("[DONE] index.html written.")
