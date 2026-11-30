# Bloom Street technical guide

> The current guides are [SIMPLE.md](SIMPLE.md) and [FRONTEND.md](FRONTEND.md). This file is the earlier guide. Later sections still say `storage.js` or `catalog.js` where the running code now uses `src/services/session.js` and `src/services/allapi.js`.

This guide explains the shop for someone new to the project. Each section starts with the idea, then says what this shop does with that idea.

Bloom Street is a florist in Bengaluru. The site lets a visitor browse bouquets, bunches, plants, and hampers, book a function decoration package, save a wishlist, apply a coupon, and check out in Indian rupees. Nothing is charged. The React app calls an Express API in the sibling folder `flower-shop-backend`. MongoDB keeps the catalogue, accounts, baskets, wishlists, orders, reviews, messages, and enquiries. A guest basket, before sign-in, is the only shop record in this browser.

Page sections written earlier name `storage.js` or `catalog.js` as the place that lists or saves. Those calls now go through `src/services/allapi.js` and `src/services/session.js`. The rules (filters, GST, delivery) are the same. The server runs them.

## How to read this

Read sections 1 to 4 once. They are the ideas the rest of the guide uses. Then use the contents to jump to a page or a file.

1. [Ideas the app is built on](#1-ideas-the-app-is-built-on)
2. [How a visit starts](#2-how-a-visit-starts)
3. [Where every file lives](#3-where-every-file-lives)
4. [Routes](#4-routes)
5. [Every page](#5-every-page)
6. [The frame around every page](#6-the-frame-around-every-page)
7. [Components](#7-components)
8. [Domain code](#8-domain-code)
9. [Hooks and short-lived screen state](#9-hooks-and-short-lived-screen-state)
10. [Words and catalog data](#10-words-and-catalog-data)
11. [How the shop looks](#11-how-the-shop-looks)
12. [Files outside `src`](#12-files-outside-src)
13. [Three walks through the shop](#13-three-walks-through-the-shop)
14. [What stays inside the browser](#14-what-stays-inside-the-browser)

Run the API first, from `flower-shop-backend`, with Node.js 20 or newer:

```bash
npm install
npm run seed
npm start
```

Then run this app:

```bash
npm install
npm run dev
```

Open the address Vite prints, usually `http://localhost:5173`. The browser calls `http://localhost:3000`.

Demo customer: `guest@bloomstreet.test` / `bloom`. Coupon: `BLOOM10`. Demo mobile on the seed orders: `9845012345`.

---

## 1. Ideas the app is built on

### A component is a function that returns a piece of the screen

React is a library for building a screen out of functions. A function that returns what should appear is called a **component**. `HomePage` is a component. `Header` is a component. `Price` is a component. Bigger components use smaller ones, the same way a page uses a heading, a form, and a list.

This project writes components as functions in `.jsx` files. A few files export more than one component. `ReviewList.jsx` exports `ReviewList` and `ReviewForm`. `ProfileForm.jsx` exports `ProfileForm` and `PasswordForm`. `EmptyState.jsx` exports `EmptyState` and `Alert`.

### JSX is HTML written in JavaScript

A file such as `HomePage.jsx` mixes JavaScript and tags:

```jsx
<h1 className="mt-3 font-serif text-5xl">{shop.hero.title}</h1>
```

That is **JSX**. It looks like HTML. It is JavaScript that React turns into elements on the page. A few HTML names change: `class` becomes `className`, and `for` on a label becomes `htmlFor`. Curly braces `{}` drop a JavaScript value into the markup.

You do not write `import React from 'react'` in these files. The build tool inserts the JSX helper. ESLint is told to allow that (`react/react-in-jsx-scope` is off in `eslint.config.js`).

### One HTML file, many screens

A classic website has one HTML file per page. The browser throws the page away and downloads the next one.

This shop is a **single-page app**. `index.html` is the only HTML document. It contains an empty `<div id="root">`. React fills that div. When you click Shop, React swaps the middle of the page. The header and footer stay mounted. The browser address bar still changes, so a link can be copied and the Back button works.

`react-router-dom` is the library that connects the address bar to a page component. It is a map of URLs. It does not call a server.

### The URL has three useful parts

Take `http://127.0.0.1:5173/shop/monsoon-rose-bouquet?sort=price-asc`.

| Part | Example | What it means here |
| --- | --- | --- |
| Path | `/shop/monsoon-rose-bouquet` | Which screen |
| Param | `:slug` = `monsoon-rose-bouquet` | A named piece of the path. The product page reads it with `useParams()` |
| Query string | `?sort=price-asc` | Extra choices after `?`. The shop page reads them with `useSearchParams()` |

A param is part of the identity of the page. A query string is a setting on that page. Filters on `/shop` live in the query string, so a filtered list can be bookmarked. Account tabs live in `?tab=`. A guest order is opened with `?phone=` so the page can prove which mobile number placed it.

### State is what can change while the page is open

**Props** are values a parent passes in, such as `<Price pricePaise={129900} />`. The child reads them. It does not own them.

**State** is memory a component owns. `useState` creates one value and a function that replaces it. Changing it makes React draw the component again. The quantity box on a product page is state. Typing in it does not write to disk.

**Effects** are `useEffect`. They run after the draw, for work that reaches outside the component: set the document title, listen for an event, stop listening when the component goes away.

React 19 runs the app in **Strict Mode** during `npm run dev` (`src/main.jsx` wraps `<App />` in `<StrictMode>`). In development, React mounts some components twice to reveal unsafe effects. The production build from `npm run build` does not do that.

### The browser can remember after a refresh

`localStorage` is a small store the browser keeps for this site. It survives a refresh and a closed tab. It is per browser, on this computer. Another browser, or another person, has a separate store.

This shop keeps two small values in `localStorage`. `token` is the sign-in token. `bloom.guest.cart` is the basket before sign-in. Accounts, the signed-in basket, orders, and the catalogue are on the server.

After a basket or session change, `notifyShop` fires a `bloom-shop` event on `window`. `useLive` hears it and reads the in-memory copy again. That is why the header badge updates when a product page adds an item.

The basket drawer and the toasts live in `src/ui/screen.js`. A refresh closes the drawer and clears the toasts. A signed-in basket is still on the server. A guest basket is still in `bloom.guest.cart`.

### Money is an integer number of paise

A rupee has 100 paise. This shop stores every amount as a whole number of paise so totals do not depend on binary fractions.

₹1,299.00 is `129900`. ₹49.00 is `4900`. ₹0.00 is `0`.

`formatINR` in `src/domain/money.js` divides by 100 and formats with `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`. A whole-rupee amount prints without paise (`₹1,299`). An amount with paise prints two decimals (`₹44.95`).

`quoteOrder` on the server, in `flower-shop-backend/domain/pricing.js`, turns a basket plus a PIN code into a final total. Checkout calls `POST /quoteOrder` and prints that result. The same rules are still written in `src/domain/pricing.js` so the numbers can be read beside the screen code. The page does not add the lines up itself.

### A form checks the fields, then saves

Every form follows the same shape:

1. The person submits.
2. A function in `src/domain/validators.js` returns `{ ok, errors }`.
3. If `ok` is false, the page stores `errors` and `Field` prints the message under the input.
4. If `ok` is true, the page calls a function in `src/services/session.js`.
5. That function throws an `Error` when the server refuses the save (wrong password, unknown coupon, not enough stock). The page shows `error.message`.

`fail(message, fields)` in `src/services/apiResult.js` builds that error. When the server sends `details.fields`, the page merges them into the field errors.

Inputs use `noValidate` on the `<form>`, so the browser’s own popup is off and these messages are the ones the person sees.

### What “lazy” used to mean, and what the code does now

`React.lazy` delays downloading a page file until the person opens that URL. The app used to wrap every page that way. A `<Suspense>` box in the layout showed “Loading the page…” while the file arrived.

The pages are ordinary imports now, written at the top of `src/App.jsx` the same way `Layout` is. The browser receives the page code with the rest of the app. There is no loading line between routes.

---

## 2. How a visit starts

The chain is short.

1. The browser loads `index.html`.
2. That file loads `/src/main.jsx` as a module.
3. `main.jsx` loads fonts, icons, and styles, finds `<div id="root">`, and tells React to draw `<App />`.
4. `App` reads the URL and picks a page.
5. `Layout` draws the header, that page, the footer, the basket drawer, and any toast.

### `index.html`

The document language is English. The icon is `/favicon.svg`. The viewport tag lets phones size the page to the screen. The description meta text is the sentence search engines can show: Bloom Street is a florist in Bengaluru. The title starts as `Bloom Street`. Each page replaces it through `useTitle`.

The body is only `<div id="root"></div>` and the script tag. There is no shop markup in the HTML file.

### `src/main.jsx`

This file runs once.

It imports four weights of Fraunces (500, 600, 700, and 600 italic) and three weights of Source Sans 3 (400, 600, 700), all Latin, from `@fontsource`. Those packages ship the font files, so the page does not call Google Fonts.

It imports Bootstrap Icons (`bootstrap-icons/font/bootstrap-icons.css`). The heart and the bag in the header are `<i className="bi bi-heart">` and `bi-bag`. Stars use `bi-star`, `bi-star-half`, and `bi-star-fill`.

It imports three style files, in this order:

- `src/index.css` — Tailwind and the shop’s own classes
- `src/styles/bootstrap.scss` — a small slice of Bootstrap
- `src/styles/bootstrap-theme.css` — shop colors for those Bootstrap widgets

`createRoot(document.getElementById('root')).render(...)` attaches React to the div. `<StrictMode>` wraps `<App />`.

### `src/App.jsx`

`App` is the default export. It renders one `BrowserRouter`. Inside it, `Routes` looks at the path and chooses the first matching `Route`.

Every real screen is a child of a parent route whose only job is to render `Layout`. `Layout` renders an `<Outlet />`. The outlet is the hole where the matched child appears. That is why the header and footer exist on the home page and on a missing page alike.

The parent path is the site root. Child paths are written without a leading slash (`shop`, `cart`, `account/orders/:orderId`). `index` means the parent path itself, `/`. `path="*"` matches anything still unmatched and renders `NotFoundPage`.

Both `/orders/:orderId` and `/account/orders/:orderId` render `OrderDetailPage`. One component, two URLs. The account link keeps the person in the account area of the address bar. The guest link is the shorter `/orders/...` URL.

---

## 3. Where every file lives

`node_modules/` is created by `npm install`. `dist/` is created by `npm run build`. Neither is hand-written. Edit the files below.

### The entry

| File | Role |
| --- | --- |
| `index.html` | The only HTML document. Holds `#root`. |
| `src/main.jsx` | Starts React, loads fonts and styles. |
| `src/App.jsx` | Imports every page and declares every route. |

### `src/pages/` — one screen per route

| File | URL |
| --- | --- |
| `HomePage.jsx` | `/` |
| `ShopPage.jsx` | `/shop` |
| `ProductPage.jsx` | `/shop/:slug` |
| `OccasionsPage.jsx` | `/occasions` |
| `DecorationsPage.jsx` | `/decorations` |
| `DecorationDetailPage.jsx` | `/decorations/:slug` |
| `CartPage.jsx` | `/cart` |
| `CheckoutPage.jsx` | `/checkout` |
| `OrderDetailPage.jsx` | `/orders/:orderId` and `/account/orders/:orderId` |
| `LoginPage.jsx` | `/login` |
| `RegisterPage.jsx` | `/register` |
| `AccountPage.jsx` | `/account` |
| `AboutPage.jsx` | `/about` |
| `ContactPage.jsx` | `/contact` |
| `NotFoundPage.jsx` | any other path |

### `src/components/` — pieces a page or the frame reuses

| File | Exports |
| --- | --- |
| `layout/Layout.jsx` | `Layout`, and the private `Notices` toast stack |
| `layout/Header.jsx` | `Header` |
| `layout/Footer.jsx` | `Footer` |
| `layout/MiniCart.jsx` | `MiniCart` |
| `layout/SearchSuggest.jsx` | `SearchSuggest` |
| `account/OrderTable.jsx` | `OrderTable`, `statusLabel` |
| `account/ProfileForm.jsx` | `ProfileForm`, `PasswordForm` |
| `account/StatusTimeline.jsx` | `StatusTimeline` |
| `cart/CartLine.jsx` | `CartLine` |
| `cart/CartSummary.jsx` | `CartSummary` |
| `cart/CouponForm.jsx` | `CouponForm` |
| `catalog/Arrangement.jsx` | `Arrangement` |
| `catalog/Filters.jsx` | `Filters` |
| `catalog/ProductCard.jsx` | `ProductCard` |
| `catalog/ProductGrid.jsx` | `ProductGrid` |
| `catalog/Rating.jsx` | `Rating` |
| `catalog/ReviewList.jsx` | `ReviewList`, `ReviewForm` |
| `checkout/AddressForm.jsx` | `AddressForm`, `emptyAddress` |
| `checkout/AddressList.jsx` | `AddressList` |
| `checkout/PaymentOptions.jsx` | `PaymentOptions` |
| `checkout/ShippingOptions.jsx` | `ShippingOptions` |
| `common/EmptyState.jsx` | `EmptyState`, `Alert` |
| `common/Field.jsx` | `Field` |
| `common/Price.jsx` | `Price` |
| `common/RequireAuth.jsx` | `RequireAuth` |

### `src/domain/` — rules shared by the pages

| File | Role |
| --- | --- |
| `money.js` | Format paise as rupees, format a date |
| `pricing.js` | Coupon, GST, delivery, the quote |
| `catalog.js` | Read and filter the product list |
| `query.js` | Shop filters to and from the query string |
| `validators.js` | Clean and check every form |
| `states.js` | State and union-territory names |
| `storage.js` | Read and write `localStorage` |

### `src/data/` and `src/content/` — facts that do not change at runtime

| File | Role |
| --- | --- |
| `content/shop.js` | Shop name, hero, address, hours, story, FAQ, quotes |
| `data/categories.js` | Flower categories, occasions, decoration categories |
| `data/products.js` | 16 flowers and 6 decoration packages |
| `data/reviews.js` | 8 seed reviews |
| `data/demo.js` | Coupon, demo customer, demo address, two demo orders |

### `src/hooks/`, `src/ui/`, styles

| File | Role |
| --- | --- |
| `hooks/useLive.js` | Re-read a value when `bloom-shop` fires |
| `hooks/useTitle.js` | Set `document.title` |
| `ui/screen.js` | Basket drawer open/closed, toast list |
| `index.css` | Tailwind theme and shop classes |
| `styles/bootstrap.scss` | Which Bootstrap pieces are included |
| `styles/bootstrap-theme.css` | Colors for those pieces |

### Project files next to `src/`

| File | Role |
| --- | --- |
| `package.json` | Name, scripts, libraries |
| `package-lock.json` | Exact versions `npm install` uses |
| `vite.config.js` | Vite, React, and Tailwind plugins |
| `eslint.config.js` | Lint rules |
| `README.md` | Short start guide |
| `docs/TECHNICAL.md` | This guide |
| `public/favicon.svg` | Tab icon, copied into the build as-is |

---

## 4. Routes

`App.jsx` declares these paths. All of them sit inside `Layout`.

| Path | Page | What the address is for |
| --- | --- | --- |
| `/` | `HomePage` | Landing |
| `/shop` | `ShopPage` | Flower catalog. Filters are the query string |
| `/shop/:slug` | `ProductPage` | One bouquet, bunch, plant, or hamper |
| `/occasions` | `OccasionsPage` | Reasons to send flowers |
| `/decorations` | `DecorationsPage` | Function packages. Optional `?category=` |
| `/decorations/:slug` | `DecorationDetailPage` | One package, a date, and an enquiry |
| `/cart` | `CartPage` | Basket and coupon |
| `/checkout` | `CheckoutPage` | Address, delivery, payment choice |
| `/orders/:orderId` | `OrderDetailPage` | Confirmation, status, guest lookup |
| `/login` | `LoginPage` | Sign in |
| `/register` | `RegisterPage` | Create an account in this browser |
| `/account` | `AccountPage` | Profile, addresses, wishlist, orders |
| `/account/orders/:orderId` | `OrderDetailPage` | The same order screen, opened from the account |
| `/about` | `AboutPage` | Story and questions |
| `/contact` | `ContactPage` | Visit details, a message, guest lookup |
| anything else | `NotFoundPage` | Unknown path |

### Shop query keys

`src/domain/query.js` is the translator.

`catalogQueryFromParams` reads:

| Key | Meaning | When it is omitted |
| --- | --- | --- |
| `q` | Search text | empty |
| `category` | Flower category slug | empty, meaning all categories |
| `occasion` | Occasion slug | empty |
| `minPrice` | Minimum price in rupees | empty |
| `maxPrice` | Maximum price in rupees | empty |
| `rating` | Minimum star rating | empty |
| `sort` | Sort key | `featured` |
| `page` | Page number | `1` |

`toCatalogParams` writes the same keys back and drops empties. It also drops `sort=featured` and `page=1`, so the default shop URL stays `/shop` with nothing after it.

Prices in the query string are rupees, not paise. `catalog.js` multiplies `minPrice` and `maxPrice` by 100 before comparing with `pricePaise`.

### Other query keys

| URL | Key | Read by |
| --- | --- | --- |
| `/decorations?category=wedding` | `category` | `DecorationsPage` |
| `/account?tab=orders` | `tab` | `AccountPage`. Missing or unknown tab means Profile |
| `/orders/BS-10421?phone=9845012345` | `phone` | `OrderDetailPage` |

### What you can pass through navigation state

React Router can attach a `state` object to a navigation. It is not part of the URL. A refresh drops it.

`RequireAuth` and the product Save button send the person to `/login` with `state.from` set to the page they wanted. `LoginPage` reads `location.state.from` and returns there after a successful sign-in. A direct visit to `/login` has no `from`, so it goes to `/account`.

---

## 5. Every page

Every page calls `useTitle`. The document title becomes `That title · Bloom Street`, or just `Bloom Street` when the home page passes an empty string.

### Home — `HomePage.jsx` — `/`

**The idea.** A landing page introduces the shop and offers a few ways in. It is a curated sample of the catalog, not the whole catalog.

**What this page does.** It reads `shop` from `src/content/shop.js` and several lists from `catalog.js`.

- The hero shows `shop.hero.kicker`, `title`, and `lede`, plus two links: Shop flowers (`/shop`) and Function decoration (`/decorations`). Beside the words is the arrangement whose slug is `shop.hero.featuredSlug`, which is `monsoon-rose-bouquet`. The picture links to `/shop/monsoon-rose-bouquet`.
- A sideways strip lists flower categories from `productCounts()`, each linking to `/shop?category=` that slug, with the number of arrangements.
- “On the bench” is `featuredProducts('flower')`: Monsoon Rose Bouquet, White Lily Hand-tie, Peace Lily, Rose and Chocolate Hamper, Wedding Aisle Posy.
- “Shop by occasion” is `occasionCounts()`, the same six occasions as the occasions page, each linking to `/shop?occasion=`.
- “For a function” is the first three `featuredProducts('decoration')`: Wedding Mandap and Aisle, Engagement Entrance, Reception Entrance Arch.
- A Bootstrap carousel rotates `shop.quotes` every 7 seconds. Dots show when there is more than one quote. There are three.
- “Often asked for” is the first four `bestsellerProducts()`: Monsoon Rose Bouquet, Birthday Garden Bunch, Marigold Toran Bunch, Rose and Chocolate Hamper.
- “Notes from the bench” is a newsletter form. `validateNewsletter` requires an email shape. `saveNewsletter` stores the address in `localStorage` and returns “You are on the list. We will write when the bench has something new.” The same address is stored once.

### Shop — `ShopPage.jsx` — `/shop`

**The idea.** A catalog page shows many products, lets the person narrow them, and remembers the narrowing in the URL so the list can be shared.

**What this page does.**

`useSearchParams` is the query string. `catalogQueryFromParams` turns it into an object. `listProducts(query)` returns flowers only (the default kind), filtered, sorted, and sliced into pages of 8.

The heading is the category name, or the occasion name, or “All flowers”. Under it, the page prints the total count. A category also prints its blurb.

`update(partial, resetPage)` merges the change into the query and writes it back with `toCatalogParams`. The router is told `replace: true`, so flipping a filter does not stack a new history entry for every keystroke. Changing a filter resets `page` to 1. Clicking a page number passes `resetPage = false` so the filter stays and only `page` changes.

The left column on a wide screen is `Filters`. The right column is `ProductGrid`, or `EmptyState` (“Nothing matches”) with a button that calls `setParams({})` and returns to `/shop`. Page buttons render when there is more than one page. The current page has `aria-current="page"`.

A line at the bottom links to `/decorations`.

### Product — `ProductPage.jsx` — `/shop/:slug`

**The idea.** A detail page is one sellable thing: picture, price, what is included, a way to buy, and what other people said.

**What this page does.**

`useParams()` reads `slug`. `getProduct(slug)` looks it up. The title becomes the product name, or “Arrangement” when nothing matches.

If the slug is missing, or the product is a decoration package, the page shows “That arrangement is not in the shop” and a link to `/shop`. Decoration packages have their own URL. Opening `/shop/wedding-mandap` hits this message on purpose, because `kind` is `decoration`.

For a flower, the page shows:

- Breadcrumb: Shop, then the category (`/shop?category=`).
- `Arrangement`, the name, blurb, `Rating`, `Price`, description, the `includes` list, and the occasion names.
- A quantity input from 1 to `stock`. At stock 0 the input and the button are disabled and the button reads “Out of stock”.
- “Add to basket” calls `addCartItem(productId, quantity)`. On success it calls `pushToast` with “{name} added to your basket.” and `openDrawer()`. On failure (unknown product, or quantity above stock) it shows the error under the buttons.
- “Save” / “Saved” toggles the wishlist. `useLive(readWishlist)` decides the label. With nobody signed in, the click goes to `/login` and carries `state.from` set to `product.href`, so sign-in returns to this product. `addWishlist` and `removeWishlist` throw if the session disappeared.
- “Notes” is `reviewsFor(productId)`, which mixes seed reviews and reviews saved in this browser. A signed-in person gets `ReviewForm`. Anyone else gets a sign-in link. After a successful note, `reviewTick` increments so the list is read again. The stars printed from `product.rating` and `product.reviewCount` stay at the catalog numbers. A new note appears in the list and does not change those two fields.
- “You may also like” is `relatedProducts(product)`, up to four flowers that share the category or an occasion.

Quantity is local state. It starts at 1 each visit. It is not the basket quantity.

### Occasions — `OccasionsPage.jsx` — `/occasions`

**The idea.** An occasion is a reason, not a department with its own products. The reason filters the flower catalog.

**What this page does.** `occasionCounts()` returns the six occasions from `categories.js`, each with `productCount`: how many flowers list that occasion. Each card links to `/shop?occasion=` the slug and shows the blurb. The intro says function work lives on its own page. This page does not list decoration packages.

The six occasions are Birthday, Anniversary, Wedding, Sympathy, Congratulations, and Just because.

### Decorations — `DecorationsPage.jsx` — `/decorations`

**The idea.** Function flowers are booked as a package with a starting price and a lead time. They are a second catalog, not a filter on the flower shop.

**What this page does.** It reads `?category`. Empty means all packages. The heading is the matching name from `decorationCategories`, or “Function decoration”.

`listProducts({ kind: 'decoration', category, pageSize: 12 })` returns the packages. There are six, so they fit on one page. This page does not render page buttons. Category chips call `setParams({ category: slug })` or `setParams({})` for All. The selected chip uses the solid `btn-ink` style.

The intro explains that checkout does not charge anyone and that the shop confirms by phone. A line at the bottom links to `/shop`.

Categories: Wedding, Engagement, Birthday function, Housewarming, Corporate.

### Decoration detail — `DecorationDetailPage.jsx` — `/decorations/:slug`

**The idea.** Booking a package needs a date and a place, because the shop has to show up. A package that is close but wrong needs a free-text enquiry. Both can live on the same page.

**What this page does.**

`getProduct(slug)` must return `kind === 'decoration'`. Anything else, including a flower slug, shows “That package is not listed” and a link to `/decorations`.

The page shows the arrangement, rating, “Starting at”, the price, “Lead time {leadDays} days”, the description, and `includes`.

`minDate(leadDays)` is today plus the lead time, formatted `YYYY-MM-DD`. The date input’s `min` is that day. `validateEventBooking` checks it again: the venue must be non-empty, and the date must be at least `leadDays` ahead of local midnight. The note is optional.

“Add to basket” calls `addCartItem(productId, 1, booking)`. A decoration line always has quantity 1. The event date, venue, and note are stored on the basket line. Success opens the drawer and shows a toast. A thrown error is shown as `errors.form`.

Reviews render in a list. This page does not offer `ReviewForm`. Seed notes for Wedding Mandap and Birthday Stage still appear.

“A different design” is a second form. `validateEnquiry` requires name, email, Indian mobile, a preferred date, and a message of at least 10 characters. It does not apply the package lead time. `saveEnquiry` appends the fields plus the package name to `enquiries` in `localStorage` and returns “Enquiry kept on this browser. Call the shop if the function is soon.”

“Other packages” is `relatedProducts`, up to four other decoration packages that share a category or an occasion.

### Basket — `CartPage.jsx` — `/cart`

**The idea.** The basket is the list the person intends to buy, plus a price breakdown, before they give an address.

**What this page does.** `useLive(readCart)` is the priced basket. An empty basket renders `EmptyState` with links to `/shop` and `/decorations`.

Each line is a `CartLine`. Flowers get minus and plus buttons that call `updateCartItem`. The minus button stops at 1. The plus button stops at `stock`. Decorations have no quantity control. Remove calls `removeCartItem`. “Clear basket” calls `clearCart`, which also drops the coupon.

`CouponForm` calls `applyCoupon` and `removeCoupon`. The only code that succeeds is `BLOOM10`. Any other code throws “That coupon is not valid. Try BLOOM10.”

`CartSummary` prints subtotal, discount, shipping, GST, and total. On this page the shipping figure is an estimate from `estimateShipping`, because there is no PIN code yet. The summary’s child is a link to `/checkout`.

A thrown message from quantity, remove, or clear is printed above the list in the spine color.

### Checkout — `CheckoutPage.jsx` — `/checkout`

**The idea.** Checkout collects who is buying, where it goes, how it travels, and how they would pay, then freezes those choices into an order. The basket is the input. The order is the output.

**What this page does.**

An empty basket renders `EmptyState` (“Nothing to check out”) and a link to `/shop`. The form is not shown.

The intro says this is a demo and that card and UPI details stay on the page.

**Contact.** Name, email, and mobile. If someone is signed in, the fields start as `user.name`, `user.email`, and `user.phone`. If the signed-in user changes while the page is open (sign-in in another interaction that updates the store), the render compares `user.userId` with `seenUser` and copies the new profile in, reloads saved addresses, and selects the default address.

**Address.** A signed-in person with at least one address sees two radios: Saved address and New address. Saved mode uses `AddressList`. New mode uses `AddressForm`. Guests only see the new-address form. A signed-in person adding a new address gets “Save this address to my account”, checked by default.

The active address is the selected saved address, or the form, depending on the mode. Its PIN code drives the quote.

**Delivery.** The page calls `quoteOrder` only when the basket has items and the PIN code matches a 6-digit pattern. Before that, `ShippingOptions` says “Enter a PIN code to see delivery options.” A quote error (for example PIN `999999` on a flower basket) renders `Alert` with the message. The chosen method is remembered in `chosenMethod`. If that method is not in the new list, the quote uses the first method in the list.

When every line is a decoration, the section heading says “Contact address” and the only method is Event booking at ₹0. A flower in the basket uses the PIN rules in `pricing.js`.

**Payment.** `PaymentOptions` offers UPI, debit or credit card, and cash on delivery. The default is `cod`. The UPI id and the card number, expiry, and CVV live in component state inside `PaymentOptions`. `placeOrder` receives only `paymentMethod` (`upi`, `card`, or `cod`). The typed card and UPI values are dropped when the person leaves the page.

**Submit.** `validateCheckout` checks contact, the address (or that a saved id was chosen), a shipping method id, and a known payment method. Then the page refuses to continue when the quote has an error. `placeOrder` writes the order, empties the basket, and optionally saves the new address. The page navigates to `/orders/{orderId}` for a signed-in person, and to `/orders/{orderId}?phone={mobile}` for a guest. The phone is required later so a guest can open the order.

The button says “Placing order…” while `submitting` is true and is disabled when there is no quote. Errors from `placeOrder` (empty basket, not enough stock, bad PIN) show above the button. Field errors from `err.details.fields` merge into the form.

The summary on the right uses the quote when the PIN is ready, and the cart estimate otherwise. The note under shipping is the chosen method’s label once quoted.

### Order — `OrderDetailPage.jsx` — `/orders/:orderId` and `/account/orders/:orderId`

**The idea.** An order confirmation is a receipt plus a status. A guest who lost the tab needs a second way to open the same receipt: order id plus the mobile number from checkout.

**What this page does.**

It reads `orderId` from the path and `phone` from the query string. `getOrder(orderId, phone)` returns the order when the signed-in user owns it, or when `phone` matches the order’s mobile. Otherwise it throws “We could not find that order.”

When the order is found:

- The kicker is the id, such as `Order BS-10421`. The heading is the status label (`Placed`, `Packed`, `Shipped`, `Out for delivery`, `Delivered`, `Cancelled`).
- `StatusTimeline` shows the steps. A cancelled order lists the timeline entries in spine-colored boxes. Any other status shows five steps: Placed, Packed, Shipped, Out for delivery, Delivered. Steps up to the current one are highlighted. A step with a timestamp prints the date. A future step says “Waiting”.
- “Cancel order” is shown only when `status === 'placed'`. It opens a Bootstrap modal. Confirm calls `cancelOrder`. The status becomes `cancelled` and a timeline entry “Cancelled” is added. `version` increments so the page reads the order again. Cancelling a packed, shipped, or already cancelled order throws “This order can no longer be cancelled.”
- The item list links each line to `/shop/{slug}` or `/decorations/{slug}`. Decoration lines show the event date and venue. The line total is `formatINR(lineTotalPaise)`.
- The aside shows the shipping address, `formatPhone` on the mobile, the delivery label and ETA, the payment label, the GST label, the total, and the coupon code when one was used.
- “Continue shopping” goes to `/shop`.

When the order is missing, the page shows “Find an order” and the error message. The form asks for order id and mobile. `validateTrack` requires both, and the mobile must be an Indian mobile. `findGuestOrder` matches id and normalized phone, then navigates to `/orders/{id}?phone=`. The demo orders match mobile `9845012345`.

`version` is read with `void version` so the cancel refresh is part of the render. The lookup form’s initial order id and phone come from the URL.

### Sign in — `LoginPage.jsx` — `/login`

**The idea.** Sign-in proves which stored customer is using this browser. Here the proof is an email and a password kept in `localStorage`, compared in the page’s own code.

**What this page does.** The page prints the demo customer `guest@bloomstreet.test` / `bloom`. `validateLogin` requires an email shape and a non-empty password. `login` finds the user by email, compares the password as plain text, sets `sessionUserId`, and fires `bloom-shop`. A mismatch throws “Email or password does not match.” Success navigates to `location.state.from` when that was set, otherwise to `/account`. A link under the form goes to `/register`.

The button reads “Signing in…” while the request flag is set. The work is synchronous. The flag still covers the click so the label can change if the call ever waits.

### Create account — `RegisterPage.jsx` — `/register`

**The idea.** Registration adds a customer to the same store sign-in reads, and signs them in immediately.

**What this page does.** Fields are name, email, mobile, and password. `validateRegister` uses the contact checks plus a password of at least 8 characters. `registerAccount` refuses a duplicate email with “An account with that email already exists.” and a field message “Try signing in instead.” The new user id looks like `usr_` plus eight characters from `crypto.randomUUID()`. The phone is stored normalized. An empty wishlist is created for that user. `sessionUserId` becomes the new id. The page then goes to `/account`. A link under the form goes to `/login`.

### Account — `AccountPage.jsx` — `/account`

**The idea.** An account page is private. The URL can say which section is open, and the sections share one signed-in customer.

**What this page does.**

`RequireAuth` wraps the screen. With no `currentUser`, it redirects to `/login` and sets `state.from` to the account path including the query, so `/account?tab=orders` comes back to the orders tab after sign-in.

The heading is “Hello, ” plus the first word of `user.name`. Four tabs are buttons with `role="tab"`: Profile, Addresses, Wishlist, Orders. `selectTab` writes `?tab=` for every tab except Profile, which clears the query string. An unknown `tab` value falls back to Profile.

**Profile.** `ProfileForm` edits name and mobile through `validateProfile` and `updateProfile`. Email is shown disabled. It is not editable. `PasswordForm` asks for the current password, a new password of at least 8 characters, and a matching confirmation. `changePassword` checks the current password and stores the new one in plain text. Success says “Password updated.” A wrong current password says “The current password does not match.”

**Addresses.** `listAddresses` is copied into component state when the screen mounts, and replaced after each save or delete, because those functions return the new list directly. `AddressList` can edit and delete. The form is “New address” or “Edit address”. `validateAddress` runs first. `saveAddress(draft, editingId)` updates when an id is passed and appends when it is not. The first address for a user is stored with `isDefault: true`. Later ones are not. Delete calls `deleteAddress`. Cancel edit clears the draft back to `emptyAddress` (state defaults to Karnataka).

**Wishlist.** `useLive(readWishlist)` is the product list. With items, `ProductGrid` renders them and a row of “Remove {name}” buttons calls `removeWishlist`. Empty text says to save an arrangement from its page. The demo customer’s seed wishlist is Peace Lily (`fl_07`) and Wedding Aisle Posy (`fl_13`), visible after signing in as that customer.

**Orders.** `listOrders()` is the signed-in user’s orders, newest `createdAt` first. `OrderTable` links each id to `/account/orders/{orderId}`. The demo account has `BS-10427` (placed, cash on delivery) and `BS-10421` (shipped, UPI).

### About — `AboutPage.jsx` — `/about`

**The idea.** An about page is editorial. It explains the shop in sentences and answers repeated questions without making the person hunt through checkout.

**What this page does.** The heading is fixed: “Church Street, a cold room, and a rule about what we send out.” The paragraphs are `shop.about`. Beside them, “Visit” prints `shop.addressLines`, `shop.hours`, `shop.phoneDisplay`, and `shop.email`. “Questions” is a Bootstrap `Accordion` of `shop.faq`. One item is open at a time (`alwaysOpen={false}`). The five questions cover delivery outside Bengaluru, free delivery, paying on delivery, function bookings, and cancellation.

### Contact — `ContactPage.jsx` — `/contact`

**The idea.** A contact page has two jobs: reach the shop, and recover an order without an account.

**What this page does.** The left column repeats the address, hours, phone, and email, then “Write to the bench”. `validateMessage` requires a name, an email, a message of at least 10 characters, and a mobile only when the mobile field is filled in. `saveMessage` appends the form plus a timestamp to `messages` and returns “Message kept on this browser. The shop will not receive it until a server is connected.”

The right column is “Find an order”. The hint says demo orders use `9845012345`. The placeholder on the id field is `BS-10421`. `validateTrack` and `findGuestOrder` match the contact page to the order page: success navigates to `/orders/{id}?phone=`. A miss shows “No order matches that id and mobile number.”

### Not found — `NotFoundPage.jsx` — any other path

**The idea.** An unknown URL should say the link failed and offer a way back, instead of a blank screen.

**What this page does.** The kicker is `404`. The heading is “That page is not in the shop.” The button goes to `/shop`. `path="*"` in `App.jsx` is what selects this page. The header and footer still render, because the catch-all is inside `Layout`.

---

## 6. The frame around every page

`Layout` is the shell. The concept is a template: shared regions stay put, and the outlet is the part that changes.

The outer div is a column at least as tall as the screen (`min-h-screen`). The order inside it is:

1. A skip link, “Skip to content”, pointing at `#main`. It sits off-screen until it receives keyboard focus (`.skip-link`). That lets someone jump past the header.
2. `Header`.
3. `<main id="main">`, which renders the `Outlet`. The outlet is the current page.
4. `Footer`.
5. `MiniCart`, which is a drawer. It is mounted even when it is closed.
6. `Notices`, the toast stack.

### `Header.jsx`

The concept is global navigation plus the two counts a shopper looks at on every page: saved items and basket items.

A forest-green bar prints `shop.announcement`: “Free standard delivery across India on flower orders of ₹499 or more”.

The row under it has the wordmark linking to `/`, a desktop `SearchSuggest` (`id="shop-search"`, hidden below the `md` breakpoint), and three actions:

- Wishlist. Signed out, the heart links to `/login`. Signed in, it links to `/account?tab=wishlist`. A count badge appears when the wishlist length is greater than 0.
- Account. Signed out, “Sign in” links to `/login`. Signed in, a Bootstrap dropdown shows the first name and links to Account, Orders (`/account?tab=orders`), Wishlist, and Sign out. Sign out calls `logout()` and navigates to `/`.
- Basket. A button calls `openDrawer()`. The accessible name includes the count. The badge is the sum of line quantities.

Below the `md` breakpoint a second `SearchSuggest` (`id="shop-search-mobile"`) is shown, and the desktop one is hidden. Two instances keep the markup simple at each width.

The nav links are Shop (`/shop`), Bouquets (`/shop?category=bouquets`), Occasions, Decorations, About, and Visit (`/contact`).

`useLive` is called three times, for `currentUser`, `readCart`, and `readWishlist`. Any save that fires `bloom-shop` refreshes all three.

### `SearchSuggest.jsx`

The concept is typeahead: after a short query, show likely records, and let Enter run the full search.

`suggestProducts` returns nothing until the trimmed text is at least 2 characters, then up to 6 products whose name, blurb, or category name contains the text. Flowers and decoration packages are both eligible. Each row links to `product.href` and closes the list.

Submit navigates to `/shop?q=` the trimmed text, when the text is non-empty. A pointer down outside the form closes the list. The input’s `aria-expanded` and `aria-controls` point at the listbox.

### `Footer.jsx`

The concept is a second map of the shop, for people who reached the bottom, plus the facts that do not fit the header.

Four columns: the name, tagline, and address; flower categories from `productCounts()` plus “Function decoration”; help links (contact, orders, basket, questions); hours, phone, and email. The bottom line says “Static shop. No payment is collected.”

### `MiniCart.jsx`

The concept is a drawer: a short version of the basket that does not navigate away from the product.

It is a Bootstrap `Offcanvas` on the end edge (the right side in this writing direction), shown when `isDrawerOpen()` is true. `useLive` subscribes to that flag and to `readCart`.

Each line shows the arrangement (linked, and the link closes the drawer), the name, and the line total. Flowers get minus and plus, disabled at quantity 1 and at `stock`. Decorations do not. Remove calls `removeCartItem`. An error string from those calls prints at the top.

When there are lines, the drawer prints the subtotal (`subtotalPaise`, before the coupon) and two links, View basket (`/cart`) and Checkout (`/checkout`). Both close the drawer.

### `Notices` inside `Layout.jsx`

The concept is a toast: a short confirmation that removes itself.

`useLive(readToasts)` is the list. Each toast is a Bootstrap `Toast` with `autohide` and `delay={3200}`. Closing it calls `dismissToast(id)`. `tone === 'error'` adds the class `is-error`, which the theme paints spine red. The calls in the product and decoration pages use the default tone, `success`, which the theme paints forest green. The stack is `position: fixed` at the bottom right and `aria-live="polite"`.

---

## 7. Components

**The idea.** A page decides what the visit is for. A component decides how one repeated piece looks and behaves. The page passes data in through props and hears back through functions such as `onChange` and `onSubmit`.

### Account

**`statusLabel` and `OrderTable` (`OrderTable.jsx`).** Status codes are stored in lowercase. `statusLabel` maps them to Placed, Packed, Shipped, Out for delivery, Delivered, and Cancelled. An unknown code is returned as-is. `OrderTable` prints “No orders yet.” when the list is empty. Otherwise it is a table: order id (link to `/account/orders/{id}`), date, status, total. The table can scroll sideways on a narrow screen (`min-w-[36rem]`).

**`StatusTimeline`.** Described with the order page. It imports `statusLabel` so the words stay in one map. The happy-path steps are `placed`, `packed`, `shipped`, `out_for_delivery`, `delivered`. The demo shipped order has timestamps for the first three. Out for delivery and Delivered say “Waiting”.

**`ProfileForm`.** Props are `user` and `onSave`. Local state holds the editable name and phone, field errors, a message, and a busy flag. Email is displayed from `user.email` and the input is disabled.

**`PasswordForm`.** Props are `onSave`. Three password fields. The confirmation is checked only in the validator. `onSave` is called with `currentPassword` and `newPassword`.

### Cart

**`CartLine`.** Props are `item`, `busy`, `onQuantity`, and `onRemove`. It links the picture and the name to `item.href`. The subtitle is “Function decoration” or the category name. An event date is formatted with `formatDate`, and the venue is appended when present. The unit price and the line total are both shown. When a flower’s quantity is above stock, it says to lower the quantity. When stock is 0, it says “Out of stock.” Quantity buttons exist only for flowers. `busy` disables the buttons while the page is applying a change.

**`CartSummary`.** Props are `totals`, an optional `note`, and `children`. It returns nothing when `totals` is missing. Rows are Subtotal, Discount (with the coupon code as the hint), Shipping (hint is `note` or `totals.shippingNote`), and GST (hint is `gstLabel`). The total sits under a darker rule. `children` render under the total, which is how the basket page inserts the Checkout link and how the checkout page inserts nothing.

**`CouponForm`.** Props are `coupon`, `onApply`, and `onRemove`. With a coupon applied, it shows the code and the percent and a Remove button. Without one, it is an input, an Apply button disabled when the field is blank or busy, the hint “Try BLOOM10 for 10% off the goods.”, and any thrown message.

### Catalog

**`Arrangement`.** The picture is an SVG, 240 by 300, drawn from `product.art`. There is no photograph. `bg` fills the rectangle. `accent` draws the motif. `motif` picks the drawing:

| Motif | Drawing |
| --- | --- |
| `petals` | Five circles, the default when the motif is anything else |
| `stem` | A stem and two leaves |
| `wreath` | A circle |
| `spray` | Four filled circles |
| `arch` | A doorway arch |

`useLightText` reads the background hex and picks paper-colored text when the background is dark (weighted RGB under 150) and ink-colored text when it is light. The SVG prints “Function” or the category name, then the product name cut to 22 characters. `role="img"` and `aria-label={product.name}` name the picture for assistive tech. A missing `art` object falls back to forest green, a pink accent, and petals.

**`Filters`.** Props are `query`, `categories`, and `onChange`. The form’s submit is cancelled. Controls:

- Search, writes `q`.
- Category, the list passed in (flower categories on the shop page) plus “All categories”.
- Occasion, the six occasions plus “Any occasion”.
- Price, four bands. “Under ₹1,000” sets `maxPrice` to `999`. “₹1,000 – ₹1,999” sets both ends. “₹2,000 and above” sets `minPrice` to `2000`. “Any price” clears both. `priceId` reconstructs which band is selected from the query.
- Rating, “4 stars and up” or “4.5 stars and up”.
- Sort: Featured, Newest, Price low to high, Price high to low, Rating, Name.

**`ProductCard`.** One product in a grid. The picture links to `product.href`. A sale badge appears when `compareAtPaise` is greater than `pricePaise`. Flowers with stock 0 get “Out of stock”. Decorations get “From”, because the price is a starting price. Under the picture: category, name, blurb, rating, price. A flower with stock from 1 to 5 adds “Only {stock} left”.

**`ProductGrid`.** A list of `ProductCard`. Two columns on a phone, three from the `md` breakpoint, four from `xl`.

**`Rating`.** Props are `value` (default 0) and optional `count`. Five Bootstrap icon stars: full when `value` is at least that star, half when it is within 0.5 below, otherwise empty. The paragraph’s accessible name is “{value} out of 5 stars”. The count, when passed, prints in parentheses. The catalog stores ratings such as 4.8, so the fifth star renders as a half or empty star depending on the fraction.

**`ReviewList`.** Prints “No written notes yet. Be the first.” when the array is empty. Otherwise author, date, stars, and body.

**`ReviewForm`.** Local rating select from 5 down to 1, default 5, and a textarea. `validateReview` requires an integer 1–5 and a body of at least 10 characters. `onSubmit` is the page’s `publish`, which calls `addReview`. Success clears the textarea and says “Note saved on this browser.”

### Checkout pieces

**`emptyAddress` and `AddressForm`.** The blank address is name, phone, two lines, city, state `Karnataka`, and an empty PIN. `AddressForm` renders those fields. State is a `<select>` of `indianStates`. Hints and errors come from `Field`. Autocomplete attributes use the standard address tokens (`address-line1`, `postal-code`, and so on).

**`AddressList`.** “No saved addresses yet.” when empty. Each row shows the name, a “Default” mark when `isDefault` is true, the lines, city, state, PIN, and `formatPhone`. `onSelect` adds a radio, used at checkout. `onEdit` and `onDelete` add buttons, used on the account page. Checkout does not pass edit or delete.

**`ShippingOptions`.** Props are `methods`, `value`, `onChange`, `loading`, and `error`. `loading` true would say “Checking this PIN code…”. Checkout always passes `loading={false}`, because the quote is computed in the page. An error renders `Alert`. No methods and no error says “Enter a PIN code to see delivery options.” Otherwise each method is a radio with label, ETA, and “Free” or the formatted price.

**`PaymentOptions`.** Props are `value`, `onChange`, and `error`. Three radios. Choosing UPI reveals an UPI id field. Choosing card reveals number, expiry, and CVV. The hint on those fields says they are not sent. Their state is private to this component. Cash on delivery reveals no extra fields. The default value from the checkout page is `cod`.

### Shared

**`Field`.** A label wrapping `children`, then a hint when there is no error, then `field-error` text when there is. The hint hides while an error is showing so the two do not compete.

**`Price`.** Prints `formatINR(pricePaise)`. When `compareAtPaise` is greater, that older price follows with a line through it.

**`EmptyState`.** A dashed box with a heading, optional body, and optional action node. Used for an empty catalog filter, an empty basket, and an empty checkout.

**`Alert`.** A paragraph with `role="alert"`. The default tone is `error` (spine border and text). Any other tone uses forest on moss. `ShippingOptions` is the one caller.

**`RequireAuth`.** Reads `currentUser` through `useLive`. A missing user renders `<Navigate to="/login" replace />` with `state.from` set to the current path and query. `replace` means the guarded URL does not stay in the back stack. A present user renders `children`.

---

## 8. Domain code

**The idea.** Pages should ask for a result. They should not each invent a GST formula or a storage key. The `domain` folder is that shared layer. `data` holds the raw facts. `domain` interprets them.

### `money.js`

`formatINR(paise)` divides by 100. Whole rupees use a formatter with no decimal places. Any other amount uses two decimal places. Both use the `en-IN` locale and the INR currency, so the symbol and the lakh-style grouping come from the platform.

`formatDate(iso)` returns an empty string for a missing value. Otherwise it formats with day, short month, and year in `en-IN`, for example a date in October 2026.

### `pricing.js`

Constants, in paise:

| Name | Paise | Rupees |
| --- | --- | --- |
| `FREE_SHIPPING_AT` | 49900 | ₹499 |
| `STANDARD_SHIPPING` | 4900 | ₹49 |
| `EXPRESS_SHIPPING` | 9900 | ₹99 |
| `REMOTE_SHIPPING` | 14900 | ₹149 |

**`findCoupon(code)`** trims and uppercases the code and finds it in `coupons` from `demo.js`. The only coupon is `{ code: 'BLOOM10', percent: 10 }`. Anything else returns `null`.

**`priceLines(items, coupon)`** sums `pricePaise * quantity` into `subtotalPaise`. The discount is `Math.round(subtotal * percent / 100)` when a coupon is present, otherwise 0. `goodsPaise` is subtotal minus discount.

**`gstFor(items, discountPaise)`** splits lines into flower and decoration by `lineTotalPaise`. The discount is split in that same proportion. The flower share of the discount is rounded, and the decoration share is the remainder, so the two shares add up to the discount. Flower GST is 5 percent of the flower goods after that share. Decoration GST is 18 percent. Each is rounded to the nearest paise. `gstLabel` is “5% on flowers”, “18% on decoration”, or both joined with “ · ”. An empty basket returns GST 0 and the label “GST”.

These percents are demo rates written on the quote. They are not a tax filing.

**`hasFlowers(items)`** is true when any line has `kind === 'flower'`.

**`resolveMethods(pincode, goodsPaise, items)`** picks the delivery choices:

- No flowers: one method, `event`, “Event booking”, “We confirm by phone”, ₹0. The PIN code is not consulted. A decoration-only basket can use `999999`.
- Flowers, and the PIN is not 6 digits starting from 1–9: error “Enter a 6-digit PIN code.”
- Flowers, PIN exactly `999999`: error “We do not deliver flowers to this PIN code yet.”
- Flowers, PIN starting with `79`, `18`, or `19`: one method, `remote`, “Remote delivery”, “7–12 days”, ₹149.
- Any other valid flower PIN: `standard` (“Standard delivery”, “2–4 days”, ₹0 when goods after coupon are at least ₹499, otherwise ₹49) and `express` (“Express delivery”, “1–2 days”, ₹99). Express is never free.

**`estimateShipping(items, goodsPaise)`** is the basket-page guess, before a PIN exists. No flowers: shipping ₹0 and the note “Event booking. No courier charge.” Flowers at or above ₹499 after the coupon: ₹0 and a note that checkout will confirm from the PIN. Otherwise ₹49 and a note that the figure is the estimated standard rate.

**`quoteOrder(cart, { pincode, shippingMethodId })`** calls `resolveMethods`. On an error it returns `{ error, quote: null, methods: [] }`. Otherwise it picks the method whose id matches, or the first method, and returns the methods plus a quote. The quote is the cart fields with `shippingPaise`, `shippingMethod`, `shippingNote`, and `totalPaise` replaced. The total is goods plus shipping plus GST.

A basket of flowers and a decoration together is priced as a flower basket: one shipping method for the whole order, 5 percent on the flower portion, 18 percent on the decoration portion.

### `catalog.js`

The running filters live in `flower-shop-backend/domain/catalog.js`. The frontend file is only a pointer. The rules below are the ones the API still uses.

**`presentProduct`** copies a raw product and adds `categoryName`, `occasionNames`, and `href`. Decoration hrefs are `/decorations/{slug}`. Flower hrefs are `/shop/{slug}`.

**`getProduct(slug)`** and **`getProductById(productId)`** return the presented product or `null`.

**`productCounts`** maps the four flower categories and counts flowers in each. **`occasionCounts`** does the same for the six occasions. A flower can sit in several occasions, so the occasion counts can add up to more than 16.

**`matchesQuery`** keeps a product when:

- `q` is empty, or the lowercased name, blurb, description, category name, and includes contain it
- `category` is empty or equal
- `occasion` is empty or included
- price is within min and max, after multiplying the query rupees by 100
- `rating` is empty or the product rating is greater than or equal to it

**`sortProducts`** copies the list, then sorts by `addedOn` descending (`newest`), price ascending, price descending, rating descending, or name with `localeCompare`. The default, used for `featured` and any other value, sorts featured products first and then by rating descending.

**`listProducts(query)`** defaults `kind` to `flower` and `pageSize` to 8. It filters by kind, presents, matches, sorts, and slices. The return value is `{ data, page, pageSize, total }`. `page` is at least 1. A page past the end yields an empty `data` array and the real `total`.

**`suggestProducts(term)`** needs 2 characters. It searches name, blurb, and category name across both kinds and returns at most 6.

**`relatedProducts(product, limit = 4)`** keeps the same kind, skips the product itself, and keeps items that share the category or any occasion. The order is the order in `products.js`. It does not re-sort by rating.

**`featuredProducts(kind)`** and **`bestsellerProducts()`** filter the flags. Bestsellers are flowers only. Home then slices bestsellers to 4 and featured decorations to 3.

### `query.js`

Covered in the routes section. The two functions are `catalogQueryFromParams` and `toCatalogParams`. They are the only place that knows the query key names.

### `states.js`

`indianStates` is 28 states and 8 union territories, in the order the address dropdown shows them. The default selected value from `emptyAddress` is Karnataka, which is in the list.

### `validators.js`

Small checks used everywhere:

| Function | Rule |
| --- | --- |
| `clean` | Trim. `null` and `undefined` become an empty string |
| `normalizePhone` | Keep digits. A 12-digit number starting with `91` drops `91`. An 11-digit number starting with `0` drops `0` |
| `formatPhone` | A 10-digit result prints as `+91` plus a space, five digits, a space, five digits. Anything else is returned unchanged |
| `isEmail` | Contains text, `@`, text, `.`, text. This is a simple check |
| `isIndianMobile` | Normalized form matches `[6-9]` and nine more digits |
| `isPincode` | Six digits, and the first is not `0` |

Form validators all return `{ ok, errors }` where `errors` is a map of field name to sentence:

| Function | Used by | What it checks |
| --- | --- | --- |
| `validateAddress` | Account, and checkout’s new address | Recipient name, mobile, line 1, city, state, PIN. Line 2 is optional |
| `validateContactDetails` | Checkout contact, register, enquiry | Name, email, mobile |
| `validateCheckout` | Checkout submit | Contact, plus either a saved `addressId` or a valid new address, plus `shippingMethodId`, plus payment `upi`, `card`, or `cod` |
| `validateLogin` | Sign in | Email shape, password non-empty |
| `validateRegister` | Register | Contact details, password length at least 8 |
| `validateProfile` | Account profile | Name, mobile. The field key for the name is `name` |
| `validatePasswordChange` | Account password | Current password present, new password length at least 8, confirmation equal to the new password |
| `validateReview` | Review form | Integer rating 1–5, body length at least 10 |
| `validateMessage` | Contact message | Name, email, message length at least 10. Phone is checked only when it is non-empty |
| `validateNewsletter` | Home | Email shape. The argument is the string, not an object |
| `validateEventBooking` | Decoration booking | Venue present. Date present and at least `leadDays` ahead of today at local midnight |
| `validateEnquiry` | Decoration enquiry | Contact details, a preferred date, message length at least 10 |
| `validateTrack` | Contact lookup and the order page lookup | Order id present, mobile is an Indian mobile |

`validateRegister` spreads `validateContactDetails`, which records the name error under `fullName`. The register field reads `errors.fullName` or `errors.name`.

### `services/` and the guest basket

**The idea.** The screen asks the server, the same way the bookstore frontend asks its API. One module builds the HTTP call. The page reads the status.

`src/services/baseURL.js` is `http://localhost:3000`.

`src/services/axiosConfig.js` calls axios with a method, URL, body, and headers. A success returns the axios response. A failure returns the error object instead of throwing. `apiOk` is true when `status` is 200–299. `apiMessage` reads the server's `message`.

`src/services/allapi.js` names every route. When `localStorage` holds `token`, the call sends `Authorization: Bearer` plus that token.

`src/services/session.js` is what pages call for sign-in, the basket, the wishlist, addresses, and orders. It remembers the latest user, basket, and wishlist in module variables and fires `bloom-shop` after a change. The header re-reads those variables with `useLive`.

Sign-in stores the token and nothing else. The server hashes the password with bcrypt. Register creates the account and does not store a token. The next screen is sign-in.

A signed-in basket is one Mongo document for that email. A guest basket is the key `bloom.guest.cart`: `{ items, couponCode }`. Each item keeps `productId`, `quantity`, `eventDate`, `venue`, and `note`. Sign-in posts those lines to `/addToCart`, then removes the guest key. Card numbers and UPI ids are not sent.

`POST /placeOrder` prices the basket again on the server. Flower stock goes down for that order. The two seed orders do not reduce stock. The order id is `BS-` plus `10430` plus the number of orders already stored. With the two seed orders, the next id is `BS-10432`.

`src/domain/guestCart.js` reads and writes the guest key. `src/domain/storage.js` and `src/domain/catalog.js` no longer store the shop. `notifyShop` lives in `session.js`. The drawer imports it from there.

## 9. Hooks and short-lived screen state

### `useLive(read)` — `src/hooks/useLive.js`

**The idea.** Two components can show the same saved fact if each one re-reads it when the fact changes.

`useState(() => read())` reads once on mount. An effect subscribes to `bloom-shop` on `window` and calls `read()` again into that state. The effect’s cleanup removes the listener. The dependency is `read`, so the listener always calls the function that was passed on the latest render. Pages pass stable functions from `session.js` and `screen.js` (`currentUser`, `readCart`, `readWishlist`, `isDrawerOpen`, `readToasts`). `currentUser` and `readCart` read the memory filled by the last API call. The header refetches when the path changes.

`useLive` does not know what it is reading. The drawer flag and the basket both use it.

### `useTitle(title)` — `src/hooks/useTitle.js`

**The idea.** The browser tab title should name the screen.

The effect sets `document.title` to `Bloom Street` when `title` is empty, and to `{title} · Bloom Street` otherwise. It runs again when `title` changes. The product page passes the product name, so a slug change updates the tab.

### `src/ui/screen.js`

**The idea.** Some UI is only for this moment. Putting it in `localStorage` would reopen a drawer the person had already closed, after a refresh.

Module variables hold `drawerOpen` (starts `false`) and `toasts` (starts `[]`). `openDrawer`, `closeDrawer`, `pushToast(message, tone = 'success')`, and `dismissToast(id)` change those variables and call `notifyShop()` so `useLive` listeners render again. A toast id is `crypto.randomUUID()`. This file imports `notifyShop` from `session.js` and does not write `localStorage` itself.

Because the variables live in the module, they survive client-side navigation and reset when the JavaScript is loaded again.

---

## 10. Words and catalog data

### `src/content/shop.js`

One object, `shop`.

| Field | What it feeds |
| --- | --- |
| `name` | “Bloom Street”, in the header and footer |
| `tagline` | Footer |
| `announcement` | The green bar |
| `addressLines` | `['18 Church Street', 'Bengaluru 560001', 'Karnataka']`, on About, Contact, and the footer |
| `phoneDisplay` | `+91 80 4567 2210` |
| `email` | `hello@bloomstreet.test` |
| `hours` | Monday–Saturday 9:00–20:00, Sunday 10:00–18:00 |
| `hero` | Home kicker, title, lede, and `featuredSlug` `monsoon-rose-bouquet` |
| `quotes` | Three carousel quotes, from Meera in Indiranagar, a wedding on Lavelle Road, and Arjun in Jayanagar |
| `about` | Three paragraphs on the about page |
| `faq` | Five accordion items on the about page |

Changing a sentence here changes the page. No component copies these strings.

### `src/data/categories.js`

**Flower categories** (`categories`): Bouquets `bouquets`, Bunches `bunches`, Plants `plants`, Hampers `hampers`. Each has a `categoryId`, slug, name, and blurb.

**Occasions** (`occasions`): Birthday, Anniversary, Wedding, Sympathy, Congratulations, Just because. Slugs are `birthday`, `anniversary`, `wedding`, `sympathy`, `congratulations`, `just-because`.

**Decoration categories** (`decorationCategories`): Wedding, Engagement, Birthday function (`birthday`), Housewarming, Corporate. The birthday slug is the same word as the flower occasion. They do not collide, because decoration filters pass `kind: 'decoration'` and the shop filters flowers.

`categoryName(slug)` looks in flower categories first, then decoration categories, then returns the slug. `occasionName(slug)` looks up the occasion or returns the slug.

### `src/data/products.js`

`products` is a single array of 22 objects. Flowers use ids `fl_01` through `fl_16`. Packages use `dc_01` through `dc_06`.

Fields on every product:

| Field | Meaning |
| --- | --- |
| `productId` | Stable id used by the basket, wishlist, reviews, and orders |
| `slug` | URL piece |
| `name`, `blurb`, `description` | Card title, card sentence, detail paragraph |
| `kind` | `flower` or `decoration` |
| `category` | A slug from the category lists |
| `occasions` | Occasion slugs. A product can have several |
| `pricePaise` | Current price |
| `compareAtPaise` | Previous price, or `null`. The card shows a sale when this is greater than `pricePaise` |
| `includes` | Bullet list on the detail page |
| `stock` | Flowers: how many can be added. The Succulent Trio is `0`. Decorations also have a stock number. The basket treats a decoration quantity limit as 1, so that stock number does not cap the booking |
| `addedOn` | `YYYY-MM-DD`, used by the Newest sort |
| `rating` | Number shown on the card, such as `4.8` |
| `reviewCount` | Number shown next to the stars. It is copy in the catalog. It is not the length of `reviews.js` |
| `featured`, `bestseller` | Booleans for the home sections and the default sort |
| `art` | `{ bg, accent, motif }` for the SVG |
| `leadDays` | Decoration packages only. Days of notice required to book |

`placeOrder` checks flower stock and does not reduce it. Stock stays at the number in this file for the life of the page.

#### Flowers

| Id | Slug | Name | Category | Rupees | Stock | Occasions | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `fl_01` | `monsoon-rose-bouquet` | Monsoon Rose Bouquet | Bouquets | 1299 | 14 | Anniversary, Just because | Featured, bestseller. Motif `petals` |
| `fl_02` | `white-lily-hand-tie` | White Lily Hand-tie | Bouquets | 1499 | 8 | Sympathy, Congratulations | Featured. Motif `stem` |
| `fl_03` | `birthday-garden-bunch` | Birthday Garden Bunch | Bouquets | 899, was 1099 | 20 | Birthday | Bestseller, on sale. Motif `spray` |
| `fl_04` | `marigold-toran-bunch` | Marigold Toran Bunch | Bunches | 349 | 30 | Just because, Wedding | Bestseller. Motif `wreath` |
| `fl_05` | `tuberose-night-bunch` | Tuberose Night Bunch | Bunches | 499 | 3 | Congratulations, Anniversary | Motif `stem`. The card says only 3 left |
| `fl_06` | `mixed-stem-bucket` | Mixed Stem Bucket | Bunches | 599 | 16 | Just because, Birthday | Motif `spray` |
| `fl_07` | `peace-lily` | Peace Lily | Plants | 799 | 11 | Sympathy, Congratulations | Featured. On the demo wishlist. Motif `stem` |
| `fl_08` | `jasmine-pot` | Jasmine Pot | Plants | 699 | 7 | Wedding, Just because | Motif `petals` |
| `fl_09` | `succulent-trio` | Succulent Trio | Plants | 649, was 799 | 0 | Birthday, Just because | On sale, out of stock. Motif `wreath` |
| `fl_10` | `rose-chocolate-hamper` | Rose and Chocolate Hamper | Hampers | 1899 | 6 | Anniversary, Birthday | Featured, bestseller. Motif `petals` |
| `fl_11` | `new-baby-hamper` | New Baby Hamper | Hampers | 1599 | 5 | Congratulations | Motif `wreath`. The card says only 5 left |
| `fl_12` | `sorry-softly` | Sorry, Softly | Bouquets | 999 | 9 | Sympathy | Motif `stem` |
| `fl_13` | `wedding-aisle-posy` | Wedding Aisle Posy | Bouquets | 2199 | 4 | Wedding | Featured. On the demo wishlist. Motif `wreath`. The card says only 4 left |
| `fl_14` | `coral-gerbera-wrap` | Coral Gerbera Wrap | Bouquets | 749 | 18 | Birthday, Congratulations | Motif `petals` |
| `fl_15` | `orchid-stem-gift` | Orchid Stem Gift | Plants | 1199, was 1399 | 6 | Congratulations, Anniversary | Bestseller, on sale. Motif `arch` |
| `fl_16` | `festival-marigold-hamper` | Festival Marigold Hamper | Hampers | 1399, was 1699 | 10 | Just because, Wedding | On sale. Motif `wreath` |

#### Decoration packages

| Id | Slug | Name | Category | Starting rupees | Lead | Flags |
| --- | --- | --- | --- | --- | --- | --- |
| `dc_01` | `wedding-mandap` | Wedding Mandap and Aisle | Wedding | 85000 | 21 days | Featured, bestseller. Motif `arch` |
| `dc_02` | `engagement-entrance` | Engagement Entrance | Engagement | 35000 | 14 days | Featured. Motif `arch` |
| `dc_03` | `birthday-stage` | Birthday Stage | Birthday function | 18000 | 7 days | Bestseller. Motif `spray` |
| `dc_04` | `housewarming-pooja` | Housewarming Pooja Flowers | Housewarming | 12000 | 5 days | Motif `wreath` |
| `dc_05` | `corporate-lobby` | Corporate Lobby Installation | Corporate | 45000 | 10 days | Motif `arch` |
| `dc_06` | `reception-arch` | Reception Entrance Arch | Wedding | 28000 | 14 days | Featured. Motif `arch` |

Home’s “For a function” block shows `dc_01`, `dc_02`, and `dc_06` because those are the featured decoration packages in file order.

### `src/data/reviews.js`

Eight seed reviews. They always appear, merged with anything in `localStorage`.

| Id | Product | Author | Stars |
| --- | --- | --- | --- |
| `rv_01` | Monsoon Rose Bouquet | Meera Iyer | 5 |
| `rv_02` | Monsoon Rose Bouquet | Rahul Menon | 4 |
| `rv_03` | Birthday Garden Bunch | Anika Shah | 5 |
| `rv_04` | Rose and Chocolate Hamper | Dev Patel | 5 |
| `rv_05` | Sorry, Softly | Leela Krishnan | 5 |
| `rv_06` | Wedding Mandap and Aisle | The Rao wedding | 5 |
| `rv_07` | Birthday Stage | Sana Qureshi | 4 |
| `rv_08` | Peace Lily | Kiran Das | 4 |

### `src/data/demo.js`

`coupons` is `BLOOM10` at 10 percent.

`demoUser` is Meera Iyer, `usr_demo`, `guest@bloomstreet.test`, phone `9845012345`, password `bloom`.

`demoAddress` is `addr_demo`, 42 Residency Road, Flat 3, Bengaluru, Karnataka, `560025`, and it is the default.

`demoOrders` has two snapshots:

- `BS-10421`, placed 12 October 2026, status `shipped`. Lines are Monsoon Rose Bouquet and Rose and Chocolate Hamper. Goods ₹3,198, shipping ₹0, GST ₹159.90 at 5 percent, total ₹3,357.90, payment `upi`, PIN `560025`. Timeline: placed, packed, shipped.
- `BS-10427`, placed 24 October 2026, status `placed`. One Birthday Garden Bunch. Goods ₹899, shipping ₹49, GST ₹44.95, total ₹992.95, payment `cod`. Timeline: placed only, so the cancel button is available.

Both orders use her user id and mobile, so they show on her account and they also answer a guest lookup with that mobile.

---

## 11. How the shop looks

**The idea.** One place names the colors and the type. Pages use those names. A second, smaller stylesheet exists only because a few widgets come from Bootstrap.

### Tailwind and `src/index.css`

Tailwind is loaded with `@import "tailwindcss"`. The Vite plugin in `vite.config.js` reads class names in the source and generates the CSS. A class such as `mt-6`, `grid`, `lg:grid-cols-2`, or `text-forest` is a Tailwind utility. `lg:` means the rule starts at Tailwind’s large breakpoint. `md:` and `sm:` and `xl:` are the other breakpoints used in the shop.

The `@theme` block defines the names pages are allowed to use as colors and fonts:

| Token | Value | Used for |
| --- | --- | --- |
| `paper` | `#f7f3ec` | Page background |
| `ink` | `#1c1915` | Text |
| `forest` | `#1e4d3a` | Actions, the announcement bar, links that are the brand |
| `moss` | `#e7f0e4` | Quiet panels, a selected address, a finished timeline step |
| `amber` | `#c45c6a` | Sale badge and stars |
| `spine` | `#8c2f2f` | Errors, the quiet button, remove |
| `line` | `#e6dcd0` | Borders |
| `card` | `#fffdf8` | Cards and form panels |

`--font-serif` is Fraunces, then Iowan Old Style, Palatino, and a generic serif. `--font-sans` is Source Sans 3, then Segoe UI, then a generic sans. Headings in the base layer use the serif. The body uses the sans at `1.05rem` with line height `1.55`, on a `paper` background.

`::selection` is a pink wash. `:focus-visible` is a 2 pixel forest outline, so keyboard focus is visible.

Component classes in the same file, shared by many pages:

| Class | Look |
| --- | --- |
| `.shop-wrap` | A column at most 1120px wide, centered, with a small side gutter |
| `.btn-ink` | Forest fill, paper text. Hover turns the fill to ink. Disabled is faded |
| `.btn-line` | Ink outline, transparent fill. Hover fills with ink |
| `.btn-quiet` | No border, spine-colored text. Used for Remove and similar |
| `.field` | Full width, line-colored border, white background, inherited font |
| `.label` | The label text above a field |
| `.field-error` | Spine-colored message under a field |
| `.skip-link` | Off-screen until focused |

`text-ink/70` and similar classes use Tailwind’s opacity modifier on the ink color.

### Bootstrap, on purpose a small slice

Bootstrap is a component library. This project uses it for six widgets: the basket drawer (`Offcanvas`), the account menu (`Dropdown`), toasts, the cancel dialog (`Modal`), the FAQ (`Accordion`), and the quote carousel (`Carousel`).

`src/styles/bootstrap.scss` imports Bootstrap’s functions, variables, maps, and mixins, then root, transitions, close, dropdown, accordion, modal, toasts, offcanvas, and carousel. The file comments say why Reboot, the grid, and Bootstrap’s button skins are left out: Tailwind’s Preflight already resets the page, and the shop buttons are `.btn-ink` and `.btn-line`.

Sass is the tool that compiles that SCSS. It is a dependency so Vite can import the file. `vite.config.js` silences a set of Sass deprecation warnings that come from Bootstrap’s own imports (`import`, `global-builtin`, `color-functions`, `if-function`).

`src/styles/bootstrap-theme.css` sets Bootstrap CSS variables to the shop palette: primary forest, body paper and ink, square-ish radius, line-colored borders, card-colored dropdowns, moss hover, forest accordion active state. Extra rules:

- `.cart-drawer` is at most `26rem` wide, or the viewport when that is smaller
- `.toast-stack` is fixed to the bottom right. A normal toast is forest. `.is-error` is spine
- `.nav-account` removes the default dropdown-button chrome so the header name looks like a text control
- `.shop-carousel` tints the previous/next icons and the dots to match the page

### `public/favicon.svg`

A 32 by 32 forest square with a small flower drawn from circles, close to the petals motif. `index.html` points at `/favicon.svg`. Vite serves files in `public/` at the site root, and copies them into `dist/` on build.

---

## 12. Files outside `src`

### `package.json`

The package name is `flower-shop-frontend`, version `0.1.0`, private, type `module`. The description calls it a static flower shop with no server. `engines.node` asks for Node 20 or newer.

| Script | What it runs |
| --- | --- |
| `npm run dev` | `vite`, the development server with reload |
| `npm run build` | `vite build`, writes `dist/` |
| `npm run preview` | `vite preview`, serves `dist/` locally |
| `npm run lint` | `eslint .` |

Runtime libraries: `@fontsource/fraunces`, `@fontsource/source-sans-3`, `bootstrap`, `bootstrap-icons`, `react`, `react-dom`, `react-aria`, `react-bootstrap`, `react-router-dom`, `sass`.

`react-aria` is installed. No file under `src/` imports it. The widgets that need behavior beyond plain HTML come from `react-bootstrap`.

Build libraries: ESLint and its React plugins, Tailwind and `@tailwindcss/vite`, the React Vite plugin, TypeScript type packages for React (the app itself is JavaScript), and Vite.

### `package-lock.json`

The lockfile pins the exact tree `npm install` reproduces. Change it by changing `package.json` and running npm, rather than by hand.

### `vite.config.js`

Vite is the dev server and the bundler. The config registers two plugins: `@vitejs/plugin-react` (JSX and refresh) and `@tailwindcss/vite`. The `css.preprocessorOptions.scss.silenceDeprecations` list is the Sass warning silence described above. There is no custom `base` path, so the built site expects to be served from the domain root.

`npm run dev` and `npm run preview` answer unknown paths with `index.html`, which is what a single-page app needs for `/shop` to load on a fresh request. A host that only serves real files will show its own 404 for `/shop` unless it is configured to fall back to `index.html`.

### `eslint.config.js`

ESLint checks `.js` and `.jsx` files with the recommended JavaScript rules, `eslint-plugin-react`, `eslint-plugin-react-hooks`, and `eslint-plugin-react-refresh`. The browser global names are allowed. `vite.config.js` is also allowed Node globals. `dist/` and `node_modules/` are ignored. `prop-types` is off, because the components are not using the PropTypes library. A file may export constants next to components without a refresh warning (`allowConstantExport`).

### `README.md`

The short start page: what the shop is, how to run it, the demo customer, the route table, and a pointer to this guide.

### `node_modules/` and `dist/`

`node_modules/` holds installed libraries. `dist/` holds the last production build: one HTML file, the favicon, and hashed CSS and JavaScript. Those hashed names change when the source changes. Edit `src/`, then build again. Do not edit `dist/` by hand.

---

## 13. Three walks through the shop

### A flower, signed in

1. Open `/`. The tab title is Bloom Street. The hero links to Monsoon Rose Bouquet.
2. Open `/shop/monsoon-rose-bouquet`. The tab title gains the product name. Seed notes from Meera Iyer and Rahul Menon are on the page.
3. Sign in as `guest@bloomstreet.test` / `bloom` if you came from Save. Otherwise stay a guest for the basket. The basket does not require an account.
4. Set quantity and choose Add to basket. `addCartItem` writes the line. `bloom-shop` fires. The header badge counts the quantity. The drawer opens. A toast names the bouquet and hides itself after 3.2 seconds.
5. Open `/cart`. Apply `BLOOM10`. The summary shows 10 percent off the goods, then GST on what remains. With only this bouquet, goods after the coupon are above ₹499, so the shipping row estimates standard delivery at ₹0.
6. Open `/checkout`. Enter a contact, or use the signed-in fields. Use PIN `560001`. The methods become Standard (free at this goods total) and Express (₹99). Choose one. Leave payment on cash on delivery, or switch to UPI or card. The extra card fields are not stored.
7. Place the order. The basket is emptied on the server. The next URL is `/orders/BS-10432` when the two seed orders are the only ones stored. The status is Placed. Cancel is available. Refresh the tab. The order is still there, because MongoDB kept it.

PIN `194101` on a flower basket offers only Remote delivery at ₹149. PIN `999999` shows “We do not deliver flowers to this PIN code yet.” and the place-order button stays disabled because there is no quote.

### A function package

1. Open `/decorations` and then Wedding Mandap and Aisle, `/decorations/wedding-mandap`.
2. The date input refuses days before today plus 21. The venue is required. Add to basket stores quantity 1 plus the date, venue, and note.
3. The cart line has no plus or minus. The summary says event booking and no courier charge. GST on this line is 18 percent.
4. At checkout the address section is labeled “Contact address”. After a 6-digit PIN, the only delivery row is Event booking, Free. Placing the order snapshots the event date and venue onto the order item.

“A different design” on the same page writes an enquiry and does not add a basket line.

### A guest who closed the tab

1. Check out while signed out. The success URL includes `?phone=` the mobile from the form.
2. Later, open `/contact`, enter that order id and mobile, and submit Find an order. `findGuestOrder` matches both. The order page opens again.
3. The same form is at the bottom of an order URL that `getOrder` refuses. Signing in as Meera also opens `BS-10421` and `BS-10427` from `/account?tab=orders` without a phone query, because `userId` matches.

---

## 14. What the server keeps

The API follows the bookstore server shape: `index.js`, `db.connect.js`, `routes.js`, controllers, mongoose models, and JWT middleware. It checks the token with `jwt.verify`. The payload is `{ fullName, email, userType }`. `req.userMail` is that email. Admin routes use `jwtAdminMiddleware` and the seeded account `admin@bloomstreet.test` / `bloom-admin`. There is no admin screen.

- Catalogue reads are `GET /getAllProducts`, `GET /getHomeProducts`, and `GET /:slug/getSingleProduct`.
- A signed-in basket is `/getCart`, `/addToCart`, `/updateCartItem`, `/applyCoupon`. A guest basket is priced with `POST /priceCart`.
- `POST /placeOrder` accepts a guest body or, when the token is valid, the Mongo basket. It stores the payment method name only.
- `GET /:orderId/getOrder` and cancel allow the token's email or the checkout phone, so a guest can open the order again.
- Messages, enquiries, and newsletter addresses are saved on the server.
- Passwords are bcrypt hashes. The demo password `bloom` is only for the seeded customer.
- A new review is stored. The rating printed on the card stays the seeded number until a later change.
- UPI and card fields stay in component state.

The connection string belongs in `flower-shop-backend/.env` as `dbConnectString`. It is not committed. The flower records use the database name `bloomstreet` on that cluster.

To reset a browser, remove `token` and `bloom.guest.cart`. To reset the shop data, drop the `bloomstreet` database and run `npm run seed` again.
