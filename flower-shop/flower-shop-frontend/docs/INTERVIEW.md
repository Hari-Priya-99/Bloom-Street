# Mock interview: Bloom Street

Questions an interviewer can ask about this shop, with answers taken from the code. Each answer says the idea in a sentence, then what Bloom Street does.

The short tour is [SIMPLE.md](SIMPLE.md). The file-by-file guide is [FRONTEND.md](FRONTEND.md). This document does not repeat every file. It is the set of questions those files are meant to answer.

Nothing here is a connection string or a secret. The demo customer password is printed on the sign-in page, so it appears below. The admin password and the database URI do not.

## Contents

1. [The project](#1-the-project)
2. [How the site starts](#2-how-the-site-starts)
3. [React on these screens](#3-react-on-these-screens)
4. [Routing](#4-routing)
5. [Talking to the API](#5-talking-to-the-api)
6. [Accounts](#6-accounts)
7. [The basket](#7-the-basket)
8. [Money and delivery](#8-money-and-delivery)
9. [Catalogue and content](#9-catalogue-and-content)
10. [Checkout and orders](#10-checkout-and-orders)
11. [The server](#11-the-server)
12. [Look and build](#12-look-and-build)
13. [Rapid round](#13-rapid-round)

---

## 1. The project

### 1. What is this project?

Bloom Street is a demo florist in Bengaluru. The website lets a visitor browse bouquets, bunches, plants, and hampers, book a function decoration, save a wishlist, apply a coupon, and check out in rupees.

It is two programs. `flower-shop-frontend` is a React single-page app. `flower-shop-backend` is an Express API. MongoDB holds the catalogue, accounts, signed-in baskets, wishlists, orders, reviews, messages, and enquiries. The database name on the shared cluster is `bloomstreet`, so this shop does not sit in the same database as the bookstore the API pattern came from.

### 2. Why not one program that reads the data files directly?

A React app running in the browser cannot be the place that hides passwords or decides stock. Anyone can edit JavaScript in the browser. The API is the part that checks the token, hashes passwords, reprices the basket, and decrements flower stock.

The files in `src/data` are the authored catalogue. The running pages do not import `products.js`. They ask the API, which was seeded from a copy of those files.

### 3. Does checkout take money?

No. The footer says “Demo shop. No payment is collected.” UPI and card boxes exist so the screen is complete. Their values live in React state inside `PaymentOptions` and are not in the `placeOrder` body. The order stores only the method name: `upi`, `card`, or `cod`.

### 4. What does the browser keep, and what does it refuse to keep?

`localStorage` holds two shop keys. `token` is the JWT from login. `bloom.guest.cart` is the guest basket: `{ items, couponCode }`, and each item is only `productId`, `quantity`, `eventDate`, `venue`, and `note`. Prices are not stored there. The server prices them.

The drawer and the toasts are module variables in `src/ui/screen.js`. A refresh closes the drawer and drops the toasts. They are confirmations, not records. Passwords are sent on register, login, and password change, and are not written to `localStorage`.

### 5. Can the React app talk to MongoDB?

No. The browser calls `http://localhost:3000`. Express calls `mongoose.connect` with `dbConnectString` from the server’s `.env`. That file is gitignored. The React app never sees the URI.

---

## 2. How the site starts

### 6. What happens between the address bar and the first component?

The browser loads one document, `index.html`. The language is English, the icon is `/favicon.svg`, and the title starts as `Bloom Street`. The body has an empty `<div id="root">` and one module script, `/src/main.jsx`.

`main.jsx` imports Fraunces and Source Sans 3, Bootstrap Icons, `index.css`, the Bootstrap SCSS slice, and the Bootstrap theme. `createRoot` renders `<StrictMode><App /></StrictMode>` into `#root`. There is no second HTML file per page.

### 7. Why might a list request fire twice while you are developing?

`StrictMode` in development runs some setup twice so unsafe side effects show up. A page `useEffect` that calls `getHomeProducts` can therefore run twice. That is the development check, not two shops. The production build does not do that double invoke.

### 8. How is the page map written, and why are the imports ordinary?

`App.jsx` wraps the tree in `BrowserRouter` and one parent route whose element is `Layout`. Every screen is a child route. The page components are static imports at the top of the file.

`React.lazy` and a `Suspense` fallback are not used. The pages are part of the first bundle. There is also no error boundary component around `Outlet`.

### 9. How many pages and how many URLs?

Fifteen page components and sixteen URLs. `OrderDetailPage` is used for both `/orders/:orderId` and `/account/orders/:orderId`, so a guest confirmation and an account receipt share one screen. The other routes are home, shop, one flower, occasions, decorations, one package, cart, checkout, login, register, account, about, contact, and `*` for not found.

### 10. What does every page get for free from Layout?

A skip link to `#main`, the header, `<main id="main">` with `<Outlet />`, the footer, the basket drawer, and the toast stack. A page file only describes its own screen. Toasts are react-bootstrap `Toast` components, they hide after 3200ms, and an error toast has the class `is-error`.

---

## 3. React on these screens

### 11. What is a component in this codebase?

A function that returns React elements. `HomePage` is a page component. `Price` is a small one. A file usually exports one. `ProfileForm.jsx` exports `ProfileForm` and `PasswordForm`. `EmptyState.jsx` exports `EmptyState` and `Alert`. `ReviewList.jsx` exports `ReviewList` and `ReviewForm`.

### 12. What is JSX doing on the flower page?

JSX is the HTML-like syntax inside the function. `<Link to="/shop">` is not a string sent to the server. React turns it into DOM. `className` is the JSX name for `class`. `{product.name}` is a JavaScript value. The Monsoon Rose page builds its breadcrumb, quantity input, and review list this way.

### 13. Where is `useState` holding something the server does not store?

Several places. The newsletter email on the home page. The quantity on a flower page. The UPI id and card number inside `PaymentOptions`. The open flag of the cancel-order modal. The coupon text before Apply is clicked. None of those card or UPI fields are posted.

### 14. Why is the shop list loaded in `useEffect`, and what is the cleanup?

Drawing the screen should not itself start a network call. `useEffect` runs after paint. `ShopPage` calls `getAllProducts` there. The cleanup sets `cancel = true` and the promise checks that flag before `setResult`, so a response for an old query cannot overwrite a newer one.

The same pattern is on the home page, occasions, decorations, both detail pages, and the order page.

### 15. Why does the shop page set `loaded` to false during render instead of inside the effect?

The lint rule `react-hooks/set-state-in-effect` forbids a synchronous `setState` in an effect. When `params.toString()` changes, the page compares it with `seenQuery` during render and then calls `setLoaded(false)` and `setNote('')`. The effect only writes state from the promise. Product, decoration, and order pages reset their loading status the same way when the slug or the order key changes.

### 16. What is the React key on a product card, and what would be a bad key?

`ProductGrid` keys each card with `product.productId`, for example `fl_01`. The key must identify the same arrangement across renders. The array index would be a bad key here, because sorting and paging move items and React would reuse the wrong card. Toasts use `crypto.randomUUID()` because they are created once and then removed by id.

### 17. How does a flower show that it cannot be bought?

`ProductPage` disables the quantity input and the button when `product.stock === 0`, and the button label becomes “Out of stock”. `ProductCard` paints an “Out of stock” flag, and for a flower with stock from 1 to 5 it says “Only N left.” Succulent Trio, `fl_09`, is the seed item at stock 0, priced ₹649 against a compare-at of ₹799.

A guest who still tries to add a flower gets a thrown message from `session.js`: “That arrangement is out of stock.” or “Only N in stock.”

### 18. What does the flower page do if the slug is actually a decoration?

`ProductPage` treats the product as missing unless `kind === 'flower'`. The heading is “That arrangement is not in the shop.” `DecorationDetailPage` does the opposite: anything that is not `kind === 'decoration'` says “That package is not listed.” An unknown site path such as `/hello` is the only one that hits `NotFoundPage`, because `/shop/:slug` already matched.

---

## 4. Routing

### 19. What is `BrowserRouter` responsible for?

It listens to the address bar and picks the matching `<Route>`. Clicking `<Link to="/shop">` changes the URL and swaps the element in `<Outlet />`. The browser does not request a new HTML document. React Router is the page map. It is not the API.

### 20. Why is `Layout` a parent route with no path?

So every child shares it. The parent matches, renders `Layout`, and the child renders where `Outlet` is. Header, footer, drawer, and toasts stay mounted while the middle of the page changes. The header also refreshes the user, cart, and wishlist whenever `location.pathname` changes.

### 21. How do shop filters survive a refresh and a shared link?

They are not in React state alone. `ShopPage` reads `useSearchParams`. `catalogQueryFromParams` pulls `q`, `category`, `occasion`, `minPrice`, `maxPrice`, `rating`, `sort`, and `page`. `toCatalogParams` writes them back and omits empties, omits `sort=featured`, and omits `page=1`, so the unfiltered shop stays `/shop`.

Price bands are rupees in the query, not paise: under ₹1,000 is `maxPrice=999`, ₹1,000–₹1,999 is `minPrice=1000&maxPrice=1999`, and ₹2,000 and up is `minPrice=2000`.

### 22. Why does changing a filter use `{ replace: true }`?

Every keystroke in the search box would otherwise push a history entry, and Back would walk through `q=m`, `q=mo`, `q=mon`. `replace: true` updates the current entry. Changing a filter also forces `page` back to 1. Choosing a page number passes `resetPage = false` so the page is kept.

### 23. What is `location.state.from`?

It is how a page remembers where to return after sign-in. Saving a flower while signed out navigates to `/login` with `state.from` set to that product’s `href`. The heart icon, when signed out, uses `from: '/account?tab=wishlist'`. `RequireAuth` stores the account path, including the query string. After a successful `login`, `LoginPage` navigates to `location.state.from` or, if there is none, to `/account`.

Register does not use `from`. It navigates to `/login` with `{ registered: true }`, and the sign-in page then says “Account created. Sign in to continue.”

### 24. How does `RequireAuth` decide, and who uses it?

It subscribes to `isSignedIn` through `useLive`. That function is “does `localStorage` contain `token`?”. No token means `<Navigate to="/login" replace>` with `state.from`. Only `AccountPage` is wrapped in it. Checkout stays open to guests. The shop, a flower, and the basket do not require an account.

### 25. What is the difference between a missing flower and a missing page?

`/shop/not-a-real-bouquet` matches `shop/:slug`. `ProductPage` loads it, the API does not return a flower, and the page shows its own missing message plus a link to `/shop`. `/no-such-page` matches `path="*"` and renders `NotFoundPage`: kicker `404`, heading “That page is not in the shop.”

---

## 5. Talking to the API

### 26. Where is the API address, and why is there no Vite proxy?

`src/services/baseURL.js` exports `http://localhost:3000`. Every function in `allapi.js` starts there. The Vite config does not proxy `/api`. The browser calls Express directly, so the server enables `cors()` in `index.js`.

### 27. Why does `axiosConfig` return the error instead of throwing?

The bookstore client this layer follows does that. `axiosConfig` returns the response from `.then` or the error from `.catch`. A 400 or 500 does not become an exception at the axios boundary. Callers have to look at the object. `session.js` then throws its own `Error` through `fail()` when a page should land in `catch`.

### 28. How does the UI know the call worked, and where does the message come from?

`apiOk` is true when `status` is a number from 200 to 299. `apiMessage` reads `response.response.data.message` first, because that is the axios error shape, then `response.data.message`. The fallback is “The shop could not complete that.” Field errors from the server are copied onto `error.details.fields` so a form can paint them on the inputs. Register uses that for a duplicate email.

### 29. Why do pages call `session.js` instead of `allapi.js` for the basket?

`allapi.js` is one function per route. It does not know whether this visitor is a guest. `session.js` keeps `user`, `cart`, and `wishlist` in module memory and branches on `isSignedIn()`. A signed-in add posts `/addToCart`. A guest add writes `bloom.guest.cart` only after `POST /priceCart` accepts the quantity. Pages call `addCartItem` and do not repeat that branch.

Public lists are the exception. Home, shop, occasions, decorations, and the two detail pages call `getHomeProducts`, `getAllProducts`, `getSingleProduct`, or `getRelatedProducts` directly, then check `apiOk`.

### 30. What is the `bloom-shop` event?

`notifyShop` in `session.js` dispatches a window event named `bloom-shop`. `useLive(read)` stores `read()` in state and, on that event, calls `read()` again. The header, basket, checkout, account, product page, drawer, and toasts stay in agreement after a save without a global state library. The listener must be given a stable function such as `readCart`, not a new function created during render.

### 31. What screen state is only in memory?

`src/ui/screen.js` holds `drawerOpen` and `toasts`. `openDrawer`, `closeDrawer`, `pushToast`, and `dismissToast` change those variables and call `notifyShop`. A toast id is `crypto.randomUUID()`. The default tone is `success`. This module imports `notifyShop` and does not touch `localStorage`. Refresh drops both.

### 32. What does a signed-in request send, and what does a public one send?

`authHeaders` reads `localStorage.token` and, only when it exists, sets `Authorization: Bearer <token>`. Public calls still go through that helper, so the header is simply absent. `getOrder` may also add `?phone=`. Slug, product id, address id, and order id are passed through `encodeURIComponent`.

---

## 6. Accounts

### 33. What does Register do, and what does it deliberately not do?

`RegisterPage` checks name, email, an Indian mobile, and a password of at least 8 characters with `validateRegister`. It posts `{ name, email, phone, password }` to `POST /register`. `registerAccount` returns the created user and does not store a token. The next page is `/login`. The server responds 201, or 409 when the email is taken. The password is hashed with bcrypt at 12 rounds and is not returned in the JSON.

### 34. What does a successful login change?

`POST /login` checks the password with `bcrypt.compare`. The response is `{ message, token, userType, user }` and does not include the hash. `session.js` writes `token`, keeps `user` in memory, tries to merge the guest basket, then refreshes the cart and the wishlist. A merge error is caught so the account stays signed in.

The demo customer on the sign-in page is Meera Iyer, `guest@bloomstreet.test` / `bloom`, mobile `9845012345`.

### 35. What is inside the token, and how does the middleware read it?

`jwt.sign` uses `{ fullName, email, userType }` and `process.env.jwtSecretKey`. `jwtMiddleware` takes the Bearer token and calls `jwt.verify`, not `jwt.decode`. Verify checks the signature. Decode would only read the payload. On success the middleware sets `req.userMail = decoded.email`. A missing or bad token is 401 `{ message: 'invalid token,please login' }`.

`jwtAdminMiddleware` does the same check and then requires `decoded.userType === 'admin'`. Anyone else gets 403 `{ message: 'invalid usertype,only admin can do operation' }`.

### 36. What happens when a stored token is no longer valid?

`refreshUser`, `refreshWishlist`, and `refreshCart` treat HTTP 401 as “this token is dead.” They remove `token`, clear the in-memory user and wishlist, and the cart refresh falls back to the guest basket. The header runs those refreshes on every pathname change, so a bad token disappears as the visitor moves.

### 37. Why can Meera sign in with a five-character password when Register asks for eight?

They are different checks. `validateLogin` only requires a non-empty password, so the seeded password `bloom` is accepted. `validateRegister` and `validatePasswordChange` require 8 characters, and the server’s `changePassword` hashes with the same 12 rounds and also refuses a short new password. The seed hashes `bloom` as it is. It does not pass the register form.

### 38. Is there an admin UI?

No. The seed creates `admin@bloomstreet.test` with `userType: 'admin'`. The API has admin routes: `GET /getAllUsers`, `POST /addProduct`, `DELETE /:id/userDelete`, and `DELETE /:id/deleteProduct`. The React app has no screen that calls them. Mention the middleware and the seeded account, and stop there.

### 39. What can Meera already see on the account page?

The page is behind `RequireAuth`. Tabs are the `tab` query: `profile`, `addresses`, `wishlist`, `orders`. A missing tab is profile, and that URL has no query string. The heading is “Hello,” plus the first word of the name.

After a fresh seed her address is 42 Residency Road, Flat 3, Bengaluru 560025. Her wishlist is Peace Lily (`fl_07`) and Wedding Aisle Posy (`fl_13`). Her orders are `BS-10421` (shipped) and `BS-10427` (placed). Email is shown on the profile form and cannot be edited. Name and mobile can. The password form sends only the current password and the new one.

---

## 7. The basket

### 40. What does a guest basket look like on disk?

The key is `bloom.guest.cart`. `readGuestCart` parses JSON and, on a missing key or bad JSON, returns `{ items: [], couponCode: null }`. `writeGuestCart` stores items and the coupon code only. A line the session layer writes has `productId`, `quantity`, `eventDate`, `venue`, and `note`.

### 41. Where does a signed-in basket live?

One Mongo cart per email, collection `carts`. `GET /getCart` returns the priced cart: items plus `coupon`, `subtotalPaise`, `discountPaise`, `goodsPaise`, `gstPaise`, `gstLabel`, `shippingPaise`, `shippingNote`, and `totalPaise`. The browser does not keep a second priced copy in `localStorage` for that user. `session.js` holds it in the `cart` variable and notifies listeners.

### 42. What happens to guest lines at login?

`mergeGuestCart` posts each line to `POST /addToCart`. After a line succeeds it is removed from the pending list. If one add fails, the remaining lines and the coupon code are written back to `bloom.guest.cart` and the error is thrown. Login catches that, so the person is still signed in. If every line succeeds, the guest key is removed, and then the guest coupon is applied. A coupon failure after that does not put the lines back and does not fail login.

### 43. Why is a decoration quantity always 1?

`addCartItem` for a guest stores `quantity: 1` when the priced line has `kind === 'decoration'`. The package form also submits quantity 1. The drawer and `CartLine` hide the plus and minus buttons for a decoration. Flowers keep a quantity, and the plus button stops at `stock`.

### 44. Who is allowed to invent a price?

Nobody in the browser. Guest adds, guest coupons, and the cart refresh all go through `POST /priceCart`. Checkout goes through `POST /quoteOrder`. A guest coupon that does not come back as `priced.coupon` throws “That coupon is not valid. Try BLOOM10.” The only code in `src/data/demo.js` is `BLOOM10` at 10 percent. The server is what accepts or rejects it.

### 45. What does Clear basket do in each mode?

Signed in, `DELETE /clearCart`. Signed out, `clearGuestCart()` removes the localStorage key and `refreshCart` loads an empty cart. Placing an order also clears the signed-in cart on the server, and for a guest it removes the localStorage key after a successful `placeOrder`.

---

## 8. Money and delivery

### 46. Why store paise instead of rupees?

A paise is one hundredth of a rupee. ₹1,299 is the integer `129900`. Integers avoid binary fraction noise in money. `formatINR` divides by 100 and uses `Intl.NumberFormat('en-IN', { currency: 'INR' })`. A whole number of rupees is shown without paise (`₹1,299`). Anything else uses two decimals (`₹3,357.90`). `formatDate` uses the same locale: day, short month, year.

### 47. Walk through one Monsoon Rose, coupon `BLOOM10`, PIN `560025`.

The rose, `fl_01`, is `129900` paise. Ten percent is `12990`, so goods are `116910` paise, which is ₹1,169.10. That is at least ₹499, so standard delivery is `0`. GST is 5 percent of the discounted goods: `Math.round(116910 * 0.05)` is `5846` paise, ₹58.46. The total is `122756` paise, ₹1,227.56. Express on the same basket would add `9900` paise (₹99) and would not become free. PIN `560025` is Meera’s PIN and is not remote, so both standard and express are offered.

### 48. State the delivery rules without looking at the checkout screen.

Constants in `src/domain/pricing.js`, and the same rules on the server:

| Situation | Result |
| --- | --- |
| Goods after coupon ≥ `49900` paise | Standard is free |
| Otherwise, a normal PIN | Standard is `4900` (₹49), ETA 2–4 days |
| Express | `9900` (₹99), ETA 1–2 days, never free |
| PIN starts with `79`, `18`, or `19` | Remote only, `14900` (₹149), 7–12 days |
| PIN `999999` | “We do not deliver flowers to this PIN code yet.” |
| No flower in the basket | Method `event`, “Event booking”, ₹0 |

A PIN must match `^[1-9]\d{5}$`. `000000` is not a PIN. An incomplete PIN hides the previous quote so an old total cannot sit under a half-typed code.

### 49. Why doesn’t `CheckoutPage` import `quoteOrder` from `pricing.js`?

The browser copy can be edited. Checkout posts the lines, coupon, PIN, and method to `POST /quoteOrder` and renders `methods` and `quote` from the response. `pricing.js` is kept so a reader can see the formula. The basket summary before a PIN is only an estimate from the priced cart, not the delivery decision.

### 50. Explain the two seeded order totals.

`BS-10421` is shipped and paid by UPI. It is the Monsoon Rose (`129900`) plus the Rose and Chocolate Hamper (`189900`). Goods `319800`, no coupon, free standard delivery, GST `15990` (exactly 5 percent), total `335790`, which formats as ₹3,357.90. It cannot be cancelled.

`BS-10427` is placed and cash on delivery. The stored receipt is one Birthday Garden Bunch at `89900`, GST `4495` (5 percent of that price), shipping `4900`, total `99295`, which formats as ₹992.95. It can still be cancelled.

That shipping line does not match a fresh quote. `89900` is above `49900`, so `resolveMethods` would charge ₹0 for standard delivery to a normal PIN, and the total would be `94395` (₹943.95). The seed wrote this receipt by hand. A new checkout of the same bunch to PIN `560025` follows the live rule and quotes free standard delivery.

### 51. When is GST 18 percent?

When the line’s `kind` is `decoration`. Flower lines are 5 percent. A mixed basket splits the coupon discount in proportion to the flower and decoration line totals, then applies each rate. The label becomes “5% on flowers · 18% on decoration”. A decoration-only basket still pays 18 percent GST and ₹0 courier.

Wedding Mandap, `dc_01`, starts at `8500000` paise, ₹85,000, lead time 21 days.

---

## 9. Catalogue and content

### 52. How big is the catalogue, and why are there no photographs?

The seed has 16 flowers, `fl_01` through `fl_16`, and 6 decorations, `dc_01` through `dc_06`. Each product has `art.bg`, `art.accent`, and `art.motif`. `Arrangement` draws an SVG, 240 by 300. Motifs are `stem`, `wreath`, `spray`, `arch`, or the default petals. Text on the drawing is light or dark based on the background brightness. The accessible name is the product name. There is no upload route and no multer.

### 53. What does the home page ask for, and what is sliced?

`GET /getHomeProducts` returns `{ categories, occasions, featured, bestsellers, decorations }`. Featured flowers are every flower with `featured: true`, in catalogue order: Monsoon Rose, White Lily Hand-tie, Peace Lily, Rose and Chocolate Hamper, Wedding Aisle Posy. Bestsellers are flowers with `bestseller: true`, sliced to four: `fl_01`, `fl_03`, `fl_04`, `fl_10`. Orchid Stem Gift, `fl_15`, is also a bestseller and appears in the shop, not in that home slice. Featured decorations are sliced to three: Wedding Mandap, Engagement Entrance, Reception Entrance Arch.

The hero image is the featured product whose slug is `monsoon-rose-bouquet`, from `shop.hero.featuredSlug`. The newsletter posts `POST /saveNewsletter`.

### 54. How does header search stay quiet, and what can it find?

`SearchSuggest` shows nothing under two characters. At two or more it waits 200ms, then calls `getAllProducts({ q, pageSize: 6 })`. It does not pass `kind`. The catalogue helper defaults `kind` to `flower`, so suggestions are flowers, not decoration packages. Submitting the form opens `/shop?q=...`. A click outside closes the list. The shop list itself uses page size 8 unless the caller passes another `pageSize`. The decorations index passes `pageSize: 12`.

### 55. If I edit `src/data/products.js`, what changes on the site?

Nothing, until the backend copy is edited and the database is seeded again. `seed.js` inserts products and reviews only when `productModel.countDocuments()` is 0. Otherwise it logs “Catalog already seeded. Nothing was inserted.” and leaves Meera, the admin, and existing orders alone. Category names in `src/data/categories.js` are still imported by the filter sidebar and the footer’s first paint, so a renamed category there would show in the sidebar before the API response replaces the footer list.

### 56. Why might the live stock of the Monsoon Rose not match the file?

The file says `fl_01` stock 14 and `fl_02` stock 8. `placeOrder` decrements flower stock and puts it back if a later line in the same order cannot be taken. The two seeded historical orders do not decrement stock. Two later check orders did: `BS-10432` took one `fl_01`, and `BS-10433` took one `fl_02`. If those orders are still in `bloomstreet`, the live stock is one below the seed and the next new id is `BS-10434`.

---

## 10. Checkout and orders

### 57. What does the checkout form collect, and what does it check before the request?

Contact is name, email, and mobile. Address is either a saved `addressId` or a new address: recipient, mobile, line 1, city, state, and a 6-digit PIN. State options come from `indianStates`, and the blank address defaults to Karnataka. `validateCheckout` also requires a shipping method and a payment method in `upi`, `card`, or `cod`. The Place order button stays disabled until a quote exists. Client checks are for the highlighted fields. The server checks again.

### 58. When does checkout fill Meera’s name, and how is a new address saved?

When `currentUser()` is set and this `userId` has not already filled the form, the page loads addresses and copies name, email, and phone. It selects the default address, or else the first, and switches to saved mode. The fill runs once per `userId`, so a later edit is not overwritten by a refresh.

`saveAddress` on the order is true only when the visitor is signed in, chose a new address, and left “Save this address to my account” ticked. Guests do not see that tick. A signed-in `placeOrder` does not send `items`. The server uses that account’s Mongo cart. A guest call sends the guest items and `couponCode`.

### 59. How does a guest open the receipt again?

Success navigates to `/orders/<orderId>?phone=<mobile>`. `getOrder` sends that phone. The server’s `canSee` allows the order when the token email matches `userEmail`, or when the normalized phone matches the order phone. Contact has the same lookup: order id plus mobile, then `POST /findGuestOrder`, then the same URL. The demo orders use `9845012345`. The order id is matched with a case-insensitive exact pattern whose regex characters are escaped, so a typed id cannot become a wildcard.

### 60. When can an order be cancelled, and what does the screen show?

Only while `status === 'placed'`. The button opens a modal: “Cancel this order?”. Confirm calls `PATCH /:orderId/cancelOrder` with the phone, then reloads. Packed, shipped, and later statuses do not show the button. `StatusTimeline` draws five steps for a live order: placed, packed, shipped, out for delivery, delivered. Steps up to the current one are moss. A cancelled order lists the stored stamps instead of those five steps.

`BS-10421` is shipped, so it has no cancel button. `BS-10427` is placed, so it does.

### 61. How is a new order id chosen?

The server sets `orderId` to `` `BS-${10430 + count}` `` where `count` is `orderModel.countDocuments()` before the insert. The seed inserts `BS-10421` and `BS-10427` by hand. They are not produced by that formula. After those two plus the two check orders, four documents exist, so the next id is `BS-10434` if nothing else has been added. The React app displays whatever id the 201 response contains.

---

## 11. The server

### 62. How does the API process start?

`flower-shop-backend` is CommonJS. `npm start` runs `node index.js`. That file loads dotenv, enables CORS, parses JSON, requires `./db.connect` (which calls `mongoose.connect(process.env.dbConnectString)`), mounts `routes.js`, and listens on `PORT` or 3000. The log line is `server is running in ` plus the port. `npm run seed` runs `node seed.js`.

### 63. What is a model here, and which collections matter?

A Mongoose schema names a collection and the fields of a document. The ones this shop uses are `users`, `products`, `carts`, `orders`, `addresses`, `reviews`, `messages`, `enquiries`, and `newsletters`. A user has `fullName`, unique `email`, `password`, `phone`, `userType` defaulting to `user`, and a `wishlist` of product id strings. The public user shape maps `fullName` to `name` and exposes `userId` as the string form of `_id`. Addresses are stored by `userEmail`, not by a client-supplied user id. The newsletter email is unique.

Controllers are `async (req, res)` functions in a try/catch. Success is `res.status(200)` or `201`. Failure is 400, 401, 403, 404, 409, or 500 with `{ message }`.

### 64. Why is `GET /:slug/getSingleProduct` the last route?

Express matches in order. A param route such as `/:orderId/getOrder` is fine because the suffix differs. `/:slug/getSingleProduct` is registered after the fixed paths and after `/:productId/removeCartItem` so a slug cannot swallow `getAllProducts` or `getHomeProducts`. Related products use `/getRelatedProducts/:slug`, which is a fixed prefix and can sit earlier.

### 65. Why are `priceCart` and `quoteOrder` public?

A guest has no token and still has a basket. `POST /priceCart` prices `{ items, couponCode }`. `POST /quoteOrder` adds a PIN and a shipping method and returns `{ error, quote, methods }`. `placeOrder` is also public: if the caller has a valid user it uses the Mongo cart, otherwise it uses `body.items`. `getOrder` and `cancelOrder` are public for the same reason and then call `canSee`.

### 66. What from the bookstore pattern was deliberately not copied?

`jwt.decode` was replaced with `jwt.verify`. Login does not return the password hash. Missing `return` after `res.json` was not repeated. The admin middleware reads `decoded.userType` and `decoded.email`, which are the fields this login actually signs. There is no Google login, no multer, and no admin dashboard. Guest checkout was added, because the bookstore flow had no guests. The flower users live in the `bloomstreet` database, not beside the bookstore’s `books` collection.

---

## 12. Look and build

### 67. Why are Tailwind and Bootstrap both on the page?

Tailwind draws layout, type, and colour. Bootstrap draws widgets that already have React components: offcanvas drawer, account dropdown, toasts, the cancel modal, the FAQ accordion, and the quote carousel. `bootstrap.scss` imports only those pieces, plus the functions and variables they need. Reboot, the grid, and button skins stay out, because Tailwind Preflight owns the page reset. That SCSS file is meant to stay a slice.

The palette in `src/index.css` is paper `#f7f3ec`, ink `#1c1915`, forest `#1e4d3a`, moss `#e7f0e4`, amber `#c45c6a`, spine `#8c2f2f`, line `#e6dcd0`, and card `#fffdf8`. Fraunces is the heading font. Source Sans 3 is the body. `bootstrap-theme.css` points Bootstrap’s CSS variables at the same colours.

### 68. What does `useTitle` write in the tab?

`Bloom Street` when the title is empty, which is what `HomePage` passes. Otherwise `${title} · Bloom Street`. The product page passes `product.name` once the arrangement has loaded, so the tab changes from “Arrangement” to “Monsoon Rose Bouquet” after the response.

### 69. What does the build expect, and which dependency is unused?

`package.json` asks for Node 20 or newer. Scripts are `dev`, `build`, `lint`, and `preview`. Vite 8 runs the dev server with the React plugin and the Tailwind plugin. Sass deprecations `import`, `global-builtin`, `color-functions`, and `if-function` are silenced so the Bootstrap import stays quiet.

`react-aria` is listed in `dependencies` and is not imported anywhere under `src`. The widgets that need behaviour use react-bootstrap. ESLint uses the flat config, turns off `react-in-jsx-scope` and `prop-types`, and warns on `react-refresh/only-export-components`. That warning is already expected on `OrderTable.jsx` and `AddressForm.jsx`, because they export a helper or a blank address next to a component.

---

## 13. Rapid round

Short answers. Still this shop.

### 70. Token key?

`token`, in `localStorage`.

### 71. Guest basket key?

`bloom.guest.cart`.

### 72. Coupon?

`BLOOM10`, 10 percent off goods, before GST.

### 73. Free standard delivery?

Goods after the coupon are at least ₹499. Express is never free.

### 74. Flower GST and decoration GST?

5 percent and 18 percent.

### 75. PIN that cannot receive flowers?

`999999`.

### 76. API origin?

`http://localhost:3000`, from `src/services/baseURL.js`.

### 77. Hero slug?

`monsoon-rose-bouquet`.

### 78. Which status can be cancelled?

`placed` only.

### 79. Which page is behind `RequireAuth`?

`AccountPage` only. Checkout is open to guests.
