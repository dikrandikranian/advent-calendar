# Thayna's Advent Calendar 🎄

A 24-door Christmas advent calendar. It's free to host on Netlify, with no database to pay for.

- **Her page:** `https://your-site.netlify.app/`
- **Your page (to add and edit gifts):** `https://your-site.netlify.app/admin.html`

Each door unlocks at **00:00 Brazil time (America/São Paulo)** on its day. The lock is checked on the server, so she can't peek early by changing her phone's clock or reading the page code. When she opens a door for the first time, your phone gets a push notification.

---

## 1. Put it on Netlify (about 10 minutes, free)

Netlify has to *build* this project because it contains server functions, so drag-and-drop won't work. Connect it through GitHub instead:

1. Create a free account at **github.com**. Make a new **private** repository (for example `advent-calendar`).
2. Upload every file and folder from this zip **except `node_modules`**. Use **Add file → Upload files**, and keep the folder structure (`public/`, `netlify/`, `netlify.toml`, `package.json`).
3. Create a free account at **netlify.com** and choose **Add new project → Import an existing project → GitHub**. Pick the repository.
   You don't need to change any build settings, because `netlify.toml` handles them. Click **Deploy**.
4. Optional: under **Project configuration → Change project name**, give the site a nicer name such as `thayna-advent`. Your link then becomes `thayna-advent.netlify.app`.

> Using a computer with Node installed? You can skip GitHub: `npm install`, then `npx netlify-cli deploy --prod`.

## 2. Set your secrets (environment variables)

In Netlify, go to **Project configuration → Environment variables → Add a variable**:

| Variable | Required? | What it is |
|---|---|---|
| `ADMIN_PASSWORD` | **yes** | The password for `/admin.html`. Pick something she won't guess. |
| `NTFY_TOPIC` | for notifications | A secret, hard-to-guess name, e.g. `thayna-advent-k7q2x9`. |
| `NOTIFY_EMAIL` | optional | Also sends each notification to this email address. |
| `RECIPIENT_NAME` | optional | Defaults to `Thayna`. |
| `ADVENT_YEAR` | optional | Defaults to the current year. |

After you add or change a variable, **redeploy** with **Deploys → Trigger deploy → Deploy site**.

## 3. Get notifications on your phone (free)

1. Install the **ntfy** app (iOS App Store or Google Play).
2. Tap **+**, then subscribe to the same topic name you used for `NTFY_TOPIC`.
3. Open `/admin.html` and tap **Send test notification**. Your phone should buzz.

Treat the topic name like a password: anyone who knows it can read the notifications.

## 4. Add gifts

Open `/admin.html` and enter your password. For each day you can set:

- a **title** and **message** (line breaks are kept)
- a **photo** (it's resized automatically before upload)
- a **link** with its own button text, such as a song, a voucher, a video or a booking

You can edit any day, at any time, even after she has opened it. The admin page shows when she opened each door. **Preview** shows you exactly what she'll see. **Reset opened** marks a door as unopened again, which helps for testing.

If she opens a door before you've filled it in, she sees "still being wrapped by the elves…". That doesn't count as opening it, so you won't get a notification and she can come back later.

## Notes

- Gifts, photos and opening times are saved in **Netlify Blobs**. That storage is included with Netlify, so there's no separate database or bill. This little site uses a tiny fraction of the free plan.
- Add `?demo` to the URL (`/?demo`) to see the calendar with sample gifts. Demo mode doesn't touch your real data.
- `DEBUG_NOW` (for example `2026-12-10T09:00:00-03:00`) makes the site pretend it's a different date, which is useful for testing. **Remove it afterwards.**

_Last updated: Nov 30 — gift cards with QR codes and downloads._
