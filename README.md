# Green Hut — Restaurant Website (Prototype)


Files added: basic responsive front-end prototype built with static HTML/CSS/JS and a tiny Express backend for persistence.

How it works
- Open `index.html` in your browser or run the server (see below).
- The frontend uses `assets/js/data.js` for menu data and `assets/js/script.js` for interactivity.
- When the server is running, orders/bookings/reviews are sent to the backend (`/api/*`) and persisted to `server_data/store.json`. When the server is not available the client falls back to `localStorage`.

Pages
- `index.html` — Home with QR generator
- `menu.html` — Full dynamic menu, add to order, checkout
- `booking.html` — Seat booking form
- `tracking.html` — Live order tracking
- `staff.html` — Staff dashboard to view/update orders and bookings
- `reviews.html` — Submit ratings & comments
- `contact.html` — Phone and Google location code

Running with backend (optional)
- Install dependencies and start server (from project root):

```powershell
cd "c:\Users\ASUS\OneDrive\Desktop\food"
npm install
npm start
```

- The server will run on `http://localhost:3000` and provides API endpoints at `/api/*` for orders/bookings/reviews. The static site is served from the same directory.

Developer notes
- Client scripts: `assets/js/data.js` (menu) and `assets/js/script.js` (app logic).
- Server: `server.js` with persistent store at `server_data/store.json`.
- To switch fully to server mode, run `npm start` and open `http://localhost:3000` in your browser.
