# Bloom Street, in plain words

This is the short guide. It explains what the website is and how to walk through it. The file-by-file guide is [FRONTEND.md](FRONTEND.md).

## What this website is

Bloom Street is a demo flower shop in Bengaluru. A visitor can look at bouquets, bunches, plants, and hampers, book a function decoration, save a wishlist, use a coupon, and check out in Indian rupees.

Nothing is charged. Card and UPI boxes are on the checkout page so the screen looks complete. Those values stay in the browser. The shop does not store them and does not take a payment.

## Two programs

The shop you see is a website built with React. It lives in this folder, `flower-shop-frontend`.

The catalogue, accounts, baskets, and orders live in a second program, an Express API, in the sibling folder `flower-shop-backend`. That program stores them in MongoDB.

The browser never talks to the database. It asks the API. The API asks the database.

A guest who has not signed in keeps a basket only in this browser, under the name `bloom.guest.cart`. After sign-in, the basket moves to the account, and the browser keeps a sign-in token under the name `token`.

## How to start it

Start the API first, from `flower-shop-backend`:

```bash
npm install
npm run seed
npm start
```

`seed` loads the catalogue, the demo customer, and an admin account. If products are already stored, it does nothing. The API listens on port 3000. The connection settings stay in a local `.env` file and are not part of this guide.

Then, in this folder:

```bash
npm install
npm run dev
```

Open the address the dev server prints, usually `http://localhost:5173`.

## A walk around the shop

1. **Home** (`/`) introduces the shop. It shows flowers on the bench, occasions, a few function packages, and a short email list. The large picture is the Monsoon Rose Bouquet.
2. **Shop** (`/shop`) lists flowers. Search, category, occasion, price, rating, and sort live in the address bar, so a filtered link can be shared.
3. **One flower** (`/shop/monsoon-rose-bouquet`) is the Monsoon Rose Bouquet. You can set a quantity, add it to the basket, or save it. Saving asks you to sign in.
4. **Occasions** (`/occasions`) are reasons to send flowers, such as a birthday or a wedding. Each one opens the shop already filtered.
5. **Decorations** (`/decorations`) are function packages: a mandap, an entrance, a birthday stage, and so on. A package needs an event date and a venue area. The date must be at least as far ahead as that package’s lead time.
6. **Basket** (`/cart`) shows what you added, lets you change a flower quantity, and accepts the coupon `BLOOM10`.
7. **Checkout** (`/checkout`) asks for a name, an email, a mobile number, and an address. The PIN code decides delivery. Then you choose UPI, card, or cash on delivery and place the order. You land on an order page. A guest link includes the mobile number so the page can find the order again.

## Signing in

The demo customer is Meera Iyer:

- Email: `guest@bloomstreet.test`
- Password: `bloom`
- Mobile: `9845012345`
- Address: 42 Residency Road, Flat 3, Bengaluru 560025

Creating an account does not sign you in. The register page sends you to sign-in, and the sign-in page says the account was created.

After a fresh seed, Meera’s wishlist holds the Peace Lily and the Wedding Aisle Posy. She also has two orders:

| Order | Status | Payment | Total |
| --- | --- | --- | --- |
| `BS-10421` | Shipped | UPI | ₹3,357.90 |
| `BS-10427` | Placed | Cash on delivery | ₹992.95 |

`BS-10427` can still be cancelled. `BS-10421` cannot, because it has already shipped.

The account page has four tabs: profile, addresses, wishlist, and orders. You have to be signed in to open it. Signing out returns you to the home page.

There is an admin account on the server. This website has no admin screen.

## If you do not sign in

You can still fill the basket and check out. The basket stays in this browser until you sign in or place the order. Signing in copies those lines onto the account. Placing the order clears the guest basket.

To open an order later, use Contact (`/contact`) or the order page. Enter the order id and the mobile number from checkout. The demo orders use `9845012345`.

## Where the numbers come from

Prices are stored as paise, so ₹1,299 is the number `129900`. The screen turns that into rupees. A whole-rupee price is shown without paise. A total that is not a whole rupee, such as ₹3,357.90, shows two decimals.

- Flowers add 5% GST. Decoration packages add 18% GST.
- `BLOOM10` takes 10% off the goods first. GST is worked out after that discount.
- Standard delivery is free when the goods, after the coupon, are ₹499 or more. Otherwise it is ₹49.
- Express delivery is ₹99. It is never free.
- PIN codes that start with `79`, `18`, or `19` use remote delivery at ₹149.
- PIN code `999999` cannot receive flowers.
- A basket that is only decoration is an event booking. Delivery on that basket is ₹0. The shop confirms the venue by phone.

Checkout shows the total the server calculates. The basket’s own estimate is only a preview until a PIN code is entered.

The lists in `src/data` are the copy the seed loads. The pages you click do not read those files for the live catalogue. They ask the API. Two earlier check orders, `BS-10432` and `BS-10433`, reduced the live stock of the Monsoon Rose Bouquet and the White Lily Hand-tie by one each. If those orders are still in the database, the next new order id is `BS-10434`. The seed file itself still shows the original stock.

## Files you will open most often

| File | Why you open it |
| --- | --- |
| `src/App.jsx` | The list of pages and their addresses |
| `src/pages/` | One screen per address |
| `src/services/session.js` | Sign-in, basket, wishlist, and checkout, as the pages call them |
| `src/services/allapi.js` | One function for each API path |
| `src/services/baseURL.js` | The API address, `http://localhost:3000` |
| `src/domain/pricing.js` | The delivery and GST numbers, written out as a formula |
| `src/content/shop.js` | The shop name, story, hours, and questions |
| `src/data/products.js` | The catalogue the seed copies |

[FRONTEND.md](FRONTEND.md) explains every page and every source file, starting with the idea behind each one.
