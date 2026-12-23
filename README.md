# RSRoute — Website

A fully static marketing site for RSRoute. **No Node.js, no build step, no server-side code.**

Everything is plain HTML, CSS and vanilla JavaScript, so it runs from any static host —
including InfinityFree — by uploading the folder as-is.

---

## Files

```
website/
├── index.html                  # marketing page
├── guide/
│   ├── index.html              # guide hub: what it is, parameters, REST, client
│   ├── chat_model/index.html   # chat model deep dive
│   ├── agent/index.html        # agent deep dive
│   ├── gemini/index.html       # Google Gemini provider guide
│   ├── mistral/index.html      # MistralAI provider guide
│   ├── groq/index.html         # Groq provider guide
│   ├── openrouter/index.html   # OpenRouter provider guide
│   └── openai/index.html       # OpenAI provider guide
└── assets/
    ├── css/
    │   ├── styles.css          # all styling + light/dark themes + responsive rules
    │   └── guide.css           # guide layout: sidebar, param tables, callouts, pager
    ├── js/
    │   ├── theme-init.js       # runs before first paint (prevents theme flash)
    │   ├── main.js             # theme toggle, mobile nav, tabs, copy buttons, scroll spy
    │   └── guide.js            # sidebar scroll-spy and smooth anchors
    └── img/
        ├── logo.svg            # solid dark badge used in header and footer
        ├── logo-mark.svg       # standalone transparent branching mark
        └── favicon.svg         # browser tab icon
```

### Guide pages

The guide is a static sub-site under `guide/`. Every page is a standalone HTML file
that loads `styles.css` + `guide.css` and `main.js` + `guide.js` — no shared templates,
no includes, no build step.

| Page | Path | Contents |
| :--- | :--- | :--- |
| Hub | `guide/index.html` | What RSRoute is, provider cards, all server parameters, REST examples (Python / JS / cURL), client wrappers & tools, envelope, HTTP status codes & exceptions |
| Chat models | `guide/chat_model/index.html` | Constructor arguments, `init_chat_model` wrapper, per-provider differences, message shaping, return value & exceptions |
| Agents | `guide/agent/index.html` | Tool loop mechanics, `tools_info` schema, `rsroute.tools`, `init_agent_model`, `max_tool_calls`, error cases |
| Gemini | `guide/gemini/index.html` | `/v1/gemini` routes, `thinking_level` / `thinking_budget`, `max_retries` |
| MistralAI | `guide/mistral/index.html` | `/v1/mistral` routes, standard parameter set, `max_retries` |
| Groq | `guide/groq/index.html` | `/v1/groq` routes, `max_retries`, why `top_p` is unsupported |
| OpenRouter | `guide/openrouter/index.html` | `/v1/openrouter` routes, `providers`, app attribution, `max_retries <= 0` retry disable |
| OpenAI | `guide/openai/index.html` | `/v1/openai` routes, `gpt-6-luna` default, org ID auto-detection, `use_response_api` |

All internal links are relative (`../index.html`, `../gemini/index.html`), so the guide
works from any subdirectory on any static host. Directory-style URLs
(`guide/chat_model/`) rely on the host serving `index.html` for a directory — standard
on nginx, Apache, GitHub Pages, Netlify and InfinityFree.

---

## Deploying to InfinityFree

1. Log in to the InfinityFree control panel and open **File Manager** (or connect over FTP).
2. Open the `htdocs` folder — this is the web root.
3. Upload **the contents of this `website/` folder** into `htdocs`, so that
   `htdocs/index.html`, `htdocs/guide/` and `htdocs/assets/` exist.
4. Visit your domain. Done.

No `.htaccess`, no PHP, no database, no configuration required.

> Upload the *contents*, not the `website` folder itself — otherwise the site
> would live at `yourdomain.com/website/`.

### Any other static host

The same folder works unchanged on GitHub Pages, Netlify, Cloudflare Pages,
Vercel (static), Surge, or plain nginx/Apache. Just serve `index.html`.

---

## Local preview

Any static file server works. For example:

```bash
cd website
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

Opening `index.html` directly via `file://` also works, though a local server
is closer to production.

---

## Features

