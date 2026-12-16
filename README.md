# Bhattarai Trading Pvt. Ltd.

Local furniture catalogue and enquiry site with a local admin dashboard. Product and enquiry data is stored in `data/store.json`; no hosted database or deployment service is required.

## Run locally

1. Install Node.js LTS.
2. Run `npm install`.
3. Run `npm start` (or `npm run dev`).
4. Open http://localhost:3000.

The redesigned admin dashboard is at http://localhost:3000/admin.html and is also linked from the homepage navigation. It lets you add product categories, upload products with images and prices, review the live catalogue, and remove products.

Copy `.env.example` to `.env` and set `ADMIN_EMAIL` and `ADMIN_PASSWORD` before starting the server. Keep `.env` private; it is ignored by Git. For hosted deployments, add the same variables in the hosting provider's environment settings. On Vercel, `/api/*` requests are routed to the shared Express handler so nested admin endpoints work. The server binds to `127.0.0.1` and is intended for local development only.

On first startup, the app creates `data/store.json` with sample products. Administrators can upload a JPG, PNG, WEBP or GIF image (up to 5 MB), add a name, category, description and price, and publish it to the homepage. Admin changes and customer enquiries are saved locally and remain available after restarting the server. Uploaded images are stored in `public/uploads`. Back up the data and uploads folders if you need to keep them.

## Before launch

- Replace the sample products and images with the company's real catalogue.
- Add actual contact details, location and business policies.
- This local server is not configured for public hosting; add production-grade authentication, hosting and storage before making it publicly accessible.
- Confirm privacy/consent requirements for collecting customer details.
