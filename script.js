// =========================================================
// SENTINEL AI — site script
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  initNavToggle();
  initRadarLog();
  initContactForm();
  initYear();
  initScanFlash(reduceMotion);
  initScrollReveal(reduceMotion);
  initCounters(reduceMotion);
  initGlowSurfaces(reduceMotion);
  initMagneticButtons(reduceMotion);
  initBackToTop();
  initPasswordChecker();
  initPhishingChecklist();
  initUrlChecker();
});

/* Mobile nav toggle */
function initNavToggle() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    nav.style.display = isOpen ? "flex" : "";
  });
}

/* Rotating status line under the hero radar scope */
function initRadarLog() {
  const log = document.querySelector("[data-radar-log]");
  if (!log) return;

  const messages = [
    "scanning perimeter nodes\u2026",
    'anomaly flagged \u2014 <span class="ok">reviewing</span>',
    'signature match \u2014 <span class="ok">contained</span>',
    "network baseline stable",
    "0 unresolved incidents",
  ];

  let i = 0;
  const tick = () => {
    log.innerHTML = "&gt; " + messages[i % messages.length];
    i += 1;
  };
  tick();

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion) {
    setInterval(tick, 2600);
  }
}


const FORM_ENDPOINT = "https://formspree.io/f/mpqvwoed";

