Sentinel AI — Website

A static marketing site for Sentinel AI: smart surveillance + AI-driven threat detection. Plain HTML, CSS, and JS — no build step, no framework, no server required to run it.

Made by Me

---

Files

```
sentinel-ai/
├── index.html        Home page
├── services.html      Services + pricing tiers
├── about.html          Mission, values, timeline
├── contact.html         Contact info, FAQ, demo request form
├── toolkit.html          Free security tools + protection guide
├── style.css              All styles (single file)
├── script.js               All behavior (single file)
├── logo-mark.png         Logo, transparent background
└── favicon.png            Browser tab icon
```

Keep all of these files together in one folder.** They reference each other with plain relative paths (`style.css`, `script.js`, `logo-mark.png`) — if any file ends up in a different folder, or gets renamed with different capitalization, the links will break.

---
 
Running it

No installation needed. Open `index.html` directly in a browser, or upload the whole folder to any static host — GitHub Pages, Netlify, Vercel, or plain FTP all work as-is.

---

Pages

- **Home** — hero with an animated radar-scope visual, core capabilities, a sample monitoring log, and stats.
- **Services** — the four things Sentinel does (threat detection, smart surveillance, automated response, vulnerability scanning) plus three pricing tiers.
- **About** — the problem the product addresses, operating principles, and a short timeline.
- **Contact** — contact details, an FAQ, and a demo-request form.
- **Toolkit** — three tools that run entirely in the visitor's browser (nothing is sent anywhere):
  - **Password strength checker** — live scoring against length, character variety, and common-password patterns.
  - **Phishing checklist** — tick what applies to a suspicious email, get a risk read-out.
  - **Link checker** — flags structural red flags in a URL (raw IPs, punycode, excessive subdomains, missing HTTPS). This is a heuristic check on the text of the link only — it does not visit or scan the site.

  There's intentionally no "upload a file to scan for viruses" feature. A real scan needs an actual antivirus engine and a backend; faking that client-side would just produce a meaningless result while looking like protection. The toolkit points to [VirusTotal](https://www.virustotal.com) for that instead.

---

Finishing the contact form (required — 2 minutes)

The form on `contact.html` doesn't send anywhere until it's connected to a form backend. This site is wired for **Formspree**, a free service that forwards submissions straight to an inbox:

1. Go to [formspree.io](https://formspree.io) and sign up free with `arshkhvn1@gmail.com`.
2. Create a new form. Formspree gives you a URL like `https://formspree.io/f/abcd1234`.
3. Open `script.js` and find this line near the top of `initContactForm`:
   ```js
   const FORM_ENDPOINT = "https://formspree.io/f/REPLACE_WITH_YOUR_FORM_ID";
   ```
4. Replace the placeholder with your real Formspree URL and save.

Until this is done, submitting the form will show a message saying the endpoint isn't connected yet, rather than silently failing. Free Formspree covers 50 submissions/month, which is enough to start.

---

Design:

- Palette: pulled from the logo itself — the same dark pine green (`#2f4e49`), plus a soft phosphor green for "cleared" states and amber for anything still under review.
- Type: Space Grotesk for headings, Inter for body text, JetBrains Mono for data, labels, and log-style content.
- Motion: scroll-reveal on cards and sections, animated stat counters, a cursor-following glow on cards, magnetic buttons, and a one-time scan-line flash on load. Everything respects `prefers-reduced-motion` and falls back to a static, fully legible layout.

---

Editing content

Everything is plain HTML — open any page in a text editor or VS Code and edit the text directly. Shared styling lives in `style.css`; shared behavior lives in `script.js`. There's no templating, so navigation and footer links are repeated at the top/bottom of each page — if you add a new page, copy the header/footer block from an existing one to keep them in sync.
