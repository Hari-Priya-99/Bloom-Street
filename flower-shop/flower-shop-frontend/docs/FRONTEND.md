# Bloom Street frontend guide

This is the beginner guide to the React app in `flower-shop-frontend`. Each section starts with the idea, then says what this shop does with it. The short walk-through is [SIMPLE.md](SIMPLE.md).

The screens call an Express API in the sibling folder `flower-shop-backend`. MongoDB keeps the catalogue, accounts, baskets, wishlists, orders, reviews, messages, and enquiries. This guide stays on the frontend. It names an API path when a screen calls one. It does not document the server file by file.

Nothing on the site is charged. There is no `React.lazy` route loading, no `Suspense` fallback around the pages, and no error boundary component.

## How to read this

Read sections 1 and 2 once. Then use the contents to jump to a page or a file.

1. [Ideas the app is built on](#1-ideas-the-app-is-built-on)
2. [How a visit starts](#2-how-a-visit-starts)
3. [Where every file lives](#3-where-every-file-lives)
4. [The frame around every page](#4-the-frame-around-every-page)
5. [Every page](#5-every-page)
6. [Components](#6-components)
7. [Services](#7-services)
8. [Domain code](#8-domain-code)
9. [Words and catalogue data](#9-words-and-catalogue-data)
10. [Hooks and short-lived screen state](#10-hooks-and-short-lived-screen-state)
11. [How the shop looks](#11-how-the-shop-looks)
12. [Files outside src](#12-files-outside-src)
13. [Two walks through checkout](#13-two-walks-through-checkout)

---

## 1. Ideas the app is built on

### A component

A component is a function that returns the description of a piece of the screen. `HomePage` is a component. `Price` is a smaller one. React calls the function, reads what it returned, and updates the browser to match.

Components in this project are plain functions. A file usually exports one component. A few files export two related ones, such as the profile form and the password form.

### JSX

JSX is the HTML-like syntax inside those functions. `<Link to="/shop">` is not a string of HTML sent to the server. It is a React element. React turns the tree of elements into the DOM, which is the live document in the browser.

`className` is the JSX name for an HTML `class`. A value in braces, such as `{product.name}`, is JavaScript.

### A route

A route pairs an address with a component. `/shop/monsoon-rose-bouquet` is an address. React Router reads the address and chooses which page function to show. The browser does not load a new HTML file for each page. One HTML file stays open, and React swaps the middle of the page.

`:slug` and `:orderId` are parameters. They are the changing part of the address. The page reads them with `useParams`.

### State

State is data that belongs to one visit of a component and can change. `useState` returns the current value and a function that replaces it. Changing state makes React call the component again, so the screen updates.

Examples here: the email typed into the newsletter box, the quantity on a flower page, and whether the cancel-order dialog is open.

Some data is shared by many components and is not React state. The signed-in user, the priced basket, and the wishlist are kept in memory by `src/services/session.js`. The basket drawer and the toast messages are kept in memory by `src/ui/screen.js`. When those change, the code fires a window event named `bloom-shop`. Components that care call `useLive`, which re-reads the value.

### An effect

An effect is work that should happen because the screen is showing, not because you are calculating what to draw. `useEffect` runs that work after the paint. The common job in this app is “ask the API, then store the answer in state.”

The function you return from an effect is a cleanup. Pages use it to ignore a response that arrives after the visitor has already moved on.

This project avoids calling `setState` synchronously inside an effect. When the address changes, the page resets its loading flag during render, by comparing the new address with the one it last saw. The effect then only writes state from the promise that comes back.

### An API call

An API call is an HTTP request from the browser to the Express program on port 3000. `GET` reads. `POST` creates. `PATCH` changes a part of a record. `DELETE` removes.

Pages do not call `axios` themselves. They call a function in `src/services/session.js` or, for public lists, a function in `src/services/allapi.js`. Those functions return the axios response, or the axios error object. They do not throw on a failed status. The helper `apiOk` treats status 200 through 299 as success.

### A token

A token is a signed string the server gives you at login. This app stores it in `localStorage` under the key `token`. Later requests send it as `Authorization: Bearer <token>`. The server uses it to know who is calling.

`localStorage` survives a refresh and a closed tab. It is not a password store. The password is sent only on register, login, and password change. It is not written into `localStorage`.

If a signed-in request comes back as 401, `session.js` deletes the token and treats the visitor as signed out.

### Money in paise

A paise is one hundredth of a rupee. The shop stores ₹1,299 as the integer `129900`. Integers avoid the small errors that come from binary fractions.

`formatINR` in `src/domain/money.js` divides by 100 and formats with `Intl.NumberFormat` for `en-IN` and `INR`. If the rupee amount is a whole number, the screen omits paise (`₹1,299`). Otherwise it shows two decimals (`₹3,357.90`).

GST and delivery are also paise:

| Rule | Value |
| --- | --- |
| Flower GST | 5%, after the coupon |
| Decoration GST | 18%, after the coupon |
| Coupon `BLOOM10` | 10% off the goods, before GST |
| Free standard delivery | goods after coupon are at least `49900` paise (₹499) |
| Standard, when not free | `4900` paise (₹49) |
| Express | `9900` paise (₹99), never free |
| Remote PIN prefixes `79`, `18`, `19` | `14900` paise (₹149) |
| PIN `999999` | flowers cannot be delivered |
| Decoration only | method `event`, price `0` |

Checkout does not add these up in the browser. It posts the basket to `POST /quoteOrder` and shows what the server returns. `src/domain/pricing.js` is the same formula, kept so you can read the numbers. The checkout page does not call it.

---

## 2. How a visit starts

### The idea

A browser opens one HTML document. A script finds a node in that document and asks React to draw the app there. The app then looks at the address and picks a page.

### `index.html`

The document language is English. The icon is `/favicon.svg`. The viewport tag lets a phone size the page to the screen. The description is the sentence a search result can show. The title starts as `Bloom Street`. Each page replaces it through `useTitle`.

The body contains one empty element, `<div id="root">`. The module script `/src/main.jsx` fills it. There is no second HTML file per page.

### `src/main.jsx`

This file runs once when the script loads.

It imports the font files the design uses: Fraunces at weights 500, 600, 700, and italic 600, and Source Sans 3 at 400, 600, and 700. It imports the Bootstrap Icons stylesheet. It imports three style files, in this order: `src/index.css`, `src/styles/bootstrap.scss`, and `src/styles/bootstrap-theme.css`.

`createRoot` attaches React to `#root`. `StrictMode` wraps `App`. In development, StrictMode runs some setup twice so unsafe side effects are easier to notice. A page may therefore request the same list twice while you are developing. That is the development check, not two shops.

### `src/App.jsx`

`App` is the route table. It wraps everything in `BrowserRouter`, which reads the address bar.

One parent route renders `Layout` and has no path of its own. Every page below is a child, so every page gets the header, the footer, the basket drawer, and the toasts. The page itself is drawn where `Layout` puts `<Outlet />`.

The page components are ordinary imports at the top of the file. They are not loaded later.

| Address | Component | What you see |
| --- | --- | --- |
| `/` | `HomePage` | Home |
| `/shop` | `ShopPage` | Flower catalogue. Filters are in the query string |
| `/shop/:slug` | `ProductPage` | One bouquet, plant, or hamper |
| `/occasions` | `OccasionsPage` | Occasion list |
| `/decorations` | `DecorationsPage` | Function packages |
| `/decorations/:slug` | `DecorationDetailPage` | One package, a date, and an enquiry |
| `/cart` | `CartPage` | Basket and coupon |
| `/checkout` | `CheckoutPage` | Address, PIN-code delivery, payment choice |
| `/orders/:orderId` | `OrderDetailPage` | Confirmation, status, guest lookup |
| `/login` | `LoginPage` | Sign in |
| `/register` | `RegisterPage` | Create an account. This does not sign you in |
| `/account` | `AccountPage` | Profile, addresses, wishlist, orders |
| `/account/orders/:orderId` | `OrderDetailPage` | The same order screen, opened from the account |
| `/about` | `AboutPage` | Story and questions |
| `/contact` | `ContactPage` | Message form and guest order lookup |
| any other path | `NotFoundPage` | Not found |

That is 15 page components and 16 addresses. `OrderDetailPage` is used twice so a guest confirmation and an account order share one screen.

---

## 3. Where every file lives

```
index.html                 The single document
public/favicon.svg         Tab icon
vite.config.js             Dev server and build
eslint.config.js           Lint rules
package.json               Dependencies and scripts

src/main.jsx               Fonts, styles, and the React root
src/App.jsx                Route table
src/index.css              Tailwind theme and shop classes

src/pages/                 One screen per route
src/components/layout/     Header, footer, search, drawer, page frame
src/components/catalog/    Flower art, cards, filters, notes
src/components/cart/       One basket line, the totals, the coupon box
src/components/checkout/   Address, delivery choices, payment choices
src/components/account/    Profile, order table, status timeline
src/components/common/     Small pieces used on many screens

src/services/baseURL.js    API origin
src/services/axiosConfig.js  One axios call
src/services/apiResult.js  Success check and error text
src/services/allapi.js     One function per API path
src/services/session.js    What the pages call

src/domain/money.js        Rupees and dates
src/domain/pricing.js      GST and delivery formula
src/domain/validators.js   Form checks
src/domain/query.js        Shop query string
src/domain/states.js       State and union-territory names
src/domain/guestCart.js    Guest basket in localStorage
src/domain/storage.js      A pointer. It does not store the shop
src/domain/catalog.js      A pointer. Lists come from the API

src/data/                  Catalogue copy used by the seed, plus names for filters
src/content/shop.js        Name, story, hours, questions
src/hooks/                 useLive and useTitle
src/ui/screen.js           Drawer and toasts, in memory only
src/styles/                The Bootstrap slice and its theme
```

`src/data/products.js` is not what the running pages read. The API is. The data files are the authoring copy. The backend seed has its own copy under `flower-shop-backend/data`. Editing one does not change the other, and the seed refuses to insert a second catalogue if products already exist.

---

## 4. The frame around every page

### The idea

A shop site repeats the same chrome on every screen: a way to skip to the content, a header, the page, a footer, a basket that can slide in, and a small confirmation that fades. The route table puts that chrome in one parent, so a page file only describes its own screen.

### `src/components/layout/Layout.jsx`

`Layout` is a column that is at least as tall as the screen. Inside it:

- A “Skip to content” link points at `#main`. It is the first thing a keyboard user reaches.
- `Header`.
- `<main id="main">` with `<Outlet />`. The matched page appears here.
- `Footer`.
- `MiniCart`, the slide-in basket.
- `Notices`, which reads the toast list through `useLive(readToasts)`.

Each toast is a react-bootstrap `Toast`. It hides itself after 3200 milliseconds. An error toast gets the class `is-error`. Closing one calls `dismissToast`.

### `src/components/layout/Header.jsx`

The header is sticky. A forest-green bar shows the announcement from `content/shop.js`: free standard delivery on flower orders of ₹499 or more.

Under that is the wordmark `Bloom Street`, which links home, a search box, a heart, an account control, and a bag. On a narrow screen the search box moves below the wordmark. The desktop search id is `shop-search`. The mobile id is `shop-search-mobile`.

The bag button calls `openDrawer`. Its badge is the sum of line quantities. The heart links to `/account?tab=wishlist` when someone is signed in. When they are not, it links to `/login` and passes `state.from` so a successful sign-in returns to the wishlist tab. The badge on the heart is the wishlist length, and it only shows for a signed-in visitor.

The account control is a react-bootstrap dropdown of the first name. The menu links to Account, Orders, and Wishlist, and a last item signs out. `logout()` clears the token and reloads the basket as a guest basket. The header then navigates to `/`. Signed-out visitors see a Sign in link instead of the dropdown.

The nav row links to Shop, Bouquets (`/shop?category=bouquets`), Occasions, Decorations, About, and Visit (`/contact`).

On every pathname change the header calls `refreshUser`, `refreshCart`, and `refreshWishlist`. That is why a refresh, or a move from one page to another, shows the current account and basket.

### `src/components/layout/SearchSuggest.jsx`

Search is a form. Fewer than two characters shows no suggestions. At two or more, the component waits 200 milliseconds, then calls `getAllProducts` with that text and `pageSize: 6`. The wait is so a fast typist does not send a request per key.

Matching products appear in a list. Each row links to `product.href`, which the API sets, so a flower and a decoration go to the right page. Submitting the form closes the list and opens `/shop?q=...`. A pointer press outside the box closes the list. The component does not search `src/data` itself.

### `src/components/layout/Footer.jsx`

The footer starts with the four category names from `src/data/categories.js`, so the column is not empty before the network answers. It then calls `getHomeProducts` and replaces those names with `categories` from the API, which include a product count the local file does not have. The local file is only the first paint.

The other columns are the shop blurb and address, help links (contact, orders, basket, questions), and the hours, phone, and email from `content/shop.js`. The last line is “Demo shop. No payment is collected.”

### `src/components/layout/MiniCart.jsx`

The idea of a drawer is a panel that slides over the page without changing the address. This one is a react-bootstrap offcanvas on the end side, open when `isDrawerOpen()` is true.

It lists each basket line with its drawing, name, and line total. Flower lines have minus and plus. The plus button stops at `stock`. Decoration lines have no quantity buttons, because a package quantity is always 1. Remove calls `removeCartItem`. The footer of the drawer shows the goods subtotal and links to `/cart` and `/checkout`. Those links call `closeDrawer`.

The drawer reads `readCart()`. It does not keep a second copy of the lines.

---

## 5. Every page

Pages live in `src/pages`. Each one calls `useTitle`. The document title becomes `That title · Bloom Street`, or just `Bloom Street` when the home page passes an empty string.

### Home — `HomePage.jsx` — `/`

A home page is a map of the shop, not the whole catalogue. It should answer “what do you sell?” and offer the next click.

On mount the page calls `GET /getHomeProducts`. The answer is `{ categories, occasions, featured, bestsellers, decorations }`. Until that arrives, those lists are empty, so the grids are blank rather than filled from `src/data`.

The hero text comes from `shop.hero` in `content/shop.js`. The picture is whichever featured product has the slug `monsoon-rose-bouquet`. Its link is `hero.href`.

Then, in order:

- Category chips. Each links to `/shop?category=<slug>` and shows `productCount`.
- “On the bench” renders `featured`. In the seed those are `fl_01` Monsoon Rose Bouquet, `fl_02` White Lily Hand-tie, `fl_07` Peace Lily, `fl_10` Rose and Chocolate Hamper, and `fl_13` Wedding Aisle Posy.
- “Shop by occasion” renders the occasion list. Each card links to `/shop?occasion=<slug>`.
- “For a function” renders `decorations`. The home response is the featured decoration packages, sliced to three: `dc_01` Wedding Mandap and Aisle, `dc_02` Engagement Entrance, and `dc_06` Reception Entrance Arch.
- A react-bootstrap carousel rotates the three quotes in `shop.quotes` every 7 seconds.
- “Often asked for” renders `bestsellers`. The home response keeps the first four bestsellers: `fl_01`, `fl_03` Birthday Garden Bunch, `fl_04` Marigold Toran Bunch, and `fl_10`. `fl_15` Orchid Stem Gift is also marked bestseller in the data, and it appears in the shop, not in this home slice.

The last band is the newsletter. `validateNewsletter` requires an email shape. A valid address calls `saveNewsletter`, which posts `POST /saveNewsletter`. The success text comes from the server: “You are on the list. We will write when the bench has something new.”

### Shop — `ShopPage.jsx` — `/shop`

A catalogue page is a filtered list. Putting the filters in the query string means refresh, back, and a copied link all show the same list.

`catalogQueryFromParams` reads `q`, `category`, `occasion`, `minPrice`, `maxPrice`, `rating`, `sort`, and `page`. The page always adds `kind: 'flower'`, so decoration packages never appear here.

When the query string changes, the page clears its error and sets `loaded` back to false during render. The effect then calls `GET /getAllProducts`. A success stores `{ data, page, pageSize, total }`. A failure shows “The shop list is not available right now.” The empty placeholder uses `pageSize` 8, which matches the page size the API uses for this list.

The heading is the category name, or the occasion name, or “All flowers”. The count is `total`.

`Filters` calls `update`, which writes a new query string with `replace: true`, so every keystroke does not stack a history entry. Changing a filter resets `page` to 1. Choosing a page number does not.

If the list is empty after loading, `EmptyState` offers a button that clears the query string. Under the grid, a link points at `/decorations`.

Sort values are `featured` (the default, and omitted from the URL), `newest`, `price-asc`, `price-desc`, `rating`, and `name`.

### One flower — `ProductPage.jsx` — `/shop/:slug`

A product page is one record plus the actions you can take on it: buy, save, and comment.

The slug comes from the address. When it changes, the page drops the previous product and shows “Loading the arrangement…”. It then requests `GET /:slug/getSingleProduct` and `GET /getRelatedProducts/:slug` together.

If the response is not a flower, the page says “That arrangement is not in the shop.” and links back to `/shop`. A decoration slug typed under `/shop/` is treated as missing on purpose. Decorations have their own page.

A ready flower shows the drawing, breadcrumb (Shop / category), name, blurb, star rating, price, description, the `includes` list, and occasion names. The quantity input runs from 1 to `stock`, and both the input and the button disable at stock 0. The button then reads “Out of stock”.

“Add to basket” calls `addCartItem`. On success a toast says the name was added and the drawer opens. A guest basket is priced by the server before it is saved. The guest messages you can see are “That arrangement is out of stock.” and “Only N in stock.”

“Save” needs an account. A signed-out click goes to `/login` with `state.from` set to this product’s `href`. A signed-in click adds or removes the product on the wishlist. The button label is “Saved” when `readWishlist()` already contains the id.

Notes are the reviews returned with the product. A signed-in visitor gets `ReviewForm`. Submitting calls `addReview`, and the returned list replaces the notes. A signed-out visitor sees a sign-in link. “You may also like” is the related list, hidden when it is empty.

The example flower is Monsoon Rose Bouquet, id `fl_01`, slug `monsoon-rose-bouquet`, price `129900` paise (₹1,299). The seed stock is 14. A check order placed earlier may have reduced the live stock by one. The file in `src/data` still says 14.

### Occasions — `OccasionsPage.jsx` — `/occasions`

An occasion is not a product. It is a reason that many products share. This page lists the reasons and lets each one open the shop.

It loads `occasions` from `GET /getHomeProducts`. Each card links to `/shop?occasion=<slug>` and shows the blurb and `productCount`. The six slugs are `birthday`, `anniversary`, `wedding`, `sympathy`, `congratulations`, and `just-because`. The names and blurbs are also written in `src/data/categories.js`. The counts come from the API.

### Decorations — `DecorationsPage.jsx` — `/decorations`

Function work is a different kind of product: a starting price, a lead time, and a venue, not a courier box. This page is the index of those packages.

It reads `category` from the query string and calls `GET /getAllProducts` with `kind: 'decoration'`, that category, and `pageSize: 12`. Buttons set the category to all, or to one of wedding, engagement, birthday, housewarming, and corporate. Those five names come from `decorationCategories` in `src/data/categories.js`. The heading uses the matching name, or “Function decoration”.

The intro says starting prices are confirmed by phone and that nothing is charged. A link under the grid returns to `/shop`.

### One package — `DecorationDetailPage.jsx` — `/decorations/:slug`

This is the product page for `kind === 'decoration'`. Any other kind, or a failed load, says “That package is not listed.”

It shows the drawing, rating, “Starting at” price, lead time, description, and included items. The booking form asks for an event date, a venue area, and an optional note. `validateEventBooking` requires the venue and a date at least `leadDays` ahead of today. The date input’s `min` is that same earliest day. A valid form calls `addCartItem` with quantity 1 and the booking fields. `session.js` forces a decoration quantity back to 1 even if something else asked for more. The toast and the drawer open as they do for a flower.

The six packages in the seed:

| Id | Name | Starting price | Lead time |
| --- | --- | --- | --- |
| `dc_01` | Wedding Mandap and Aisle | ₹85,000 | 21 days |
| `dc_02` | Engagement Entrance | ₹35,000 | 14 days |
| `dc_03` | Birthday Stage | ₹18,000 | 7 days |
| `dc_04` | Housewarming Pooja Flowers | ₹12,000 | 5 days |
| `dc_05` | Corporate Lobby Installation | ₹45,000 | 10 days |
| `dc_06` | Reception Entrance Arch | ₹28,000 | 14 days |

Reviews are listed, and there is no review form on this page. The enquiry form beside them posts `POST /saveEnquiry` with the package name. The server message is “Enquiry saved. Call the shop if the function is soon.” The form copy says “The shop keeps the note.” The About FAQ still has an older sentence that says an enquiry stays in the browser. The form does not do that. It sends the note to the API.

“Other packages” is the related list.

### Basket — `CartPage.jsx` — `/cart`

A basket page is the editable copy of what will be bought. It reads `readCart()` through `useLive`, so an add from another page shows up here without its own fetch.

An empty basket uses `EmptyState` and links to flowers and to decorations.

A filled basket maps `CartLine` over `cart.items`. Changing quantity calls `updateCartItem`. Removing a line calls `removeCartItem`. “Clear basket” calls `clearCart`. While a line is saving, that line’s buttons disable.

`CouponForm` receives `cart.coupon`, `applyCoupon`, and `removeCoupon`. A bad guest code surfaces as “That coupon is not valid. Try BLOOM10.”

`CartSummary` shows subtotal, discount, the estimated shipping note, GST, and total. Those numbers are whatever the last price response put in the cart. The checkout button links to `/checkout`. The estimate is not the final delivery price. Checkout asks again with a PIN code.

### Checkout — `CheckoutPage.jsx` — `/checkout`

Checkout turns a basket into an order. The page’s job is to collect a person, a place, a delivery method, and a payment method, then send that to the server. The server decides the money and the stock.

On mount it refreshes the cart and the user, then sets `ready`. Until then the page says “Loading your basket…”. An empty cart shows `EmptyState` and does not render the form.

If a user is present, and this user id has not already filled the form, the page loads addresses and copies name, email, and phone into the contact fields. A default address, or else the first address, is selected and the mode becomes “saved”. The fill runs once per `userId`, so later edits are not overwritten by a second refresh.

Contact is name, email, and mobile. Address mode is “saved” or “new” when the account has addresses. New addresses use `AddressForm`. A signed-in visitor can tick “Save this address to my account”. Guests do not see that tick. A decoration-only basket labels the section “Contact address” instead of “Delivery address”.

The active PIN code is the saved address PIN or the new-address PIN. When it is six digits and the cart has lines, the page calls `quoteBasket`, which posts `POST /quoteOrder`. A PIN that is not ready hides the previous quote, so an old total cannot sit under a half-typed PIN. The quote request includes the current lines, the coupon code, the PIN, and the chosen method id.

`ShippingOptions` lists the methods in the quote. If the chosen id is no longer in the list, the page uses the first method. `PaymentOptions` defaults to `cod`. The radio value is `upi`, `card`, or `cod`. The UPI id and the card fields live only inside `PaymentOptions`. They are not in the submit payload.

`validateCheckout` checks the contact, the address, a shipping method, and a known payment method. The button stays disabled until a quote exists. Submit calls `placeOrder`. A signed-in call sends no items, because the server uses that account’s basket. A guest call sends the guest items and coupon code. `saveAddress` is true only for a signed-in visitor who chose a new address and left the tick on.

Success navigates to `/orders/<orderId>`. A guest URL also adds `?phone=` with the contact mobile, so the order page can read it again. Flower stock is reduced on the server when the order is placed. Seeded historical orders did not reduce stock. Card and UPI values are not sent.

### Sign in — `LoginPage.jsx` — `/login`

A login form checks identity and then continues the interrupted visit.

`validateLogin` requires an email shape and a non-empty password. The demo password `bloom` is allowed here. Register requires 8 characters. The page prints the demo email and password under the heading.

Submit calls `login` in `session.js`. That stores `token`, keeps the returned user in memory, merges a guest basket if one exists, and refreshes the cart and the wishlist. A merge problem does not undo the sign-in. If the guest coupon cannot be applied after the lines move, login still succeeds.

The next address is `location.state.from` when some other page sent the visitor here, and `/account` otherwise. If register just succeeded, `location.state.registered` is set and the page says “Account created. Sign in to continue.”

### Register — `RegisterPage.jsx` — `/register`

Register creates an account. It does not start a session.

The fields are name, email, mobile, and password. `validateRegister` uses the contact checks plus a password of at least 8 characters. Submit calls `registerAccount` with `{ name, email, phone, password }`. The session layer returns the created user and does not store a token.

Success navigates to `/login` with `{ registered: true }`. A server error, such as an email that already exists, is shown above the button, and any field messages from `error.details.fields` are shown on the inputs.

### Account — `AccountPage.jsx` — `/account`

An account page is private. The default export wraps `AccountScreen` in `RequireAuth`. If `localStorage` has no `token`, `RequireAuth` redirects to `/login` and sets `state.from` to the account path, including the query string. After sign-in, the visitor comes back.

The screen reads `currentUser()` and `readWishlist()` through `useLive`. On mount it calls `refreshUser`, `listAddresses`, and `listOrders`. Until `user` is set it says “Loading your account…”. The heading is “Hello,” plus the first word of the name.

Tabs are `profile`, `addresses`, `wishlist`, and `orders`. The tab id is the `tab` query parameter. An unknown or missing tab is profile, and the profile URL has no query string.

- Profile renders `ProfileForm` and `PasswordForm`. Saving calls `updateProfile` or `changePassword`. Email is shown and cannot be edited.
- Addresses lists saved addresses and a form. Saving calls `saveAddress`. Editing fills the form and sends the existing `addressId`. Deleting calls `deleteAddress`.
- Wishlist renders `ProductGrid` plus a remove button per item, which calls `removeWishlist`. Empty copy points the visitor at an arrangement page. After a fresh seed, Meera’s list is Peace Lily (`fl_07`) and Wedding Aisle Posy (`fl_13`).
- Orders renders `OrderTable`.

### An order — `OrderDetailPage.jsx` — `/orders/:orderId` and `/account/orders/:orderId`

An order page is a receipt plus a status. The same component serves the confirmation URL and the account URL.

It reads `orderId` from the path and `phone` from the query string, then calls `getOrder`. The service calls `GET /:orderId/getOrder` and sends the phone when it has one. The server shows the order when the token’s email matches, or when the phone matches. A failure replaces the receipt with a lookup form.

A found order shows the status as the heading, the placed date, and `StatusTimeline`. If the status is `placed`, a “Cancel order” button opens a react-bootstrap modal. Confirming calls `cancelOrder` and reloads the order. The modal explains that packed deliveries and confirmed functions stay as they are.

The line list links each item to `/shop/:slug` or `/decorations/:slug`. A decoration line also shows the event date and venue. The side box shows the shipping address, the delivery method and its ETA, the payment label (`UPI`, `Card`, or `Cash on delivery`), the GST label, the total, and the coupon code when there is one.

If the first load fails, the lookup form asks for an order id and a mobile number, checks them with `validateTrack`, calls `findGuestOrder`, and navigates to `/orders/<id>?phone=...`.

The two seed orders:

- `BS-10421` is shipped, paid by UPI, goods ₹3,198, GST ₹159.90, free standard delivery, total ₹3,357.90. It contains the Monsoon Rose Bouquet and the Rose and Chocolate Hamper, sent to 42 Residency Road.
- `BS-10427` is placed, cash on delivery, goods ₹899, GST ₹44.95, standard delivery ₹49, total ₹992.95. It contains the Birthday Garden Bunch. It can be cancelled.

### About — `AboutPage.jsx` — `/about`

About is static copy. It does not call the API.

Three paragraphs from `shop.about` tell the Church Street story and say that the catalogue, accounts, and orders are kept by the shop server. Beside that, the visit column prints the address (18 Church Street, Bengaluru 560001), the hours, `+91 80 4567 2210`, and `hello@bloomstreet.test`.

The questions column is a react-bootstrap accordion, one item per `shop.faq` entry. The answers describe India-wide delivery, free standard delivery at ₹499 after a coupon, the three payment choices, function bookings, and cancellation while the status is Placed. One FAQ sentence still says a custom enquiry stays in the browser. The enquiry form on a package page posts to the API instead.

### Contact — `ContactPage.jsx` — `/contact`

Contact is two jobs on one screen: write to the shop, and find an order without an account.

The left column repeats the address, hours, phone, and email, then a message form. Name, email, and a message of at least 10 characters are required. Mobile is optional, and if it is present it must be an Indian mobile. Submit calls `saveMessage`. The success text is “Message kept for the shop. Nothing is charged.”

The right column looks up an order. It tells you the demo orders use `9845012345`. Submit checks the id and the mobile, calls `findGuestOrder`, and navigates to the order page with `?phone=`.

### Not found — `NotFoundPage.jsx` — any other path

A catch-all route is the page you show when no earlier route matched. The kicker is `404`. The heading is “That page is not in the shop.” A button links to `/shop`.

This is not the missing-flower message. An unknown flower slug still matches `/shop/:slug` and is handled inside `ProductPage`. An unknown site path, such as `/hello`, reaches this page.

---

## 6. Components

A page composes these. They do not own routes.

### `src/components/account/OrderTable.jsx`

A table is a dense list of records that share columns. This one shows Order, Date, Status, and Total. The order id links to `/account/orders/<orderId>`. Dates use `formatDate`. Totals use `formatINR`. An empty list says “No orders yet.”

`statusLabel` maps `placed`, `packed`, `shipped`, `out_for_delivery`, `delivered`, and `cancelled` to the words on the screen. Unknown statuses are shown as the raw value. The order page imports `statusLabel` from this file.

### `src/components/account/ProfileForm.jsx`

`ProfileForm` edits name and mobile and shows email disabled. It checks with `validateProfile` before calling `onSave`. Success says “Profile updated.”

`PasswordForm` asks for the current password, a new password of at least 8 characters, and a matching confirmation. It checks with `validatePasswordChange`. The save call sends only the current password and the new password. Success says “Password updated.” and clears the fields.

### `src/components/account/StatusTimeline.jsx`

A timeline is the same list of steps, with the current step marked. For a live order the steps are placed, packed, shipped, out for delivery, and delivered. A step at or before the current status is drawn in moss. A later step says “Waiting” until the order’s `timeline` has a stamp for it.

A cancelled order does not use those five steps. It lists the stamps already stored on the order, with a spine-coloured border.

### `src/components/cart/CartLine.jsx`

One basket row: the drawing, the name linked through `item.href`, the category or the words “Function decoration”, the event date and venue when present, the unit price, and the line total. Flower rows have a minus and plus control. The plus stops at stock. If the quantity is already over stock, the row says to lower it. Stock 0 says “Out of stock.” Decoration rows have remove, and no quantity control. The page passes `busy` so the buttons can disable during a save.

### `src/components/cart/CartSummary.jsx`

The summary is subtotal, discount (with the coupon code as a hint), shipping (with the note you pass, or `shippingNote`), GST (with `gstLabel`), and total. A discount of zero is shown as ₹0. Children, such as the checkout link on the basket page, render under the total. Checkout passes the quote when it has one, and the cart estimate otherwise.

### `src/components/cart/CouponForm.jsx`

If `coupon` is set, the box names the code and the percent and offers Remove. Otherwise it is an input whose placeholder is `BLOOM10`, an Apply button, and the hint “Try BLOOM10 for 10% off the goods.” Apply and remove call the functions the basket page passes. Those functions talk to the API for a signed-in basket and to `POST /priceCart` for a guest basket.

### `src/components/catalog/Arrangement.jsx`

The shop does not use photographs. Each product has `art.bg`, `art.accent`, and `art.motif`. This component draws an SVG of 240 by 300. The motif is `stem`, `wreath`, `spray`, `arch`, or the default petal cluster. The label under the drawing is “Function” for a decoration and the category name otherwise. Text colour is light or dark depending on the background, using a simple brightness sum so pale backgrounds get dark type. The accessible name of the image is the product name.

### `src/components/catalog/Filters.jsx`

The filter form is controlled by the shop page. It does not fetch. Search, category, occasion, price, rating, and sort each call `onChange` with the fields they change.

Price bands are stored as rupee query params, not paise:

| Band | `minPrice` | `maxPrice` |
| --- | --- | --- |
| Any price | empty | empty |
| Under ₹1,000 | empty | `999` |
| ₹1,000 – ₹1,999 | `1000` | `1999` |
| ₹2,000 and above | `2000` | empty |

Rating options are any, 4 and up, and 4.5 and up. Occasion options come from `src/data/categories.js`. Category options are the list the shop page passes, which is the flower categories in that same file.

### `src/components/catalog/ProductCard.jsx`

A card is one product in a grid. The whole drawing links to `product.href`. A sale (compare-at price higher than the price) gets a “Sale” flag. A flower at stock 0 gets “Out of stock”. A decoration gets “From”, because the price is a starting price. A flower with stock from 1 to 5 says “Only N left.” The card shows the category, name, blurb, rating, and price.

### `src/components/catalog/ProductGrid.jsx`

A grid maps products into cards. The layout is two columns, three from the `md` breakpoint, and four from `xl`. The React key is `productId`.

### `src/components/catalog/Rating.jsx`

Five Bootstrap Icon stars. A value at or above the star is filled. A value at least half a star under it is a half star. Otherwise the star is empty. An optional `count` is the review count in parentheses. The paragraph’s accessible name is “N out of 5 stars”.

### `src/components/catalog/ReviewList.jsx`

`ReviewList` is “No written notes yet. Be the first.” or a list of author, date, stars, and body.

`ReviewForm` posts through the `onSubmit` prop the product page gives it. The rating select is 5 down to 1. `validateReview` requires an integer from 1 to 5 and a body of at least 10 characters. Success clears the body and says “Note saved.”

### `src/components/checkout/AddressForm.jsx`

`emptyAddress` is the blank address. State defaults to Karnataka. The form edits recipient name, mobile, two address lines, city, state, and PIN code. The state select lists `indianStates`. Line 2 has no required error of its own. The parent decides when to validate.

### `src/components/checkout/AddressList.jsx`

A list of saved addresses. When `onSelect` is passed, each row is a radio and the selected row is moss with a forest border. A default address is labelled Default. Phone numbers are shown with `formatPhone`. Edit and delete render only when the parent passed those callbacks. Checkout passes select. The account page passes edit and delete, and does not pass select.

### `src/components/checkout/PaymentOptions.jsx`

Three radios: UPI (`upi`), debit or credit card (`card`), and cash on delivery (`cod`). Choosing UPI shows an id field. Choosing card shows number, expiry, and CVV. Those three pieces of state are local to this component. The hint text says they are not sent. Only the method id is reported through `onChange`.

### `src/components/checkout/ShippingOptions.jsx`

If `loading` is true it says it is checking the PIN code. Checkout currently passes `loading={false}` and relies on an empty method list before the quote returns. An error renders `Alert` with the message. No methods and no error says “Enter a PIN code to see delivery options.” Otherwise each method is a radio with its label, ETA, and either “Free” or the rupee price.

### `src/components/common/EmptyState.jsx`

`EmptyState` is the dashed box used for an empty basket, an empty filter result, and an empty checkout. It takes a title, a body, and an action node.

`Alert` is a short message with `role="alert"`. The error tone uses the spine colour. Any other tone uses forest on moss. Shipping errors use it.

### `src/components/common/Field.jsx`

A label, the control you pass as `children`, a hint when there is no error, and `field-error` when there is an error. Most forms in the shop use it so the error sits under the right input.

### `src/components/common/Price.jsx`

Prints `formatINR(pricePaise)`. When `compareAtPaise` is greater, that older price is struck through. Sale flowers in the seed are Birthday Garden Bunch (₹899, was ₹1,099), Succulent Trio (₹649, was ₹799, stock 0), Orchid Stem Gift (₹1,199, was ₹1,399), and Festival Marigold Hamper (₹1,399, was ₹1,699).

### `src/components/common/RequireAuth.jsx`

A gate. It subscribes to `isSignedIn` through `useLive`. No token means `<Navigate>` to `/login` with the current path stored in `state.from`. Account is the only page that uses it. Checkout stays open to guests.

---

## 7. Services

### The idea

A service is the code that talks to another program, kept out of the visual components. This app copies the shape used by a small bookstore client: a base URL, one axios helper, and one function per route. Bloom Street adds `session.js` because a guest basket and a signed-in basket must look the same to a page.

The call chain is: a page calls `session.js`, `session.js` calls `allapi.js`, `allapi.js` calls `axiosConfig.js`.

### `src/services/baseURL.js`

Exports `baseURL`, the string `http://localhost:3000`. Every API URL starts here.

### `src/services/axiosConfig.js`

`axiosConfig(method, url, body, headers)` builds one axios request. The `.then` returns the response. The `.catch` returns the error. Callers must look at the object. A failed HTTP status does not become a thrown exception here.

### `src/services/apiResult.js`

`apiOk` is true when `status` is a number from 200 to 299.

`apiMessage` prefers `response.response.data.message` (the shape of an axios error) and then `response.data.message`. The fallback is “The shop could not complete that.”

`fail(message, fields)` builds an `Error`. When the server sent field errors, they are stored on `error.details.fields` so a form can paint them on the inputs.

### `src/services/allapi.js`

`authHeaders` adds `Authorization: Bearer <token>` only when `localStorage` has `token`. Public calls still go through this helper, and then the header is absent.

`queryString` skips empty values.

| Function | Request |
| --- | --- |
| `registerUser` | `POST /register` |
| `loginUser` | `POST /login` |
| `getSingleUser` | `GET /getSingleUser` |
| `updateProfile` | `PATCH /updateProfile` |
| `changePassword` | `PATCH /changePassword` |
| `getAllProducts` | `GET /getAllProducts` plus the query |
| `getHomeProducts` | `GET /getHomeProducts` |
| `getSingleProduct` | `GET /:slug/getSingleProduct` |
| `getRelatedProducts` | `GET /getRelatedProducts/:slug` |
| `addReview` | `POST /addReview` |
| `getCart` | `GET /getCart` |
| `priceCart` | `POST /priceCart` |
| `quoteOrder` | `POST /quoteOrder` |
| `addToCart` | `POST /addToCart` |
| `updateCartItem` | `PATCH /updateCartItem` |
| `removeCartItem` | `DELETE /:productId/removeCartItem` |
| `clearCart` | `DELETE /clearCart` |
| `applyCoupon` | `POST /applyCoupon` |
| `removeCoupon` | `DELETE /removeCoupon` |
| `listAddresses` | `GET /listAddresses` |
| `saveAddress` | `POST /saveAddress` |
| `deleteAddress` | `DELETE /:addressId/deleteAddress` |
| `readWishlist` | `GET /readWishlist` |
| `addWishlist` | `POST /addWishlist` |
| `removeWishlist` | `DELETE /:productId/removeWishlist` |
| `listOrders` | `GET /listOrders` |
| `getOrder` | `GET /:orderId/getOrder`, with `phone` when passed |
| `findGuestOrder` | `POST /findGuestOrder` |
| `cancelOrder` | `PATCH /:orderId/cancelOrder` |
| `placeOrder` | `POST /placeOrder` |
| `saveMessage` | `POST /saveMessage` |
| `saveEnquiry` | `POST /saveEnquiry` |
| `saveNewsletter` | `POST /saveNewsletter` |

Slug, product id, address id, and order id are passed through `encodeURIComponent`.

### `src/services/session.js`

This is the page-facing layer. It keeps three memory values: `user`, `cart`, and `wishlist`. `notifyShop` fires the `bloom-shop` event so `useLive` re-reads them. `currentUser`, `readCart`, and `readWishlist` return those values. `isSignedIn` is “does `token` exist?”.

An empty cart is `{ items, coupon, subtotalPaise, discountPaise, goodsPaise, gstPaise, gstLabel, shippingPaise, shippingNote, totalPaise }` with zeros and an empty item list.

`refreshUser` calls `getSingleUser`. A 401 clears the token, the user, and the wishlist. `refreshWishlist` does the same for the saved list. `refreshCart` uses `GET /getCart` when signed in. A 401 clears the session and prices the guest basket instead. Signed out, it prices the guest basket through `POST /priceCart`. An empty guest basket becomes the empty cart and does not call `priceCart`.

`login` stores the token and the user, then `mergeGuestCart`. Merge posts each guest line to `POST /addToCart`. A failed line is written back into `bloom.guest.cart` with whatever is still pending, and the error is thrown. The login function catches that error so the account stays signed in. After every line succeeds, the guest key is removed. A guest coupon is then applied, and a coupon failure does not undo the merge. Login always refreshes the cart and the wishlist afterwards.

`registerAccount` returns `response.user` and stores nothing.

`logout` clears the session and calls `refreshCart` without waiting.

Basket edits branch on `isSignedIn()`. Signed-in edits return the cart from the API and store it with `rememberCart`. Guest edits change `bloom.guest.cart` and then price it.

Guest add checks the priced line. A missing product throws “That arrangement is no longer listed.” A flower with stock under 1 throws “That arrangement is out of stock.” A flower quantity over stock throws “Only N in stock.” A decoration is stored with quantity 1. Guest quantity updates that would pass stock roll the guest cart back and throw the same stock message.

`quoteBasket` sends the in-memory lines when signed in, and the guest lines otherwise, plus the coupon, PIN, and method. A failed quote returns `{ error, quote: null, methods: [] }` instead of throwing, because checkout wants to show the PIN error in place.

`placeOrder` adds guest items and `couponCode` only when signed out. After success it clears the guest cart if this was a guest, refreshes the cart, and returns the order.

Wishlist, review, newsletter, message, and enquiry functions are thin wrappers that throw `fail(...)` on a bad status. Addresses and order reads do the same. `listAddresses` and `listOrders` return `[]` when signed out, without a request.

---

## 8. Domain code

Domain code is the shop’s rules written as functions, with no JSX.

### `src/domain/money.js`

`formatINR` is described in section 1. `formatDate` formats an ISO string with `en-IN` as day, short month, and year, for example `12 Oct 2026`. An empty value returns an empty string.

### `src/domain/pricing.js`

This file imports the coupon list from `src/data/demo.js` and the PIN check from `validators.js`. Checkout does not import this file. The server has its own copy of the same rules and is what `quoteBasket` uses. Read this file when you want the numbers in one place.

`FREE_SHIPPING_AT` is `49900`. `STANDARD_SHIPPING` is `4900`. `EXPRESS_SHIPPING` is `9900`. `REMOTE_SHIPPING` is `14900`.

`findCoupon` trims and uppercases the code and finds it in `coupons`. The only code is `BLOOM10` at 10 percent.

`priceLines` sums `pricePaise * quantity`, then takes `percent` of that subtotal, rounded, as the discount. `goodsPaise` is subtotal minus discount.

`gstFor` splits the lines into flower and decoration by `lineTotalPaise`, splits the discount in that same proportion, then applies 5% and 18%. The label is “5% on flowers”, “18% on decoration”, or both joined with a middle dot.

`resolveMethods` returns one event method at ₹0 when there is no flower in the basket. An invalid PIN returns “Enter a 6-digit PIN code.” `999999` returns “We do not deliver flowers to this PIN code yet.” Prefixes `79`, `18`, and `19` return remote delivery in 7–12 days. Every other valid PIN returns standard (2–4 days, free at the threshold, otherwise ₹49) and express (1–2 days, ₹99).

`estimateShipping` is the basket preview before a PIN exists: free standard, or ₹49, or the event note “Event booking. No courier charge.”

`quoteOrder` picks the requested method, or the first method, and adds goods, shipping, and GST into `totalPaise`.

### `src/domain/validators.js`

These functions return `{ ok, errors }` and do not talk to the network. The server checks again. The browser checks so the visitor sees the problem next to the field.

`normalizePhone` keeps digits. A leading `91` on 12 digits, or a leading `0` on 11 digits, is stripped to 10 digits. `formatPhone` prints `+91` and a space after five digits when the result is 10 digits long.

`isEmail` is a simple “has an @ and a dot” test. `isIndianMobile` is a 10-digit number starting with 6, 7, 8, or 9. `isPincode` is six digits and must not start with 0. `clean` trims.

`validateAddress` requires recipient name, mobile, line 1, city, state, and PIN. `validateContactDetails` requires name, email, and mobile. `validateCheckout` combines those with a saved-address id or a new address, a shipping method, and a payment method in `upi`, `card`, `cod`.

`validateLogin` requires email and any password. `validateRegister` requires the contact fields and 8 password characters. `validateProfile` requires a name and a mobile. `validatePasswordChange` requires the current password, 8 new characters, and a matching confirmation.

`validateReview` requires an integer rating from 1 to 5 and 10 characters of body. `validateMessage` requires name, email, and 10 characters, and checks mobile only when one was typed. `validateNewsletter` checks the email. `validateEventBooking` requires a venue and a date at least `leadDays` ahead. `validateEnquiry` requires contact fields, a preferred date, and 10 characters. `validateTrack` requires an order id and a mobile.

### `src/domain/query.js`

`catalogQueryFromParams` reads the shop’s eight keys out of a `URLSearchParams` object. Missing keys become empty strings, except `sort`, which defaults to `featured`, and `page`, which defaults to `1`.

`toCatalogParams` writes the keys back and omits empties. It also omits `sort=featured` and `page=1`, so the unfiltered shop URL stays `/shop`.

### `src/domain/states.js`

`indianStates` is the 28 states and 8 union territories, in a fixed order, starting with Andhra Pradesh and ending with Puducherry. Address forms use it as the state dropdown. The default in `emptyAddress` is Karnataka.

### `src/domain/guestCart.js`

The key is `bloom.guest.cart`. `readGuestCart` parses JSON and returns `{ items, couponCode }`. A missing key, bad JSON, or a non-array `items` becomes an empty list and a null coupon. `writeGuestCart` stores `items` and `couponCode` only. `clearGuestCart` removes the key.

Each item the session layer writes has `productId`, `quantity`, `eventDate`, `venue`, and `note`. Prices are not stored in the guest cart. They come back from `POST /priceCart`.

### `src/domain/storage.js`

A comment. Accounts, baskets, and orders are stored by the API. The only shop record in the browser is the guest basket. Older notes that say “storage.js saves the order” mean `session.js` now.

### `src/domain/catalog.js`

A comment. Product lists, search, and related arrangements come from the API. Category and occasion names still live in `src/data/categories.js` so a filter can render before the first response. The running filter logic is in the backend file `domain/catalog.js`.

---

## 9. Words and catalogue data

### The idea

Some words never change during a visit: the shop’s name, the FAQ, the list of products the seed knows. Those sit in modules that export data, not components. The running catalogue on screen is the API’s copy of this data, plus whatever orders have changed, such as stock.

### `src/content/shop.js`

Exports `shop`: `name`, `tagline`, `announcement`, `addressLines`, `phoneDisplay`, `email`, `hours`, `hero` (including `featuredSlug` `monsoon-rose-bouquet`), three `quotes`, three `about` paragraphs, and five `faq` items. Header, footer, home, about, and contact all read it. It is not loaded from the API.

### `src/data/categories.js`

Four flower categories: Bouquets `bouquets`, Bunches `bunches`, Plants `plants`, Hampers `hampers`.

Six occasions, listed in the occasions page section.

Five decoration categories: Wedding, Engagement, Birthday function, Housewarming, Corporate.

`categoryName` and `occasionName` look up a slug and fall back to the slug itself. The shop page uses `occasionName` for its heading. Filters and the decorations page use the arrays directly.

### `src/data/products.js`

Exports `{ products }`, 22 records. Flowers are `fl_01` through `fl_16`. Decorations are `dc_01` through `dc_06`. Each record has id, slug, name, kind, category, occasions, prices in paise, art colours, a blurb, a description, `includes`, stock, rating, review count, and flags `featured` and `bestseller`. Decorations also have `leadDays`.

The pages do not import this file. The seed does, through the backend copy. Treat the file as the authored catalogue. Live stock can be lower after a real `placeOrder`. Two check orders, `BS-10432` (signed in, `fl_01`) and `BS-10433` (guest, `fl_02`), each reduced stock by 1 if they are still in the database.

Flower prices, as the file states them:

| Id | Name | Price | Compared with | Seed stock |
| --- | --- | --- | --- | --- |
| `fl_01` | Monsoon Rose Bouquet | ₹1,299 |  | 14 |
| `fl_02` | White Lily Hand-tie | ₹1,499 |  | 8 |
| `fl_03` | Birthday Garden Bunch | ₹899 | ₹1,099 | 20 |
| `fl_04` | Marigold Toran Bunch | ₹349 |  | 30 |
| `fl_05` | Tuberose Night Bunch | ₹499 |  | 3 |
| `fl_06` | Mixed Stem Bucket | ₹599 |  | 16 |
| `fl_07` | Peace Lily | ₹799 |  | 11 |
| `fl_08` | Jasmine Pot | ₹699 |  | 7 |
| `fl_09` | Succulent Trio | ₹649 | ₹799 | 0 |
| `fl_10` | Rose and Chocolate Hamper | ₹1,899 |  | 6 |
| `fl_11` | New Baby Hamper | ₹1,599 |  | 5 |
| `fl_12` | Sorry, Softly | ₹999 |  | 9 |
| `fl_13` | Wedding Aisle Posy | ₹2,199 |  | 4 |
| `fl_14` | Coral Gerbera Wrap | ₹749 |  | 18 |
| `fl_15` | Orchid Stem Gift | ₹1,199 | ₹1,399 | 6 |
| `fl_16` | Festival Marigold Hamper | ₹1,399 | ₹1,699 | 10 |

### `src/data/reviews.js`

Exports `{ reviews }`, eight notes, `rv_01` through `rv_08`, attached to `fl_01` (two), `fl_03`, `fl_10`, `fl_12`, `dc_01`, `dc_03`, and `fl_07`. The product page shows whatever the API returns for that slug, newest first. New notes from the review form are stored by the API and are not written into this file.

### `src/data/demo.js`

`coupons` is `BLOOM10` at 10 percent. `pricing.js` reads it. The server decides whether a code works at checkout.

`demoUser` is Meera Iyer, `guest@bloomstreet.test`, phone `9845012345`, password `bloom`. `demoAddress` is 42 Residency Road, Flat 3, Bengaluru, Karnataka, `560025`. `demoOrders` is `BS-10421` and `BS-10427`, with the totals in the order-page section.

The React app does not sign Meera in from this file. The seed creates her account, her address, her wishlist, and those two orders. The password in this file is the demo password the login page also prints. The server stores a hash, not this string.

An admin account exists only on the server after seeding (`admin@bloomstreet.test`). There is no admin screen in this app.

New order ids are chosen by the server as `BS-` plus `10430` plus the number of orders already stored. After the seed’s two orders plus the two check orders, the next id is `BS-10434` if those four are still there.

---

## 10. Hooks and short-lived screen state

### The idea

A hook is a function whose name starts with `use` and that can call other hooks. It lets a component share behaviour. Screen state that is not worth a round trip, such as “is the drawer open?”, can live in a module beside the hooks.

### `src/hooks/useLive.js`

`useLive(read)` calls `read()` for the first value. It then listens for `bloom-shop` on `window` and calls `read()` again. The cleanup removes the listener. Header, basket, checkout, account, the product page, the drawer, and the toasts use it so they agree after a save.

The listener depends on the `read` function you pass. Pass a stable function, such as `readCart`, not a new function created during render.

### `src/hooks/useTitle.js`

Sets `document.title` to `Bloom Street` when the title is empty, and to `${title} · Bloom Street` otherwise. It runs again when `title` changes. The product page passes the product name, so a new slug updates the tab after the product loads.

### `src/ui/screen.js`

Module memory: `drawerOpen` and `toasts`. `openDrawer` and `closeDrawer` flip the flag and call `notifyShop`. `pushToast(message, tone)` appends `{ id, message, tone }`. The id is `crypto.randomUUID()`. The default tone is `success`. `dismissToast` removes one id. `readToasts` and `isDrawerOpen` are the functions `useLive` re-reads.

This file imports `notifyShop` from `session.js`. It does not write `localStorage`. A refresh closes the drawer and drops the toasts. That is intentional. They are confirmations, not records.

---

## 11. How the shop looks

### The idea

Two style systems are in use, on purpose. Tailwind draws the page: layout, type, and colour. Bootstrap draws a few widgets that already exist as React components: the drawer, the account menu, the toasts, the cancel dialog, the FAQ accordion, and the quote carousel. A small theme file makes those widgets use the shop colours.

### `src/index.css`

This is Tailwind v4. `@import "tailwindcss"` loads it. `@theme` defines the fonts and the palette:

| Token | Colour | Used for |
| --- | --- | --- |
| `paper` | `#f7f3ec` | Page background |
| `ink` | `#1c1915` | Text, and the footer |
| `forest` | `#1e4d3a` | Links, primary buttons, header bar |
| `moss` | `#e7f0e4` | Soft bands and selected rows |
| `amber` | `#c45c6a` | Sale flag and the wishlist badge |
| `spine` | `#8c2f2f` | Errors |
| `line` | `#e6dcd0` | Borders |
| `card` | `#fffdf8` | Cards and form panels |

Fraunces is the heading font (`font-serif` in the theme). Source Sans 3 is the body font. The file also defines the classes the JSX uses by name: `shop-wrap` (a column at most 1120 pixels wide), `btn-ink`, `btn-line`, `btn-quiet`, `field`, `label`, `field-error`, `skip-link`, and the focus ring. Buttons are square-cornered. The primary button is forest, and it turns ink on hover.

### `src/styles/bootstrap.scss`

A comment at the top says Tailwind Preflight owns the page reset, so Bootstrap Reboot, the grid, and button skins stay out. The file imports Bootstrap’s functions, variables, maps, mixins, and root, then only the widget styles it needs: transitions, close, dropdown, accordion, modal, toasts, offcanvas, and carousel. Do not add the rest of Bootstrap here. The page layout is Tailwind.

### `src/styles/bootstrap-theme.css`

Sets Bootstrap CSS variables to the same palette: primary forest, body paper, ink text, card dropdowns, moss accordion highlight. `.cart-drawer` is at most 26rem wide. `.toast-stack` is fixed at the bottom right. A normal toast is forest with paper text. `.toast.is-error` is the spine colour.

---

## 12. Files outside `src`

### `package.json`

The package name is `flower-shop-frontend`, version `0.1.0`, private, type `module`. `engines.node` asks for Node 20 or newer. Scripts are `dev` (Vite), `build` (output in `dist/`), `preview` (serve that build), and `lint` (ESLint).

Runtime dependencies include React 19, React DOM, React Router 7, axios, Bootstrap 5, react-bootstrap, Bootstrap Icons, Sass, and the two font packages. `react-aria` is listed and is not imported anywhere under `src`. The widgets that need behaviour use react-bootstrap instead.

Dev dependencies include Vite 8, the React plugin, Tailwind 4, and ESLint with the React, hooks, and refresh plugins.

### `vite.config.js`

Vite is the dev server and the bundler. The config registers the React plugin and the Tailwind plugin. Sass is told to silence four deprecations (`import`, `global-builtin`, `color-functions`, `if-function`) so the Bootstrap SCSS import stays quiet on current Sass. There is no custom proxy. The browser calls `http://localhost:3000` directly, which is why the API must enable CORS.

### `eslint.config.js`

ESLint 9 flat config. It ignores `dist` and `node_modules`, uses the recommended JavaScript rules, and adds the React, hooks, and refresh plugins for `js` and `jsx` files. `react-in-jsx-scope` is off because the modern JSX transform does not need `import React`. `prop-types` is off. `react-refresh/only-export-components` is a warning. `vite.config.js` is allowed to use Node globals.

### `public/favicon.svg`

A 32 by 32 forest square with a small flower: pale petals, amber inner petals, and a moss stem. `index.html` points at `/favicon.svg`. Files in `public` are served as themselves. They are not imported by a component.

---

## 13. Two walks through checkout

Start the API, then `npm run dev`, and open the site. Both walks use the money rules in section 1. The server’s quote is the number on the checkout page.

### Signed in

1. Open `/login` and sign in as `guest@bloomstreet.test` / `bloom`. The token is stored. If a guest basket existed, its lines are now on the account.
2. Open `/shop/monsoon-rose-bouquet`. Add one Monsoon Rose Bouquet. The drawer opens. The line is priced by `GET /getCart` after `POST /addToCart`.
3. Open `/cart` and apply `BLOOM10`. The goods become 10% less before GST. The summary still shows an estimated delivery, because there is no PIN yet.
4. Open `/checkout`. The contact fields fill from Meera, and 42 Residency Road is selected. Its PIN `560025` is a normal Bengaluru PIN, so the quote offers standard and express. The rose is ₹1,299. After 10% the goods are ₹1,169.10. That is over ₹499, so standard delivery is free. GST is 5% of the discounted goods. Express, if you choose it, adds ₹99 and is not free.
5. Leave payment on cash on delivery. The card and UPI boxes are not required and are not sent. Place the order.
6. The next address is `/orders/BS-...` with no phone query, because you are signed in. Flower stock for `fl_01` drops by one on the server. The account basket is empty.

Meera’s older orders are still on the Orders tab: `BS-10421` at ₹3,357.90 and `BS-10427` at ₹992.95.

### Guest

1. Sign out, or use a private window so `token` is absent.
2. Open the White Lily Hand-tie, `/shop/white-lily-hand-tie`, and add one. The line is written to `bloom.guest.cart` only after `POST /priceCart` accepts the quantity.
3. Check out with a new address. Use a normal PIN such as `560001`. One lily is ₹1,499, which is over ₹499, so standard delivery is free and GST is 5%. PIN `194101` would offer only remote delivery at ₹149. PIN `999999` would refuse the flowers.
4. Place the order as a guest. The confirmation URL includes `?phone=`. The guest cart key is removed.
5. Later, on `/contact`, enter that order id and the same mobile. The lookup opens the order again.

A basket with only a decoration package never offers courier rates. The quote’s method is “Event booking” at ₹0, and the date and venue from the package page travel with the line.
