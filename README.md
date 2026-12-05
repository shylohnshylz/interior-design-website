# 🏠 Studio Aarohi — Interior Design Website
### Complete setup guide (written for zero coding experience)

Congratulations — you have a complete, professional interior-design website with:

- ✨ Modern glassmorphism design (frosted-glass cards, soft glows, smooth animations)
- 📅 **Booking system** — visitors fill a form, you get every request
- 🔐 **Admin console** at `/admin.html` — confirm, decline, delete, search and export bookings
- 🚀 **Onsite SEO** — meta tags, social-share cards, Google structured data (JSON-LD), sitemap, robots.txt
- ⚡ Performance & security extras — fast static hosting, caching, security headers, spam honeypot

**Nothing costs money.** Everything runs on free tiers.

---

## 🗺️ How everything fits together

```
   Visitor's browser
        │
        ▼
 ┌─────────────────┐   auto-deploys    ┌────────────────────┐
 │ Cloudflare Pages │ ◄──────────────── │  GitHub repository │
 │  (hosts website) │   every push     │ (your website files)│
 └────────┬────────┘                   └────────────────────┘
          │ booking form submits
          ▼
 ┌────────────────────────────┐        ┌───────────────┐
 │ Google Apps Script (Code.gs)│ ─────► │ Google Sheets │
 │  your "backend"             │ saves  │ "Bookings" tab│
 └────────┬───────────────────┘        └───────────────┘
          │ you sign in at /admin.html
          ▼
   Admin console — view / confirm / decline / delete bookings
```

| Tool | What it does for you |
|---|---|
| **GitHub** | Free storage for your website files (like a cloud hard drive + version history) |
| **Cloudflare Pages** | Puts the website on the internet. Every time you change a file on GitHub, the site updates **automatically** (~1 minute) |
| **Google Apps Script + Sheets** | The "backend": receives bookings, stores them in a spreadsheet, emails you alerts, feeds the admin console |

---

## ✅ What you need (all free)

1. A **Google** account (Gmail)
2. A **GitHub** account — sign up at <https://github.com/signup>
3. A **Cloudflare** account — sign up at <https://dash.cloudflare.com/sign-up>

You'll also need this website folder on your computer (download/unzip it first).

**What the website folder contains:**

