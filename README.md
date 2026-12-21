# Ask Dad

**The dad you did not have, in your pocket.**

This is **Phase 0** of Ask Dad: the foundation. It is a phone-friendly web app that people can open in their phone browser and add to their home screen like a real app.

### What is in Phase 0

| Page | What it does |
|---|---|
| **Home** (`/`) | Greeting, search bar, the 8 big category tiles, "volunteer as a Dad" card, language picker at the top |
| **Category** (`/category/vehicles` etc.) | Category name, icon, example jobs and "Guides coming soon" |
| **Search** (`/search`) | Finds categories and example jobs. Understands words like "tyre", "boiler", "L2". Has a microphone button on phones that support it |
| **Need Dad Now** (`/need-dad`) | "Coming soon" page, plus a gas and sparks safety warning |
| **Log in / Sign up** (`/login`, `/signup`) | Email + password, or "Continue with Google" |
| **Onboarding** (`/onboarding`) | Step 1 language, Step 2 how handy you are, Step 3 your home, boiler and car. Can be skipped |
| **Profile** (`/profile`) | Name, email, level, home summary, change language, volunteer button, log out |
| **Volunteer** (`/volunteer`) | "Coming soon" page explaining what volunteers will do |

**Not in Phase 0 (on purpose):** live calls, Snap to Diagnose, the full guide player, payments.

**Languages:** English, Nigerian Pidgin, Yoruba, Igbo, Hausa, French. Changing language changes the whole app instantly. The choice is saved on the phone and, if logged in, on the person's account so it follows them to other devices.

**Works without accounts:** if Supabase is not connected yet, the app still works for browsing. The login pages simply say "Accounts are not switched on yet". So you can show people the app today, even before step 1 below.

---

## Words you will see

- **Supabase**: a free service that stores your users and their data (your "database").
- **Vercel**: a free service that puts your app on the internet with a web address.
- **GitHub**: a free website that stores your code. Vercel reads your code from there.
- **Terminal**: the black window where you type commands. On Mac: open "Terminal". On Windows: open "PowerShell".
- **Environment variables / keys**: secret settings, like a password, that tell the app how to reach Supabase.

---

## 1. Create a free Supabase project and paste your keys

**About 10 minutes.**

### 1a. Make the project
1. Go to **supabase.com** and click **Start your project**. Sign up (Google or GitHub is easiest).
2. Click **New project**.
3. Name: `ask-dad`. Make up a **database password** and save it somewhere safe (a password manager or note).
4. Region: pick the one closest to your users (for the UK: **London**).
5. Click **Create new project**. Wait 1 to 2 minutes while it sets up.

### 1b. Create the tables (copy and paste, no typing)
1. In your Supabase project, click **SQL Editor** in the left menu.
2. Click **New query**.
3. On your computer, open the file `supabase/schema.sql` from this project. Select everything (Ctrl+A or Cmd+A), copy, paste into Supabase.
4. Click **Run** (bottom right). You should see "Success". Some yellow "NOTICE ... skipping" messages are normal.
5. Click **New query** again. Do the same with `supabase/seed.sql`. This adds the 8 categories.
6. Check it worked: click **Table Editor** on the left, then **categories**. You should see 8 rows: vehicles, furniture, appliances, gadgets, plumbing, electrics, garden, everyday.

Both files are safe to run again if you are not sure it worked.

### 1c. Copy your two keys
1. Click **Project Settings** (gear icon, bottom left), then **API** (it may be called **Data API** or **API Keys**).
2. Find **Project URL**. It looks like `https://abcdefgh.supabase.co`.
3. Find the **anon public** key (newer projects may call it the **publishable** key). It is a long line of letters.
4. Do **not** use the `service_role` / secret key. That one must never go in the app.

### 1d. Paste the keys into the app
1. In the project folder, find the file `.env.example`.
2. Make a copy of it and name the copy exactly `.env.local` (with the dot at the start).
3. Open `.env.local` and paste after the `=` signs, with no spaces or quotes:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...your long key...
   ```
4. Save the file.

> Why the names start with `NEXT_PUBLIC_`: that is how Next.js knows these two values are allowed in the phone browser. These two are safe to be public, because the database is locked with "Row Level Security" rules (in `schema.sql`) so each person can only see and change their own data.

### 1e. Tell Supabase where your app lives
1. In Supabase, go to **Authentication** then **URL Configuration**.
2. **Site URL**: `http://localhost:3000` for now (you will change this after step 3).
3. Under **Redirect URLs**, click **Add URL** and add: `http://localhost:3000/**`
4. Save.

### 1f. Email login: quick tip
By default Supabase sends a "confirm your email" link to new users. That is good for launch. While testing, you can turn it off so sign up is instant: **Authentication > Sign In / Providers > Email > turn off "Confirm email"**. Turn it back on before you launch.

Free Supabase sends only a few emails per hour. Before a big launch, set up your own email sender under **Authentication > Emails > SMTP** (Resend and Brevo have free plans).

