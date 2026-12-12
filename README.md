# Creator Picks — Recommended Products Site

A fast, mobile-first static website to list products you recommend on **Instagram** and **YouTube**, complete with instant live search, category filters, dark/light theme, and GitHub Pages deployment.

## Project Structure

- `index.html` — Main page layout
- `styles.css` — Responsive styling & light/dark themes
- `app.js` — Search, category filtering, and product card rendering
- `data/site-config.js` — Your brand name, handle, bio, social links, and disclosure
- `data/products.js` — Your recommended products list
- `.github/workflows/deploy-pages.yml` — Automated GitHub Pages deployment workflow
- `.nojekyll` — Ensures GitHub Pages serves static files directly

## How to Customize

1. **Profile & Social Links**: Edit `data/site-config.js`.
2. **Add or Update Products**: Edit the `window.PRODUCTS` array in `data/products.js`.
   Categories in the filter bar are generated automatically from the `category` values in `data/products.js`.

## Hosting on GitHub Pages

1. Create a new repository on GitHub (for example, `recommended-products` or `<username>.github.io`).
2. Push this project to the `main` branch:
   ```bash
   git add .
   git commit -m "Initial recommended products site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. In your GitHub repository, open **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **GitHub Actions** (recommended, uses `.github/workflows/deploy-pages.yml`) — or choose **Deploy from a branch** (`main`, `/ (root)`).
5. Your live URL will appear at `https://<your-username>.github.io/<your-repo>/` (or `https://<your-username>.github.io/` if using a user site repo).