| File / folder | Purpose |
|---|---|
| `index.html` | The main website (edit text here) |
| `admin.html` | The admin console (login: username `admin`, password `design`) |
| `404.html` | Friendly "page not found" page |
| `css/style.css` | All the styling |
| `js/config.js` | ⭐ **The one file you edit** — backend URL, secret, admin login |
| `js/main.js`, `js/admin.js` | Site behaviour + admin dashboard logic |
| `Code.gs` | The backend code — you **paste** this into Google (don't host it) |
| `images/` | Website photos |
| `robots.txt`, `sitemap.xml`, `site.webmanifest`, `favicon.svg`, `_headers` | SEO & performance files |
| `README.md` | This guide |

> **Estimated total time: 45–60 minutes** the first time. After that, updates take seconds.

---

# PART 1 — Put your website files on GitHub

**Goal: create a free GitHub repository containing all the website files.**

1. Go to <https://github.com> and sign in.
2. In the top-right, click the **+** icon → **New repository**.
3. Repository name: `interior-design-website` (any name works).
4. Keep it **Public** (required for free Cloudflare Pages) — or Private (also works now on the free plan).
5. **Do NOT** tick "Add a README file" (we already have one).
6. Click **Create repository**.
7. On the next screen, click the link **"uploading an existing file"**.
8. Open your downloaded `interior-design-site` folder, select **ALL files and folders inside it** (Ctrl+A / Cmd+A), and drag them into the browser upload area.
   - You should see: `css`, `js`, `images`, and the files `index.html`, `admin.html`, `404.html`, `Code.gs`, `README.md`, `robots.txt`, `sitemap.xml`, `favicon.svg`, `site.webmanifest`, `_headers`.
   - ⚠️ Drag the **contents** of the folder (so `index.html` sits at the top level, not inside another folder).
9. Click **Commit changes** (green button, bottom).

✅ **Done — your files are on GitHub.** The site isn't live yet; that's Cloudflare's job (Part 5).

---

# PART 2 — Create the Google Sheet (your bookings database)

**Goal: a spreadsheet where every booking is saved automatically.**

1. Go to <https://sheets.new> — this creates a fresh Google Sheet.
2. Name it (top-left): **Studio Aarohi Bookings**.
3. Don't worry about the empty grid — the backend creates its own `Bookings` tab and columns automatically on the first booking.

Keep this tab open; we continue in Part 3 right inside it.

---

# PART 3 — Set up the backend (Google Apps Script)

**Goal: turn the Sheet into a live API that receives bookings. `Code.gs` is the code — you just paste it.**

1. In your Google Sheet, click **Extensions → Apps Script** (top menu). A new tab (script.google.com) opens.
2. You'll see a file with some placeholder code. Select all of it (Ctrl+A / Cmd+A) and **delete it**.
3. Open the file `Code.gs` from your website folder (open it in Notepad / TextEdit), select all, copy everything.
4. Paste it into the Apps Script editor. It should save automatically.
5. **Edit the two lines at the top** in the `EDIT ME` block:

   ```javascript
   var SHARED_SECRET = 'change-this-secret-2026'; // ← change this
   var ADMIN_EMAIL   = '';                        // ← add your email here
   ```

   - **SHARED_SECRET**: make up a private phrase, e.g. `'mango-river-42-xK9'`. Keep it simple — letters, numbers, dashes. **Write it down**; you'll paste the exact same phrase into the website in Part 4.
   - **ADMIN_EMAIL**: put your Gmail address in quotes, e.g. `'you@gmail.com'` — you'll get an email every time someone books. (Leave `''` to disable alerts.)

   Example after editing:
   ```javascript
   var SHARED_SECRET = 'mango-river-42-xK9';
   var ADMIN_EMAIL   = 'you@gmail.com';
   ```

6. Click the 💾 **Save** icon (or Ctrl+S / Cmd+S). Name the project `Studio Aarohi Backend` if prompted.
7. Click the blue **Deploy** button (top-right) → **New deployment**.
8. Click the gear/icon next to "Select type" → choose **Web app**.
9. Fill in:
   - **Description**: `v1` (anything)
   - **Execute as**: **Me** (your email)
   - **Who has access**: **Anyone**  ← ⚠️ critical, bookings fail without this
10. Click **Deploy**.
11. Google may ask you to **Authorize access** → choose your account → if you see "Google hasn't verified this app", click **Advanced → Go to … (unsafe)** → **Allow**. (This warning appears only because *you* are the author of your own script — it's your own code.)
12. Copy the **Web app URL** — it looks like:
    `https://script.google.com/macros/s/AKfycb....................../exec`

    ✅ **Test it**: paste the URL into a new browser tab and press Enter. You should see a page saying **"✓ Studio Aarohi backend is live"**. If you see that, the backend works!

> ⚠️ **Important rule for later:** every time you change `Code.gs`, you must publish a **new version**: **Deploy → Manage deployments → ✏️ pencil → Version: New version → Deploy**. Otherwise visitors keep using the old code.

---

# PART 4 — Connect the website to the backend

**Goal: tell the website where its backend lives, and set your admin password.**

Only **one file** needs editing: `js/config.js`.

1. On GitHub, open your repository → click the **`js`** folder → click **`config.js`**.
2. Click the **pencil icon** (✏️ Edit this file) at the top-right.
3. Make these three changes:

   ```javascript
   GAS_WEB_APP_URL:  "https://script.google.com/macros/s/AKfycb.../exec",  // ← paste YOUR URL from Part 3, Step 12 (keep the quotes!)
   API_SECRET:       "mango-river-42-xK9",   // ← SAME phrase as SHARED_SECRET in Code.gs
   ADMIN_USERNAME:   "admin",
   ADMIN_PASSWORD:   "design",               // ← CHANGE THIS to your own password!
   ```

4. Click **Commit changes** → **Commit changes** again.
5. Wait ~1 minute for Cloudflare (Part 5) to redeploy… actually you haven't connected Cloudflare yet — that's fine, this file will be picked up automatically when you do.

Also update the same `SHARED_SECRET` line inside `Code.gs` **only if** you changed it after Part 3 — the two must always match.

✅ The admin console login is now whatever you set in `ADMIN_USERNAME` / `ADMIN_PASSWORD` (default requested: `admin` / `design`).

---

# PART 5 — Put the website online with Cloudflare Pages

**Goal: connect GitHub → Cloudflare so your site gets a real URL and auto-updates.**

1. Go to the **Cloudflare dashboard**: <https://dash.cloudflare.com>
2. In the left sidebar: **Workers & Pages** → click **Create** → tab **Pages** → **Connect to Git**.
   (If you don't see Workers & Pages, look under "Account Home → Account Managers", or use the search bar at the top and type "Pages".)
3. Click **GitHub** and authorise Cloudflare when asked (it may request access to "All repositories" or a specific one — pick your `interior-design-website` repo if offered).
4. Select your repository **`interior-design-website`** → click **Begin setup**.
5. Fill in the build settings **exactly** like this:

   | Setting | Value |
   |---|---|
   | Project name | anything you like, e.g. `studioaarohi` |
   | Production branch | `main` (default) |
   | Framework preset | **None** |
   | Build command | *(leave EMPTY — delete anything pre-filled)* |
   | Build output directory | `/` *(leave default)* |

6. Click **Save and Deploy**. 🎉
7. After 1–2 minutes you'll see **"Your site is live"** with a URL like:
   `https://studioaarohi.pages.dev`

**Your website is now online**, and every future change you commit on GitHub redeploys automatically.

Your pages:
- Website: `https://studioaarohi.pages.dev/`
- Admin console: `https://studioaarohi.pages.dev/admin.html` (Cloudflare also serves this at the shorter `/admin`)

> 💡 **Custom domain (optional):** In Cloudflare dashboard → Workers & Pages → your project → **Custom domains** → **Set up a custom domain** (e.g. `www.studioaarohi.com`). If your domain's DNS is already on Cloudflare it takes one click. Then update the domain placeholders described in Part 6.

---

# PART 6 — SEO: make Google love your site

The website already ships with strong **onsite SEO**: descriptive `<title>`/meta description, Open Graph + Twitter cards (nice link previews on WhatsApp/social), canonical URL, semantic HTML, alt text on every image, lazy loading, mobile-friendly responsive layout, a `404` page, `robots.txt`, `sitemap.xml`, and **structured data** (LocalBusiness + FAQ + WebSite JSON-LD).

You only need to do two things:

### 6.1 — Replace the placeholder domain
Search your GitHub repo for the text **`studioaarohi.example`** (use GitHub's search box, or edit each file). It appears in:
- `index.html` (canonical URL, og:url, og:image, JSON-LD `url`/`image` fields)
- `robots.txt` (sitemap line)
- `sitemap.xml` (the `<loc>` line)

Replace every `https://studioaarohi.example` with your real URL (e.g. `https://studioaarohi.pages.dev` or your custom domain). Commit — Cloudflare redeploys automatically.

Also personalise the placeholder content while you're at it (all inside `index.html` — click the file on GitHub, press the pencil, find & replace with your browser's Ctrl+F while reading):
- Business name **Studio Aarohi** → your company name
- Phone **`+91 98765 43210`** / email **`hello@studioaarohi.example`** / address → your real contact details (also update them in `js/config.js` and in the JSON-LD block in `index.html`)
- Social links in the JSON-LD `sameAs` list → your real Instagram/Facebook/Pinterest URLs
- Sample testimonials & project names → your real ones (fake-looking content hurts trust; replace before ads!)

### 6.2 — Register with Google Search Console
1. Go to <https://search.google.com/search-console> → sign in with Google.
2. Add property → choose **Domain** or **URL prefix** → enter your site URL.
3. Verify ownership (Search Console gives you a DNS TXT record or an HTML file — Cloudflare makes the DNS option easy: it shows you the record, you add it under **DNS → Add record** in your Cloudflare dashboard if the domain is there; or use the "HTML tag" option and paste the tag into `index.html`'s `<head>` on GitHub).
4. Once verified, open the **Sitemaps** section (left menu) → enter `sitemap.xml` → **Submit**.

Google typically starts showing your site in search results within a few days to weeks. 📈

---

# PART 7 — Extra optimisations already included

- **`_headers` file** — Cloudflare Pages automatically applies these: browser security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`) and 1-year caching for `/images/*` (faster repeat visits).
- **Spam honeypot** — the booking form has an invisible field that catches bots.
- **Server-side validation** in `Code.gs` — junk submissions are rejected even if someone bypasses the page.
- **Formula-injection protection** — malicious text like `=CMD()` in the form can't run in your Google Sheet.
- **Accessibility** — keyboard navigation, screen-reader labels, `prefers-reduced-motion` support.

### Optional: Google Analytics (free traffic stats)
1. Go to <https://analytics.google.com> → Admin → create a **Media Property** → get your Measurement ID (`G-XXXXXXXXXX`).
2. On GitHub, open `index.html`, find the commented block that starts with `OPTIONAL: GOOGLE ANALYTICS`, uncomment it (remove `<!--` and `-->`) and replace `G-XXXXXXXXXX` (both places) with your ID.

---

# PART 8 — Test everything (5-minute checklist)

- [ ] Open your site URL → it loads with photos and the glass design
- [ ] Submit the booking form with your own details → you should see a green ✓ confirmation with a reference ID
- [ ] Check your **Google Sheet** → a new `Bookings` tab appeared with your row in it
- [ ] Check your **email** (if you set `ADMIN_EMAIL`) → new-booking alert arrived
- [ ] Open `/admin.html` → log in (`admin` / `design` or your changed password)
- [ ] Your test booking appears in the table → try ✅ Confirm, ✖ Decline, 🗑 Delete, search, and **Export CSV**
- [ ] Refresh the sheet → status changes are saved there too
- [ ] Try the site on your phone 📱

---

# 🔧 Everyday maintenance (no code needed)

### Update text or prices
GitHub → open `index.html` → pencil icon ✏️ → edit → **Commit changes**. Site updates in ~1 minute.

### Replace a photo
Keep the **same file name** (e.g. `images/portfolio-kitchen.jpg`), upload the new photo over the old one: repo → `images` folder → **Add file → Upload files** → drag the new photo → it asks to replace → Commit. Done — the site picks it up automatically.

### Change the admin password
`js/config.js` on GitHub → pencil → change `ADMIN_PASSWORD` → commit.

### Change the API secret (do this if it ever leaks)
1. `Code.gs` in Apps Script → change `SHARED_SECRET` → Save → **Deploy → Manage deployments → ✏️ → New version → Deploy**
2. `js/config.js` on GitHub → change `API_SECRET` to the same phrase → commit.

### See all bookings as raw data
Open your Google Sheet — every booking is a row (timestamp, ID, contact, project, status…). You can sort/filter there too.

---

# 🩺 Troubleshooting

| Problem | Fix |
|---|---|
| Form says *"backend isn't connected yet"* | `js/config.js` still has `PASTE_YOUR_...` — do Part 4, and make sure the URL starts with `https://script.google.com/macros/s/` and ends with `/exec` |
| Form shows *"Unauthorized"* | `API_SECRET` in `config.js` ≠ `SHARED_SECRET` in `Code.gs`. Make them identical, then republish a **new version** of the Apps Script deployment |
| Admin console can't load bookings | Same secret mismatch, or deployment "Who has access" isn't **Anyone** |
| Apps Script deploy fails / script error | Re-check you pasted the **whole** `Code.gs` file and edited only the two `EDIT ME` lines |
| Cloudflare deploy fails | Build command must be **empty**, output directory `/`, and `index.html` must be at the **top level** of the repo (not inside a subfolder) |
| Site changes not appearing | Wait 1–2 minutes and hard-refresh (Ctrl+Shift+R). Check the commit actually saved on GitHub |
| Bookings arrive but email alert doesn't | `ADMIN_EMAIL` was left empty, or Google blocked the first send — check the sheet row exists; alerts are best-effort |
| Page looks unstyled | You opened `index.html` by double-clicking it (file:// path breaks `/css/...` links). It works correctly on the hosted URL; for local preview use the included live preview or a local server |

---

# 🔐 Security notes (read once, then relax)

- The admin login is **client-side** (checked in the browser). That's standard for this free, no-server setup and stops casual visitors — but a technical person could inspect the page source. **Rules of thumb:**
  - Use a strong `ADMIN_PASSWORD` (not `design` for long).
  - Never store sensitive personal/financial data in bookings — name, phone, email, project info is fine.
  - Keep `API_SECRET` private; change it if it ever leaks (instructions above).
- Anyone with your Web App URL *can* submit bookings (that's intentional — it's a public form), but they **cannot** read existing bookings (protected by the secret) — and spam is limited by the honeypot + validation.
- If you later outgrow this, the natural upgrade path is Cloudflare Workers + a real database, with the same design. Ask and it can be built.

---

# 🎉 Final launch checklist

- [ ] Real business name, phone, email, address everywhere (index.html, config.js, JSON-LD)
- [ ] Real photos instead of / alongside the samples in `images/`
- [ ] Real testimonials (or remove sample ones)
- [ ] `studioaarohi.example` replaced with your real domain everywhere (Part 6.1)
- [ ] Admin password changed (Part 4)
- [ ] API secret changed (Part 3)
- [ ] Test booking submitted & visible in admin console
- [ ] Search Console verified + sitemap submitted (Part 6.2)
- [ ] (Optional) Custom domain connected in Cloudflare
- [ ] (Optional) Google Analytics enabled

**You're live. Good luck with Studio Aarohi! 🪩**