### 1g. "Continue with Google" (optional, about 10 minutes)
1. Go to **console.cloud.google.com** and sign in. Create a new project called `Ask Dad`.
2. In the search bar type **OAuth consent screen**. Choose **External**, fill in the app name (Ask Dad), your email, and save.
3. Go to **Credentials** > **Create credentials** > **OAuth client ID** > type **Web application**.
4. Under **Authorised redirect URIs** click **Add URI** and paste:
   `https://YOUR-PROJECT.supabase.co/auth/v1/callback`
   (use your own Project URL from step 1c, then add `/auth/v1/callback`)
5. Click **Create**. Copy the **Client ID** and **Client secret**.
6. Back in Supabase: **Authentication > Sign In / Providers > Google**. Switch it on, paste the Client ID and Client secret, save.

If you skip this, the Google button will show an error. Email login still works.

---

## 2. Run the app on your computer

**About 10 minutes the first time.**

1. Install **Node.js**: go to **nodejs.org**, download the **LTS** version, install it like any program.
2. Open the Terminal.
3. Go into the project folder. Type `cd ` (with a space), drag the `ask-dad` folder into the Terminal window, press Enter.
4. Install the app's parts (only the first time, takes a minute or two):
   ```
   npm install
   ```
5. Start the app:
   ```
   npm run dev
   ```
6. Open your browser and go to **http://localhost:3000**. That is your app.
7. To make it look like a phone on your computer: in Chrome press F12, then click the little phone icon at the top of the panel.
8. To stop the app: click the Terminal and press **Ctrl + C**.

**Try it on your real phone (same WiFi):**
1. Stop the app, then start it with `npm run dev -- -H 0.0.0.0`
2. Find your computer's local address. Mac: System Settings > WiFi > Details > IP address. Windows: type `ipconfig` in PowerShell and look for "IPv4 Address". It looks like `192.168.1.23`.
3. On your phone's browser go to `http://192.168.1.23:3000` (your own number).

Login on the phone this way may not finish (Supabase sends you back to "localhost"). That is fine, browsing works. Login on the phone will work properly once it is on Vercel (step 3).

---

## 3. Put it on the internet for free with Vercel

**About 15 minutes.**

### 3a. Put the code on GitHub
1. Make a free account at **github.com**.
2. Click **+** (top right) > **New repository**. Name: `ask-dad`. Choose **Private**. Click **Create repository**.
3. Easiest way to upload: install **GitHub Desktop** (desktop.github.com), sign in, choose **File > Add local repository**, pick the `ask-dad` folder, then **Publish repository**.
   (Or ask Claude Code: "push this project to my GitHub repo ask-dad".)
4. The `.env.local` file with your keys will **not** be uploaded. That is on purpose, it is listed in `.gitignore`.

### 3b. Connect Vercel
1. Go to **vercel.com** and **Sign up with GitHub**. Choose the free **Hobby** plan.
2. Click **Add New... > Project**. Find `ask-dad` and click **Import**.
3. Open **Environment Variables** and add the same two keys from your `.env.local`:
   - Name `NEXT_PUBLIC_SUPABASE_URL`, value: your Project URL
   - Name `NEXT_PUBLIC_SUPABASE_ANON_KEY`, value: your anon key
4. Click **Deploy**. Wait about 2 minutes.
5. You get a web address like `https://ask-dad-xyz.vercel.app`. Open it on your phone!

### 3c. Tell Supabase your new address
1. Supabase > **Authentication > URL Configuration**.
2. Change **Site URL** to your Vercel address, e.g. `https://ask-dad-xyz.vercel.app`
3. Under **Redirect URLs**, add `https://ask-dad-xyz.vercel.app/**` (keep the localhost one too).
4. Save. Now login works on the live app.

### 3d. Updating the live app later
Every time new code is pushed to GitHub (GitHub Desktop: **Commit**, then **Push**), Vercel puts the new version live by itself in about 2 minutes.

### 3e. Your own domain (optional, about £10 a year)
Buy a domain (e.g. from Namecheap or Cloudflare). In Vercel: your project > **Settings > Domains > Add**, and follow the steps. Then add the new address to Supabase URL Configuration as in 3c.

### Install on a phone
- **Android (Chrome):** open the app, tap **Install** on the banner, or menu (three dots) > **Install app** / **Add to Home screen**.
- **iPhone (Safari):** open the app, tap the **Share** button, then **Add to Home Screen**.

---

## 4. How to change text and add a language

### Change any words in the app
All the words people see are in the folder `src/messages/`:

| File | Language |
|---|---|
| `en.json` | English (the master, every other language copies from it) |
| `pg.json` | Nigerian Pidgin |
| `yo.json` | Yoruba |
| `ig.json` | Igbo |
| `ha.json` | Hausa |
| `fr.json` | French |

Each line looks like this:
```json
"greeting": "Alright? What needs fixing today?",
```
Only change the words **on the right**, inside the quotes. Never change the word on the left (that is the label the app looks for).

