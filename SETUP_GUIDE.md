# Coach Ganesh Website — $0/Month Setup & Daily Management Guide

This website costs **$0/month to run** (only the custom domain cost).
- **Hosting:** Cloudflare Pages or GitHub Pages (free custom domain + HTTPS).
- **Schedule, Plans & Leads:** One **Google Sheet** owned by Ganesh. He can update meetup locations, times, or plans from the **Google Sheets app on his phone**, and every interested lead is automatically saved to the Sheet **and** emailed to him immediately.

---

## Step 1 — Set Up Ganesh's Google Sheet Backend (~5 Minutes)

1. Open [sheets.new](https://sheets.new) while signed into **Ganesh's Google account** (or create it on yours and share edit access with him).
2. Name the spreadsheet: **`Coach Ganesh — Website & Leads`**.
3. In the top menu, click **Extensions → Apps Script**.
4. Delete any placeholder code in `Code.gs`, and paste the full contents of [`backend/google-apps-script.gs`](backend/google-apps-script.gs).
5. Near the top of the pasted script, replace `COACH_EMAIL` with Ganesh's real email:
   ```javascript
   const COACH_EMAIL = "ganesh.real.email@gmail.com";
   ```
6. Click **Save** (`Ctrl + S`).
7. In the top toolbar, make sure the function dropdown shows **`setupGaneshSheet`** and click **Run**.
   - Google will ask for permission once → click **Review Permissions → Choose account → Advanced → Go to ... (unsafe) → Allow**.
   - Return to your spreadsheet: you will now see 3 cleanly formatted tabs: **`Schedule`**, **`Plans`**, and **`Leads`**!
8. Back in Apps Script, click **Deploy → New deployment**:
   - Type: **Web app**
   - Description: `Live website API`
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, and copy the **Web app URL** (looks like `https://script.google.com/macros/s/AKfycb.../exec`).

---

## Step 2 — Connect the Website (~1 Minute)

Open [`js/config.js`](js/config.js) and update:
1. `appsScriptUrl`: paste the Web App URL you just copied.
2. `contact.whatsappNumber`: Ganesh's WhatsApp number in international format without `+` (e.g. `"919840012345"`).
3. `contact.phoneDisplay`, `contact.email`, `contact.instagramHandle`, `contact.instagramUrl`.
4. *(Optional)* Replace `assets/hero.jpg`, `assets/run-club.jpg`, and `assets/boxing-1on1.jpg` anytime with Ganesh's real Chennai photos (keeping the same filenames).

---

## Step 3 — Deploy Free Hosting + Custom Domain (~5 Minutes)

### Option A: Cloudflare Pages (Recommended — fastest in India)
1. Push this folder to a GitHub repo (public or private).
2. Log in to [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git**.
3. Select the repo. Leave **Build command** blank and **Build output directory** as `/` (root). Click **Save and Deploy**.
4. Under **Custom domains**, add Ganesh's domain (e.g. `coachganesh.in`) and follow the 1-click DNS prompt. Free HTTPS is enabled automatically.

### Option B: GitHub Pages
1. Push this folder to a GitHub repo → **Settings → Pages**.
2. Source: **Deploy from a branch** → `main` → `/ (root)` → **Save**.
3. Enter the custom domain under **Custom domain** and check **Enforce HTTPS**.

---

## How Ganesh Updates the Site From His Phone (Zero Coding)

Install the **Google Sheets** app on Ganesh's phone and pin **`Coach Ganesh — Website & Leads`**:

- **Change a meetup location or time:** Edit any row in the **`Schedule`** tab.
  - Put the human-friendly name in **`Meetup Spot`** (e.g., `Elliot's Beach — Karl Schmidt Memorial, Besant Nagar`).
  - Put the Google Maps search address (or `lat,lng` coordinates) in **`Map Query`**. The website's embedded Google Map and "Open in Google Maps" navigation button update automatically!
  - *(Optional)* Paste a Google Maps share link into **`Google Maps Link`** for an exact pinned drop.
  - Set **`Active`** to `NO` to temporarily pause/hide any session (e.g., during monsoon rains) without deleting the row.
- **Edit training plans or pricing:** Edit the **`Plans`** tab (separate bullet points with `|`).
- **View interested people:** Open the **`Leads`** tab—every form submission lands there with timestamp (IST), phone, program interest, experience level, and a **`Status`** dropdown (`New`, `Contacted`, `Trial Booked`, `Active Member`). He also gets an instant email with a 1-tap **"Quick Reply on WhatsApp"** link for every new lead.
