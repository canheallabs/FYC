# Forrest Yoga Chicago — site and weekly class setup

This is a static GitHub Pages site. There is no build step. The weekly schedule comes from a published Google Sheet, and an optional Google Apps Script sends the current ProtonMeet link by email and collects update requests.

## What is in this folder

- `index.html` — home page, weekly schedule, video, updates form, payment link
- `about.html` — About page using the supplied bio text
- `payment.html` — payment options page with PayPal, Venmo, card, cash/check, and mail
- `base.css` / `style.css` — site styles
- `config.js` — the only site settings file
- `app.js` — schedule loading, join dialog, and form behavior
- `apps-script/Code.gs` — optional Google Apps Script backend
- `spreadsheet/` — CSV templates for the Google Sheet tabs
- `data/schedule-sample.csv` — sample schedule used only while `demo` is on
- `CNAME` — custom domain for GitHub Pages
- `.nojekyll` — tells GitHub Pages not to run Jekyll

## 1. Preview the site locally

Do not open `index.html` directly from your computer. The schedule is loaded with a browser request, so use a small local server:

```bash
cd forrest-yoga-chicago
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

The sample schedule is dated December 21–24, 2026. Replace it with the real Google Sheet before publishing, or set `demo: false` in `config.js` to hide the sample.

## 2. Create the weekly Google Sheet

Create one Google Sheet with three tabs. The CSV files in `spreadsheet/` match these tabs and can be imported with **File > Import**.

### Schedule tab

Use these headers in row 1:

```text
id	date	time	status	join
```

Example:

```text
mon-10am	2026-12-21	10:00–11:30 AM	Open	yes
tue-630am	2026-12-22	6:30–7:30 AM	Open	yes
wed-10am	2026-12-23	10:00–11:30 AM	Open	yes
thu-off	2026-12-24	Off	Off	no
```

Notes:

- `id` is a short, unique label for the class slot. Keep it the same in the Schedule and Private links tabs. Stable labels such as `mon-10am` mean you do not have to rewrite IDs every week.
- `date` can be `YYYY-MM-DD` or `M/D/YYYY`. The site understands both. `YYYY-MM-DD` is the safest.
- `time` is display text. Write it the way you want it to appear, such as `10:00–11:30 AM`.
- `status` should be `Open` or `Off`. Other values are allowed, but the join button only appears when status is not `Off`.
- `join` should be `yes` or `no`. The join button appears only when `join` is yes and status is not `Off`.
- The site shows rows dated today or later. Past rows are ignored, so you can leave old weeks in the sheet if you prefer.

### Private links tab

Use these headers in row 1:

```text
id	proton_link	updated
```

Add one row for each Schedule `id`, with the current ProtonMeet link. Update the link here whenever it changes for security. This tab must stay private.

### Subscribers tab

Use these headers in row 1:

```text
Timestamp	Email	Source
```

The Apps Script adds new update requests here. You can leave the tab empty after adding the headers.

## 3. Publish only the Schedule tab

1. In the Google Sheet, choose **File > Share > Publish to web**.
2. Select the **Schedule** tab, not the entire spreadsheet.
3. Choose **Comma-separated values (.csv)**.
4. Click **Publish** and copy the URL. It will look like a long `docs.google.com/spreadsheets/d/e/.../pub?output=csv` link.
5. Paste that URL into `config.js` as `scheduleCsvUrl`.
6. Set `demo: false` once the real schedule is in place.

Do not publish the **Private links** tab or the entire spreadsheet. Anyone with a published link can read the published data, and the ProtonMeet links must not be public.

## 4. Set up the Apps Script backend

The site works without this step by opening an email request in the visitor's email app. The Apps Script is what sends the ProtonMeet link automatically and records update requests.

1. Open the weekly Google Sheet.
2. Choose **Extensions > Apps Script**.
3. Replace the default code with the contents of `apps-script/Code.gs`.
4. Save the project.
5. Choose **Deploy > New deployment**.
6. Select **Web app**.
7. Set **Execute as** to **Me**.
8. Set **Who has access** to **Anyone**.
9. Deploy, then authorize the script when Google asks.
10. Copy the Web app URL. It must end in `/exec`.
11. Paste that URL into `config.js` as `appsScriptUrl`.

Test it once:

1. Open the live site.
2. Click **Join online** for a class with a real ProtonMeet link in the Private links tab.
3. Submit your own email.
4. Confirm the email arrives with the correct link.
5. Submit the updates form and confirm a new row appears in the Subscribers tab.

If you change `Code.gs` later, create a new deployment version or edit the existing deployment so the live `/exec` URL uses the new code.

## 5. The weekly workflow

Each week:

1. In the **Schedule** tab, update dates, times, status, and `join`.
2. In the **Private links** tab, update the ProtonMeet link for each class ID.
3. Keep the IDs matched between the two tabs.
4. The published CSV updates automatically; you do not need to publish it again.
5. The site shows the upcoming rows on the next page load.

Only the Schedule tab is public. The Private links tab is read by Apps Script and is never sent to the browser.

## 6. Site settings

Edit `config.js`:

```js
window.FYC_CONFIG = {
  scheduleCsvUrl: "",
  appsScriptUrl: "",
  demo: true
};
```

- `scheduleCsvUrl` — the published Schedule CSV URL.
- `appsScriptUrl` — the deployed Apps Script `/exec` URL.
- `demo` — while true, the sample schedule appears until a real CSV URL is set.

When `appsScriptUrl` is blank, both forms fall back to opening an email to `forrestyogachicago@gmail.com`. The visitor still has to send that email, and you reply with the link manually. When `appsScriptUrl` is set, the join request sends the current link automatically and the updates form records the address.

## 7. Payment page

The payment page mirrors the options on the [Can Heal payment page](https://canheal.space/payment.html) and adds Venmo:

- Cash or check payable to Can Heal Labs, LLC
- PayPal: [paypal.com/paypalme/GwenChicago](https://www.paypal.com/paypalme/GwenChicago)
- Venmo: [account.venmo.com/u/CanHealLabs](https://account.venmo.com/u/CanHealLabs)
- Card through [Stripe](https://buy.stripe.com/dRm00j8TkeBycaX9yp8bS00)
- Mail: P.O. Box 220144, Chicago, IL 60622

If any payment link changes, edit `payment.html`. The home page button and navigation point to that local page.

## 8. About, video, brand, and contact

- **About** — the text in `about.html` comes from the supplied PDF. Edit `about.html` to change it.
- **Video** — the home page embeds the YouTube uploads playlist `UUgQbVncuycoW2p7PRb_F00A`. It starts with the newest upload, so new videos appear automatically. If the channel changes, update the playlist ID in `index.html`.
- **Brand** — the gradient orange circle is `assets/brand-mark.svg`. Replace that file if the mark changes.
- **Contact** — the footer has one contact button to `forrestyogachicago@gmail.com`. The join and updates forms use the same address only as a fallback.
- **Social links** — YouTube, Vimeo, Instagram, and SoundCloud are in the footer of each page.

## 9. Publish on GitHub Pages

1. Create a GitHub repository and upload the contents of this folder so `index.html` is at the repository root.
2. In the repository, open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose the `main` branch and the `/ (root)` folder, then save.
5. Under **Custom domain**, enter `forrestyogachicago.com` and save.
6. Wait for GitHub to check the DNS, then enable **Enforce HTTPS**.

The included `CNAME` file contains `forrestyogachicago.com`. Keep it in the repository root. If GitHub creates or updates the file through settings, keep the same domain.

## 10. Netfirms DNS for forrestyogachicago.com

In Netfirms, open the domain's **DNS & Nameservers > DNS Records** area. Remove conflicting old website records, then add:

| Type | Host | Value |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | `<your-github-username>.github.io` |

Replace `<your-github-username>` with the GitHub account or organization that owns the repository. These are the current GitHub Pages apex addresses documented by [GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). GitHub also documents optional IPv6 `AAAA` records on that page.

DNS changes can take time to propagate. After the records resolve, return to GitHub Pages and enable HTTPS. If Netfirms will not let you add the records because the domain is not hosted there, use a DNS provider that allows A and CNAME records, or contact Netfirms support.

## 11. Point forrestyogachicago.online to the .com site

Use Netfirms domain forwarding for the `.online` domain. In the Netfirms dashboard for `forrestyogachicago.online`, set a URL pointer or domain forward to:

```text
https://forrestyogachicago.com
```

Netfirms documents URL pointers in its [domain pointer help article](https://www.netfirms.com/help/article/domain-management-how-to-update-domain-pointers). A permanent redirect is best if Netfirms offers the choice. The `.online` domain does not need its own GitHub Pages repository.

## 12. Final checks

- Open the site at desktop and phone widths.
- Confirm the weekly classes appear and the Off row has no join button.
- Confirm the join dialog asks for an email and sends the correct link.
- Confirm the updates form records an address.
- Confirm the video loads and the payment links open.
- Confirm all footer social links and the contact button work.
- Confirm HTTPS is on and `www` redirects to the custom domain.
- Confirm `forrestyogachicago.online` forwards to the `.com` site.

## Reference links

- [GitHub Pages custom domain documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- [GitHub Pages HTTPS documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)
- [Netfirms domain pointers](https://www.netfirms.com/help/article/domain-management-how-to-update-domain-pointers)
- [Can Heal payment page](https://canheal.space/payment.html)
- [Forrest Yoga Chicago on YouTube](https://www.youtube.com/@ForrestYogaChicago)