Rules so nothing breaks:
- Keep the quotes `" "` around the words.
- Keep the comma at the end of the line if there was one.
- Keep things like `{step}` exactly as they are. The app swaps them for numbers.
- If you need a quote mark inside the text, use a curly one (’ or ”) instead of `"`.

After saving, the app on your computer updates by itself. To make it live, push to GitHub (step 3d).

### See which translations are missing
Yoruba, Igbo and Hausa are only **partly** translated (I only translated what I was confident about). Anything not translated shows in **English** automatically, so nothing ever looks broken. To see the list of what still needs translating, run:
```
npm run check-languages
```
French and Pidgin are complete, but **all five languages need a check by a native speaker before launch**. Ask a friend or a volunteer to read through their file.

### Add a new language (example: Twi, code `tw`)
1. In `src/messages/`, copy `en.json` and name the copy `tw.json`.
2. Translate the words on the right side. Anything you leave out shows in English.
3. Open `src/i18n/languages.ts` and add **two** lines:
   - In the `import` lines at the top: `import tw from "@/messages/tw.json";`
   - In the `LANGUAGES` list: `{ code: "tw", nativeName: "Twi", englishName: "Twi", speechCode: "ak-GH" },`
   - In the `MESSAGES` line: add `tw` so it reads `{ en, pg, yo, ig, ha, fr, tw }`
4. Save. The new language appears in every language picker.

Or just ask Claude Code: *"Add Twi as a language to Ask Dad"*.

> Honest note: in Phase 0, words live in files inside the app, so a new language goes live when you push to GitHub (Vercel redeploys by itself in ~2 minutes; you do not rebuild anything by hand). When guides arrive in Phase 1, guide text will be stored in Supabase with translations per language, so those can be added without touching code.

> Small note: the code `pg` for Nigerian Pidgin was your choice and works fine. The official international code is `pcm`, in case you ever connect to a translation service.

### Change a category's icon or colour
Open `src/lib/categories.ts`. Each category has an `Icon` (pictures from **lucide.dev/icons**) and a `tile` colour. Category names and example jobs are in the language files under `"categories"`.

---

## Where things are (folder map)

```
ask-dad/
├─ src/app/                 One folder per page
│  ├─ page.tsx              Home screen
│  ├─ category/[slug]/      Category page
│  ├─ search/               Search page
│  ├─ need-dad/             Need Dad Now (coming soon)
│  ├─ login/  signup/       Log in and sign up
│  ├─ onboarding/           3-step setup
│  ├─ profile/              Profile
│  ├─ volunteer/            Volunteer (coming soon)
│  ├─ auth/callback/        Where Google sends people back after login
│  └─ manifest.ts           Makes it installable on phones
├─ src/components/          Building blocks shared by pages (menu, language picker...)
├─ src/messages/            ALL the words, one file per language
├─ src/i18n/languages.ts    The list of languages
├─ src/lib/categories.ts    The 8 categories, icons and search words
├─ supabase/schema.sql      Creates the database tables and safety rules
├─ supabase/seed.sql        Adds the 8 categories
├─ public/icons/            App icons
├─ public/sw.js             Lets the app open even with a weak signal
└─ .env.example             Template for your secret keys
```

### Database tables (in Supabase)
- **profiles**: one row per user (made automatically when someone signs up): email, name, language, level, country, city.
- **home_profiles**: flat or house, country, boiler make/model, car make/model/year.
- **categories**: the 8 categories. Anyone can read. Only you can change them, in the Supabase Table Editor.
- **guides**: empty for now. Ready for Phase 1.
- **volunteer_profiles**: empty for now. Ready for Phase 2. Volunteers can never approve themselves, make themselves "verified pro" or give themselves points. Only you can, from the Supabase dashboard.

Every table has Row Level Security switched on.

---

## If something goes wrong

| Problem | Fix |
|---|---|
| `npm: command not found` | Node.js is not installed. Do step 2.1, then close and reopen the Terminal. |
| Login pages say "Accounts are not switched on yet" | The keys are missing. Check `.env.local` (step 1d), then stop the app (Ctrl+C) and run `npm run dev` again. On Vercel: check Environment Variables, then **Deployments > ... > Redeploy**. |
| Google button gives an error | Google is not switched on in Supabase (step 1g), or the redirect address is wrong. |
| After login you land on a "localhost" page that does not open | Supabase Site URL still says localhost. Do step 3c. |
| "Email rate limit exceeded" | Supabase free email limit. Wait an hour, or turn off "Confirm email" while testing (step 1f). |
| Saving my home shows "Something went wrong" | `schema.sql` was probably not run. Do step 1b again. |
| The app looks old on my phone after an update | Close the app fully and open it again. |

---

## Useful commands

| Command | What it does |
|---|---|
| `npm install` | Downloads the app's parts (first time only, or after an update) |
| `npm run dev` | Runs the app on your computer at http://localhost:3000 |
| `npm run build` | Checks everything is OK, the same way Vercel does |
| `npm run check-languages` | Lists text that still needs translating |
| `npm run icons` | Remakes the app icons after you change `public/icons/icon.svg` |
