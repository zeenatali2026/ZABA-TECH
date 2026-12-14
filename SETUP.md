# ZABA tech: setup (Firebase project zaba-tech-4736e)

Files in this ZIP:
- `index.html` : the whole website (Master, Admin, Cashier, Kitchen, Dashboard, customer menu page `?menu=...`, zaba AI chat). The Firebase config of **zaba-tech-4736e** is already inside it.
- `database.rules.json` : Firebase Realtime Database Rules (copy-paste, step 3).
- `netlify/functions/zaba-ai.js` and `netlify.toml` : backend for zaba AI (step 4).

You can do all steps from a phone. Do them in this order.

---

## 1. Firebase project

1. Open **console.firebase.google.com** and choose project **zaba-tech-4736e**. Do not create a new project.
2. The config is already in `index.html`:
   ```js
   apiKey: "AIzaSyCN1VD0Bah3XAAYffxmdOMjbKz8iQApVTs",
   authDomain: "zaba-tech-4736e.firebaseapp.com",
   databaseURL: "https://zaba-tech-4736e-default-rtdb.firebaseio.com",
   projectId: "zaba-tech-4736e",
   appId: "1:262100691722:web:6b1d27033f08d8199c68f3"
   ```
3. Build > **Realtime Database**: if no database exists, press Create Database. Its address must be exactly
   `https://zaba-tech-4736e-default-rtdb.firebaseio.com`. If it shows a different address (for example `...europe-west1.firebasedatabase.app`), open `index.html`, find `databaseURL:` and paste that address.

## 2. Authentication (both ON)

Build > **Authentication** > Get started > **Sign-in method**:
1. Turn **Email/Password** ON and Save. (Used by the master and by every shop.)
2. Turn **Anonymous** ON and Save. (Used by customers, so they can order without logging in.)

If one of them is off, the site shows a clear message such as "Email/Password sign-in is not enabled".

## 3. Rules (the most important step)

Build > Realtime Database > **Rules** tab.
1. Tap inside the editor, **Select all**, and delete everything so the editor is empty.
2. Open `database.rules.json`, press the **Copy** button of the code block (do not select by finger; selecting by finger can copy only part of it). Paste into the editor once.
3. Scroll to the very bottom. The last line must be a single `}`. The file has 57 lines.
4. Press **Publish**. The blue "unpublished changes" bar must disappear and no red error may remain.

If Firebase says **"Unexpected EOF" at line N**, the pasted text ended too early (the editor got only the first N-1 lines). Clear the editor and paste again. If it keeps happening on the phone, switch Chrome to **Desktop site** or use a computer.

What these rules do:
- Only `master@zabatech.app` can write the `owners` node. Every shop has one entry there (`owners/<its Auth user id> = its Shop Code`).
- A shop can read and write only `shops/<its own Shop Code>`. Another shop's data gives "permission denied".
- Customers (anonymous) can read only the public menu mirror (`public/...`) and can only CREATE one new unpaid order in `inbox/...`. They cannot change the shop menu, settings or Easypaisa number, cannot mark an order paid, and cannot read other orders.
- The master registry (hotel names, codes, owner passwords) is readable only by the master account.
- Several phones can log in to the same shop at the same time. The rules look at the shop's user id, not at the device.

## 4. Netlify (website + zaba AI)

The website itself works without zaba AI. zaba AI needs the function and a key.

**A. Put the folder on GitHub** (phone is fine)
1. Make a free repository at github.com (Private).
2. Add the files: **Add file > Create new file**. Type the file name `index.html` and paste the content; Commit. Repeat for `database.rules.json`, `netlify.toml` and `SETUP.md`.
   For the function type the name `netlify/functions/zaba-ai.js` (typing the `/` creates the folders), paste the content, Commit. On a computer you can use **Add file > Upload files** and drag the whole unzipped folder.

**B. Connect to Netlify**
1. app.netlify.com > **Add new site > Import an existing project > GitHub**, choose the repository.
2. Build command: leave empty. Publish directory: `.` (already set by `netlify.toml`). Deploy.

