# Bloom Street

Bloom Street is a storefront for a florist in Bengaluru. Customers can browse bouquets, bunches, plants, and hampers, book a function decoration package, save a wishlist, apply a coupon, and check out in Indian rupees. Nothing is charged.

The React app calls an Express API. The API keeps the catalogue, accounts, baskets, and orders in MongoDB. A guest basket, before sign-in, stays in this browser under `bloom.guest.cart`. The sign-in token is `token` in `localStorage`.

A spoken script for this website and the API, in a short version and a long beginner version, is in [SCRIPT.md](../docs/SCRIPT.md).

## Stack

- Node.js 20 or newer, for the Vite dev server and production build
- React 19 and React Router, for moving between pages inside one app
- Vite
- Tailwind CSS for page layout, type, and color
- Bootstrap 5 and react-bootstrap for the basket drawer, account menu, toasts, order-cancel dialog, FAQ accordion, and quote carousel
- Sass, used only to import those Bootstrap pieces

React Router is the page map. It is not an API. Home, shop, a bouquet, a decoration package, basket, and checkout are separate URLs in the same React app.

## Run it

Start the API first, from the sibling folder `flower-shop-backend`:

```bash
npm install
npm run seed
npm start
```

`seed` loads the catalogue, the demo customer, and an admin account. It does nothing if products are already stored. Copy `.env.example` to `.env` and set `dbConnectString`, `jwtSecretKey`, and `PORT` (3000). The connection string stays out of git.

Then, in this folder:

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`. The API base URL is `src/services/baseURL.js`.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Serve that build locally |
| `npm run lint` | Run ESLint |

## Try the shop

- Demo customer: `guest@bloomstreet.test` / `bloom`
- Coupon: `BLOOM10` (10% off the goods subtotal)
- A normal PIN code such as `560001` offers standard and express delivery for flowers
- A remote PIN code such as `194101` offers remote delivery only
- `999999` is not serviceable for flowers
- Standard delivery is free when the goods total after the coupon is ₹499 or more. Otherwise it is ₹49
- Flowers show 5% GST. Decoration packages show 18% GST. Both are demo rates
- A decoration-only basket has no courier charge
- The demo account already has one shipped order and one placed order you can cancel

UPI and card fields on the checkout page are not stored with the order.

## Routes

| Path | Screen |
| --- | --- |
| `/` | Home |
| `/shop` | Flower catalog. Filters live in the query string |
| `/shop/:slug` | Bouquet, plant, or hamper |
| `/occasions` | Occasion list |
| `/decorations` | Function packages |
| `/decorations/:slug` | Package, event date, custom enquiry |
| `/cart` | Basket and coupon |
| `/checkout` | Address, PIN-code delivery, payment choice |
| `/orders/:orderId` | Confirmation and status |
| `/login`, `/register` | Account on the API. Register does not sign you in |
| `/account` | Profile, addresses, wishlist, orders |
| `/account/orders/:orderId` | An order opened from the account |
| `/about` | Shop story and questions |
| `/contact` | Message form and guest order lookup |
| Any other path | Not found |

## Where things live

```
src/data/           Seed copy of the catalogue. The running shop reads the API
src/content/        Shop name, story, and questions
src/domain/         Rupees, validators, and the guest basket
src/services/       Axios calls, in the bookstore client shape
src/components/     Layout, catalog, basket, checkout, account
src/pages/          One screen per route
src/hooks/          useState and useEffect helpers
src/ui/             Basket drawer and confirmation messages
docs/SIMPLE.md      Short guide: what the shop is and how to walk through it
docs/FRONTEND.md    Beginner guide to every page and every source file
docs/INTERVIEW.md   Mock interview questions and answers for this shop
docs/TECHNICAL.md   Earlier guide. Later sections still use older file names
```