function initContactForm() {
  const form = document.querySelector(".security-form");
  if (!form) return;

  const status = form.querySelector(".form-status");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const required = form.querySelectorAll("[required]");
    let valid = true;
    required.forEach((field) => {
      if (!field.value.trim()) valid = false;
    });

    if (!status) return;

    if (!valid) {
      status.textContent = "Fill in the required fields before sending.";
      status.classList.remove("ok");
      status.classList.add("show");
      return;
    }

    if (FORM_ENDPOINT.includes("REPLACE_WITH_YOUR_FORM_ID")) {
      status.textContent = "Form endpoint not connected yet — see setup note from Claude to finish this in under 2 minutes.";
      status.classList.remove("ok");
      status.classList.add("show");
      return;
    }

    const submitBtn = form.querySelector("button[type='submit']");
    if (submitBtn) submitBtn.disabled = true;

    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });

      if (res.ok) {
        status.textContent = "Request sent. Arsh will follow up by email shortly.";
        status.classList.add("show", "ok");
        form.reset();
      } else {
        status.textContent = "Something went wrong sending that — try again, or email arshkhvn1@gmail.com directly.";
        status.classList.remove("ok");
        status.classList.add("show");
      }
    } catch (err) {
      status.textContent = "Couldn't reach the server — check your connection and try again.";
      status.classList.remove("ok");
      status.classList.add("show");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

/* Footer year */
function initYear() {
  const el = document.querySelector("[data-year]");
  if (el) el.textContent = new Date().getFullYear();
}

/* A quick scan-line flash on every page load — one-shot, never repeats */
function initScanFlash(reduceMotion) {
  if (reduceMotion) return;
  const flash = document.createElement("div");
  flash.className = "scan-flash";
  document.body.appendChild(flash);
  flash.addEventListener("animationend", () => flash.remove());
}

/* Fade + rise elements into view as the page scrolls */
function initScrollReveal(reduceMotion) {
  const targets = document.querySelectorAll(
    ".feature-card, .log-line, .value-item, .service-row, .price-card, .stat-block, .timeline-item, .section-head, .hero-copy, .radar-panel, .faq-item"
  );

  if (!targets.length) return;

  targets.forEach((el) => el.classList.add("reveal"));

  if (reduceMotion) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

/* Count numeric stats up from 0 the first time they scroll into view */
function initCounters(reduceMotion) {
  const nums = document.querySelectorAll(".stat-num");
  if (!nums.length) return;

  if (reduceMotion) return; // leave final values as written in the HTML

  const animate = (el) => {
    const raw = el.textContent.trim();
    const match = raw.match(/[\d,]+/);
    if (!match) return; // nothing numeric (e.g. "24/7" without a clean digit run) — leave as is

    const target = parseInt(match[0].replace(/,/g, ""), 10);
    const prefix = raw.slice(0, match.index);
    const suffix = raw.slice(match.index + match[0].length);
    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.textContent = prefix + current.toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  nums.forEach((el) => observer.observe(el));
}

/* Soft radial glow that follows the cursor on cards and panels */
function initGlowSurfaces(reduceMotion) {
  if (reduceMotion) return;
  const surfaces = document.querySelectorAll(".feature-card, .radar-panel, .price-card");

  surfaces.forEach((el) => {
    el.classList.add("glow-surface");
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--gx", `${e.clientX - rect.left}px`);
      el.style.setProperty("--gy", `${e.clientY - rect.top}px`);
    });
  });
}

/* Buttons drift slightly toward the cursor on hover */
function initMagneticButtons(reduceMotion) {
  if (reduceMotion) return;
  const buttons = document.querySelectorAll(".btn");

  buttons.forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.35;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

/* Small "back to top" button once you've scrolled past the hero */
function initBackToTop() {
  const btn = document.createElement("button");
  btn.className = "to-top";
  btn.setAttribute("aria-label", "Back to top");
  btn.textContent = "↑";
  document.body.appendChild(btn);

  window.addEventListener("scroll", () => {
    btn.classList.toggle("show", window.scrollY > 700);
  });

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}


/* ---------------------------------------------------------
   Toolkit page: password strength checker
   Everything below runs locally — nothing is sent anywhere.
   --------------------------------------------------------- */

const COMMON_PASSWORDS = [
  "password", "123456", "12345678", "qwerty", "111111", "123456789",
  "letmein", "welcome", "admin", "iloveyou", "abc123", "password1",
  "monkey", "dragon", "football", "123123", "changeme",
];

function initPasswordChecker() {
  const input = document.getElementById("pw-input");
  const toggle = document.getElementById("pw-toggle");
  const meter = document.getElementById("pw-meter");
  const label = document.getElementById("pw-label");
  const checksEl = document.getElementById("pw-checks");
  if (!input || !meter || !label || !checksEl) return;

  toggle.addEventListener("click", () => {
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    toggle.textContent = isPassword ? "Hide" : "Show";
  });

  input.addEventListener("input", () => {
    const val = input.value;

    if (!val) {
      meter.style.width = "0%";
      meter.style.background = "var(--danger)";
      label.textContent = "Start typing to see a live score.";
      checksEl.querySelectorAll("li").forEach((li) => li.classList.remove("met"));
      return;
    }

    const checks = {
      length: val.length >= 12,
      upper: /[a-z]/.test(val) && /[A-Z]/.test(val),
      number: /\d/.test(val),
      symbol: /[^A-Za-z0-9]/.test(val),
      common: !COMMON_PASSWORDS.includes(val.toLowerCase()),
      repeat: !/(.)\1{2,}/.test(val) && !/^(0123|1234|2345|3456|4567|5678|6789|abcd|qwer)/i.test(val),
    };

    let score = 0;
    Object.values(checks).forEach((v) => { if (v) score += 1; });

    checksEl.querySelectorAll("li").forEach((li) => {
      const key = li.dataset.check;
      li.classList.toggle("met", !!checks[key]);
    });

    const pct = Math.round((score / 6) * 100);
    meter.style.width = pct + "%";

    let verdict, color;
    if (score <= 2) { verdict = "Weak"; color = "var(--danger)"; }
    else if (score <= 4) { verdict = "Fair"; color = "var(--alert)"; }
    else if (score === 5) { verdict = "Strong"; color = "#a3ecc0"; }
    else { verdict = "Very strong"; color = "var(--phosphor)"; }

    meter.style.background = color;
    label.innerHTML = `<span class="verdict">${verdict}</span> — ${score}/6 checks passed`;
  });
}

/* ---------------------------------------------------------
   Toolkit page: phishing checklist scorer
   --------------------------------------------------------- */

function initPhishingChecklist() {
  const list = document.getElementById("phish-list");
  const result = document.getElementById("phish-result");
  if (!list || !result) return;

  const boxes = list.querySelectorAll('input[type="checkbox"]');

  const update = () => {
    let score = 0;
    let ticked = 0;
    boxes.forEach((box) => {
      if (box.checked) {
        score += parseInt(box.dataset.weight, 10) || 1;
        ticked += 1;
      }
    });

    if (ticked === 0) {
      result.innerHTML = "Tick what applies — the read-out updates as you go.";
      return;
    }

    if (score >= 5) {
      result.innerHTML = `<span class="verdict risk">High risk of phishing</span> — ${ticked} warning sign${ticked > 1 ? "s" : ""} present. Don't click links or reply — verify through a channel you already trust, or delete it.`;
    } else if (score >= 2) {
      result.innerHTML = `<span class="verdict risk">Worth a closer look</span> — a couple of flags here. Confirm the sender before clicking anything or replying with information.`;
    } else {
      result.innerHTML = `<span class="verdict">Low risk so far</span> — but one flag alone is sometimes enough. When unsure, verify independently rather than trusting the message itself.`;
    }
  };

  boxes.forEach((box) => box.addEventListener("change", update));
}

/* ---------------------------------------------------------
   Toolkit page: quick URL structure checker
   Heuristic only — flags patterns, doesn't visit or scan the link.
   --------------------------------------------------------- */

function initUrlChecker() {
  const input = document.getElementById("url-input");
  const btn = document.getElementById("url-check-btn");
  const out = document.getElementById("url-findings");
  if (!input || !btn || !out) return;

  const run = () => {
    const raw = input.value.trim();
    out.innerHTML = "";
    if (!raw) {
      out.innerHTML = '<div class="url-finding">Paste a link above, then hit Check.</div>';
      return;
    }

    let url;
    try {
      url = new URL(raw.match(/^https?:\/\//i) ? raw : "http://" + raw);
    } catch (err) {
      out.innerHTML = '<div class="url-finding flag">This doesn\'t parse as a valid URL at all — treat it as suspicious.</div>';
      return;
    }

    const findings = [];
    const host = url.hostname;

    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
      findings.push({ flag: true, text: "Uses a raw IP address instead of a domain name — legitimate sites rarely do this for login pages." });
    }
    if (host.startsWith("xn--") || host.includes(".xn--")) {
      findings.push({ flag: true, text: "Uses Punycode encoding — sometimes used to imitate a familiar domain with look-alike characters." });
    }
    if ((host.match(/\./g) || []).length >= 4) {
      findings.push({ flag: true, text: "Unusually many subdomains — a common trick to bury the real domain deep in the string." });
    }
    if (raw.length > 90) {
      findings.push({ flag: true, text: "Very long URL — often used to hide the actual destination or pad out a fake-looking path." });
    }
    if (/-{2,}|\d{4,}/.test(host)) {
      findings.push({ flag: true, text: "Domain contains an odd run of numbers or dashes — worth double-checking it's the real one." });
    }
    if (url.protocol !== "https:") {
      findings.push({ flag: true, text: "Not using HTTPS — be cautious entering any information here." });
    }
    const suspiciousWords = ["login", "verify", "secure", "update", "confirm", "account"];
    const path = url.pathname.toLowerCase();
    if (suspiciousWords.some((w) => path.includes(w)) && (host.match(/\./g) || []).length >= 3) {
      findings.push({ flag: true, text: "Combines a login/verify-style path with a multi-level subdomain — a pattern often seen in credential-phishing links." });
    }

    if (findings.length === 0) {
      findings.push({ flag: false, text: "No obvious structural red flags in the link itself — this doesn't confirm it's safe, just that nothing stood out here." });
    }

    out.innerHTML = findings
      .map((f) => `<div class="url-finding ${f.flag ? "flag" : "ok"}">${f.text}</div>`)
      .join("");
  };

  btn.addEventListener("click", run);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") run();
  });
}