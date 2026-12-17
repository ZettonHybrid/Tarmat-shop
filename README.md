# TAR-Matsuri 2.0 Merch Preorder Shop

Mobile-first shopping app for **TAR-Matsuri 2.0** merch preorders with **in-page image zoom (lightbox)**, cart management, DuitNow QR checkout, and direct Google Sheet + Google Drive receipt sync.

## 1. Add Your DuitNow QR & Club Name
1. Save your DuitNow QR image as `images/duitnow-qr.jpg` (or `.png`).
2. Open `app.js` and update `CONFIG` at the top:
   ```js
   const CONFIG = {
     shopName: 'TAR-Matsuri 2.0 Merch Preorder',
     clubAccountName: 'Your Club Account Name',
     duitnowQrImage: './images/duitnow-qr.jpg',
     webhookUrl: '...',
   };
   ```

## 2. Update Google Apps Script (Once)
1. Open your Google Sheet → **Extensions → Apps Script**.
2. Paste the contents of `google_apps_script.gs` → **Save**.
3. Click **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy** (keeps the exact same Web App URL).

## 3. Publish Free on GitHub Pages
1. Create a new public repository on GitHub (e.g. `tar-matsuri-shop`).
2. Push this folder:
   ```bash
   git remote add origin https://github.com/ZettonHybrid/tar-matsuri-shop.git
   git push -u origin main
   ```
3. In your GitHub repo, open **Settings → Pages → Build and deployment**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` / `/ (root)` → **Save**
4. Your shop will be live in ~60 seconds at `https://zettonhybrid.github.io/tar-matsuri-shop/`.
