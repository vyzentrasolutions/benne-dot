# Benne Dot

Static till for Benne Dot. It installs on a phone or counter, keeps every bill on the device, and syncs to a Google Sheet when one is connected. No build step: IndexedDB on the device, Apps Script in front of the Sheet.

Host the contents of this folder at `https://vyzentrasolutions.in/benne-dot/` (the address needs the trailing slash). Paths are relative, so the same folder also opens from a local static server.

```
index.html            app shell
config.js             café name, logo, API URL
css/                  Sneat, recoloured to the sign (cream, chocolate, orange)
js/                   store, sync, till, menu, bills, today, expenses, day close
apps-script/Code.gs   backend (paste into Benne Dot's own Sheet)
assets/logo.png       chef's-hat mark
```

The POS is the home screen. Menu prices already include GST. The first open seeds the tiffin menu (idly, dosa, benne dosa, breads, egg, curry, sweets, tea, and a bun). Each device prints its own bill numbers (`C1-0004`) so the receipt does not wait on the network.

Storage keys and the on-device database are named for Benne Dot, so this till does not share bills or a login with another café on `vyzentrasolutions.in`.

## Use it on one device

Open `index.html` (or the hosted folder) and choose **Continue on this device**. Edit the menu under Menu.

## Connect a Google Sheet

Use a new Sheet. Do not point this app at Ace Café's script.

1. Create a Sheet, for example "Benne Dot".
2. **Extensions → Apps Script**. Replace the sample with `apps-script/Code.gs`, and set the time zone to **(GMT+05:30) India Standard Time**.
3. Run **`setup`**. Approve the prompt. This creates the tabs, the opening menu, and the **Benne Dot** menu.
4. **Benne Dot → Set app password**.
5. **Deploy → New deployment → Web app**. Execute as **Me**, access **Anyone**. Copy the URL ending in `/exec`.
6. Paste it into `config.js` → `apiUrl`, or into Settings on the till.
7. Reload the app and log in. Anything saved on the device before this is sent up.

When `Code.gs` changes later: paste, save, then **Deploy → Manage deployments → Edit → New version**. The URL stays the same. Then **Benne Dot → Repair missing columns** if the tabs need new fields.

## Releasing a change

Bump every `?v=N` in `index.html` and `VERSION` in `sw.js` together. Installed copies then offer a reload.

The service worker is off on `localhost`. Set `localStorage.benne_sw = 1` to test it.

## What is stored

`MenuCategories`, `MenuItems`, `Bills`, `BillItems`, `BillPayments`, `Expenses`, `DayCloses`, `Settings`.

Rows are not deleted. A voided bill stays void. A payment is voided rather than edited. Day close keeps the sales figures from the moment it was saved.