**C. The AI key**
1. Netlify > your site > **Site configuration > Environment variables > Add a variable**.
2. Key: `ANTHROPIC_API_KEY`, value: your key from console.anthropic.com. (It stays on the server; it is never inside `index.html`.)
3. Optional: `ZABA_AI_MODEL` (default `claude-haiku-5-5`), `FIREBASE_DATABASE_URL` (default is already this project), `ZABA_TZ_OFFSET_MIN` (default 300 = Pakistan).
4. **Deploys > Trigger deploy > Deploy site** so the key is picked up.

Computer alternative: `npm i -g netlify-cli`, then inside the folder run `netlify login`, `netlify link`, `netlify env:set ANTHROPIC_API_KEY your-key`, `netlify deploy --prod`.

Drag and drop of only `index.html` publishes the site but NOT the function; zaba AI will answer "not deployed yet". Use GitHub or the CLI.

## 5. Master account (do this immediately after the first deploy)

1. Open `https://YOUR-SITE.netlify.app/?master=ZABA-OWNER-123` and press Continue.
2. Press **"First time? Create the master account"** and enter your own **Master Owner Code**: at least 8 characters and different from `ZABA-OWNER-123` (that one is in the link and in the page source). Write it down; this is the master password, and it is asked only once per device.
3. Do this right away: until the master account exists, the master email name is free for anyone.

## 6. Create stores and give them to hotels

1. On the master page press **Create New Store**. Enter Shop Name, Shop Code (long and hard to guess, for example `ARMAN1213K7`), Owner Password, WhatsApp (optional), colour, Offer Banner (optional).
2. If the code exists you get "This code already exists".
3. Give the hotel: the site link, the **Shop Code** (for all staff) and the **Owner Password** (only for the owner). The master page keeps showing each hotel's owner password, as you asked, so you can tell it if the owner forgets. The Admin PIN is created by the owner and is never shown to you.
4. Owner opens the site, enters the Shop Code, then the **Admin** tab. First time it asks for the Owner Password to create a PIN.
5. In Admin: change the shop name, password, WhatsApp, colour, offer banner and menu. Set the **Easypaisa number** (empty at first, format 03XXXXXXXXX) and copy the **Customer menu link** (`?menu=...`) to share with customers.

### Old stores
The two old Firebase projects are deleted and zaba-tech-4736e has no stores yet, so there is nothing to migrate. Every store must be created from the master page (that also creates its entry in the new `owners` node).

---

## Easypaisa (manual payment, 6 points)
1. The number box in Admin is empty until the owner types a valid 03XXXXXXXXX number.
2. Each shop has its own number; another shop never sees it.
3. Only the Admin page can change it. The customer page has no such field, and the rules block customers from writing it.
4. The customer sees that shop's number, the amount and a WhatsApp button. If the shop has no number, the Easypaisa option is not shown.
5. The customer pays in the Easypaisa app and sends the screenshot on WhatsApp. The owner presses **Payment received** (two taps) in Admin > Customer payments. It can be recorded only once, and the customer page updates by itself.
6. Kitchen cards show "Easypaisa · Unpaid/Paid" and never the customer's phone number. The amount is calculated from the shop's own menu; a price typed by the customer is ignored.

Nothing is verified automatically. The shop owner checks the screenshot himself.

## NOT in this ZIP (not built; do not expect them)
From the 25-part prompt these modules do **not** exist yet:
Reports (beyond the Dashboard and the sales numbers zaba AI reads), Inventory and recipes, Staff accounts and roles, Expenses and profit, QR code image (only the link exists), Delivery, Customer database and loyalty, Table reservations, Subscriptions and billing for hotels, scheduled backups, receipts/discounts/tax, promo codes, activity logs.
zaba AI says that expenses, stock, profit and customer data are not recorded; it does not invent them.

## Limits you should know
- The Admin PIN is a lock inside the app. The database treats every phone of one shop as the same user, so a technical person who knows a Shop Code could change that shop's data with browser tools. Customers and other shops cannot. A real per-admin login is a separate job.
- A shop's login is derived from its Shop Code, so use long, unguessable codes.
- The master code and the master link are inside the website source; the real protection of the master page is the master account you create in step 5.
- Easypaisa/JazzCash payments, monthly subscription collection and scheduled backups need outside services and are not automatic.
- `?local` opens a LOCAL DEMO (this browser only, not connected to Firebase). It is clearly labelled.