- **Light / dark theme** with a toggle in the header.
  - Respects `prefers-color-scheme` on first visit.
  - Remembers the visitor's choice in `localStorage`.
  - Applied before first paint by `theme-init.js`, so there is no flash.
- **Fully responsive** — phone (≤420px), large phone (≤640px), tablet (≤860px),
  tablet landscape (≤900px), laptop, desktop, and ultra-wide (≥1800px).
- **Mobile navigation** — slide-down menu with Escape-to-close and outside-click dismissal.
- **Accessible** — skip link, ARIA labels, keyboard-navigable tabs, visible focus rings,
  and `prefers-reduced-motion` support.
- **No dependencies** — no frameworks, no bundler, no CDN JavaScript.
  Only Google Fonts is loaded externally; the site degrades gracefully without it.

---

## Customising

### Colours

All colours are CSS custom properties at the top of `assets/css/styles.css`:

```css
:root {
  --bg: #ffffff;
  --text: #18181b;
  --accent: #1d4ed8;
  --btn-primary-bg: #18181b;
  /* ... */
}

html[data-theme="dark"] {
  --bg: #111214;
  --text: #f1f3f5;
  --accent: #60a5fa;
  --btn-primary-bg: #f1f3f5;
  /* ... */
}
```

Adjust `--bg`, `--text`, `--accent`, and `--btn-primary-*` to customise the white and
dark themes cleanly across all pages.

### Logo

- `assets/img/logo.svg` — solid charcoal badge, used in the header and footer.
- `assets/img/logo-mark.svg` — transparent mark.
- `assets/img/favicon.svg` — tab icon.

All three are hand-written flat SVGs with no gradients or blur filters.

### Content

Everything lives in `index.html`. Sections are marked with comment banners:

```
<!-- ================= HERO ================= -->
<!-- ================= FEATURES ================= -->
<!-- ================= API REFERENCE ================= -->
<!-- ================= OPENAI ================= -->
<!-- ================= QUICKSTART ================= -->
<!-- ================= FAQ ================= -->
```

The quickstart documents the [`rsroute` Python client](https://www.github.com/ItzRustam/rsroute-package)
(`pip install rsroute`, Python 3.10+, v0.1.3) including direct classes, `init_chat_model` /
`init_agent_model` wrappers, `rsroute.tools`, and status-code exception handling, with the raw
REST API as an alternative tab.

### Provider coverage

The site documents five live providers — Google Gemini, MistralAI, Groq, OpenRouter and OpenAI.
OpenAI has its own section (`#openai`) covering frontier models, auto-detected organization ID,
Responses API, retries and the `OPENAI_API_KEY` requirement.
HuggingFace is shown as "soon" in the provider strip only.

When a new provider is added to the server, update:

1. The provider strip (`.logo-strip`) and the hero `.route-providers` pills.
2. The endpoint matrix in `#api` (chat / agent / parameters / default model).
3. The quickstart code tabs (`Chat*` and `*Agent` imports).
4. The FAQ entry about which providers are wired.
5. The footer "Providers" column.
6. A new `guide/<provider>/index.html` page, plus a card in `guide/index.html`
   and a link in every guide page's sidebar and footer.

### Guide conventions

- **No parameter tables on the marketing page.** All field-level reference lives in
  `guide/`. The main page links to it instead.
- Each guide page follows the same section order: *What it is → Routes → Server
  parameters → REST example → rsroute client → Notes*.
- REST examples always ship as **Python / JavaScript / cURL** tabs.
- Provider pages must state the default model, the required env var, and any
  parameter the route does *not* support.
- Sidebar links use in-page anchors (`#parameters`); `guide.js` handles scroll-spy
  and smooth scrolling.

---

## Browser support

Modern evergreen browsers (Chrome, Edge, Firefox, Safari). The layout uses CSS Grid,
custom properties, and `clamp()` — all widely supported. `backdrop-filter` on the
sticky header degrades to a solid background where unsupported.

`main.js` injects copy-to-clipboard buttons into every `.code-wrap` (including
homepage examples and active tab panels), using `navigator.clipboard` with an
`execCommand("copy")` fallback for non-secure contexts such as `file://` or plain
HTTP on a LAN address.
