# How I explain Bloom Street

This is a script I can read aloud. It explains the whole project: the website and the server.

Part 1 is the short version. It takes about four minutes.

Part 2 is the long version. It starts from beginner ideas, then walks through this shop in detail. The first time through, read it in order. After that, the headings are there so I can jump.

The other guides stay as they are.

- [SIMPLE.md](../flower-shop-frontend/docs/SIMPLE.md) is a short written tour of the website.
- [FRONTEND.md](../flower-shop-frontend/docs/FRONTEND.md) explains every React page and source file.
- [INTERVIEW.md](../flower-shop-frontend/docs/INTERVIEW.md) is a set of questions and answers.

The demo customer password is already printed on the sign-in page, so it appears here. The admin password and the database address do not.

---

# Part 1. The short script

Bloom Street is my demo flower shop in Bengaluru. A visitor can look at bouquets, bunches, plants, and hampers, book a function decoration, save a wishlist, use the coupon `BLOOM10`, and check out in Indian rupees. The shop stores the payment method name only: UPI, card, or cash on delivery. Card numbers and UPI ids stay on the checkout screen for that visit. No money moves.

I built it as two programs. The website is a React app in `flower-shop-frontend`. I run it with Vite, usually at `http://localhost:5173`. The records live in `flower-shop-backend`, an Express API on port 3000. MongoDB holds the catalogue, accounts, baskets, wishlists, addresses, orders, reviews, messages, enquiries, and newsletter emails. The browser calls the API. The API calls MongoDB.

Before sign-in, the basket stays in this browser under the name `bloom.guest.cart`. That record holds product ids, quantities, a note, and a coupon code. Prices stay on the server. After sign-in, those lines move onto the account, and the browser keeps the login token under the name `token`.

A normal visit looks like this. Home introduces the shop and shows the Monsoon Rose Bouquet. Shop lists the flowers, and the filters sit in the address bar, so a link can be shared. One flower page sets a quantity and adds the bouquet to the basket. The basket accepts `BLOOM10`, which takes ten percent off the goods. Checkout asks for a name, an email, a mobile number, and an address. The PIN code decides delivery. A Bengaluru PIN such as `560001` offers standard and express. A remote PIN such as `194101` offers remote delivery only. The PIN `999999` is not serviceable for flowers. The visitor chooses a payment method, and the server places the order. The order page shows the status. A guest can open that order later with the order id and the mobile number from checkout.

The demo customer is Meera Iyer, `guest@bloomstreet.test`, password `bloom`. After a fresh seed she has a shipped order, `BS-10421`, and a placed order, `BS-10427`, which can still be cancelled. Her wishlist holds the Peace Lily and the Wedding Aisle Posy. Creating a new account sends you to sign-in. The account page, with profile, addresses, wishlist, and orders, asks you to sign in first. There is an admin account on the server. This website has no admin screen.

To run it, I start the API first. In `flower-shop-backend` I install, copy the example env file, seed, and start. Seed loads the catalogue and the demo accounts, and it inserts nothing if products are already stored. Then, in the frontend, I install and run the dev server.

Prices are stored as paise, so ₹1,299 is the integer `129900`. Flowers add 5% GST. Decoration packages add 18% GST. The coupon comes off before GST. Standard delivery is free when the goods, after the coupon, are ₹499 or more. Otherwise it is ₹49. Express is ₹99. Remote delivery is ₹149. A basket that is only decoration is an event booking, and the courier charge on that basket is ₹0. Checkout shows the total the server calculates.

That is the shop. The long script starts from the beginning and walks through both programs.

---

# Part 2. The long script

## 1. A website, in everyday words

When I open a website, I am using a browser. The browser is a program on my computer, such as Chrome or Edge. It asks another program for a page, and then it draws what comes back.

That other program is a server. A server waits for requests. A request is a message with a verb and an address. The verbs in this project are simple.

- `GET` means “please send me this.”
- `POST` means “please create this.”
- `PATCH` means “please change part of this.”
- `DELETE` means “please remove this.”

The address is a path such as `/getHomeProducts`. The answer is a response. It has a status number. Numbers from 200 to 299 mean the request worked. `401` means the server does not accept the sign-in proof. `404` means the server could not find the thing I asked for.

A traditional website sends a new HTML document for every click. HTML is the language of a page: headings, paragraphs, links, and empty boxes a script can fill. My shop sends one HTML document. After that, JavaScript in the browser swaps the middle of the page when the address changes. The header and the footer stay. People call this a single-page app. The address bar still changes, so a visitor can bookmark `/shop` or send someone `/shop/monsoon-rose-bouquet`.

Two more words matter for the rest of the script. An API is a set of addresses a program can call. My API is the Express program. A database is where the lasting records sit. Mine is MongoDB. The browser calls the API. The API calls MongoDB. The browser never opens the database itself.

## 2. What this shop is

Bloom Street is a florist I imagined on Church Street in Bengaluru. The line under the name is “Bouquets for the table. Flowers for the function.” The shop ties bouquets, bunches, plants, and hampers, and it also books function work: a mandap, an entrance, a birthday stage, housewarming flowers, a lobby piece, and a reception arch.

The catalogue has sixteen flower products and six decoration packages. Flower categories are bouquets, bunches, plants, and hampers. Occasions are birthday, anniversary, wedding, sympathy, congratulations, and just because. Decoration packages are grouped as wedding, engagement, birthday function, housewarming, and corporate.

On the site, a visitor can browse, filter, fill a basket, apply a coupon, check out, create an account, keep a wishlist, and read an order later. The about page holds the shop story and the common questions. The contact page sends a message. A decoration page can also send an enquiry. The home page can save a newsletter email.

The footer says this is a demo shop and that no payment is collected. The checkout screen still offers UPI, card, and cash on delivery, so the form looks complete. The order stores the method name. The card number, the expiry, the CVV, and the UPI id stay in React state on that screen. They are absent from the order.

The demo customer is Meera Iyer.

| | |
| --- | --- |
| Email | `guest@bloomstreet.test` |
| Password | `bloom` |
| Mobile | `9845012345` |
| Address | 42 Residency Road, Flat 3, Bengaluru 560025 |

After a fresh seed, her wishlist holds the Peace Lily and the Wedding Aisle Posy. She also has two orders.

| Order | Status | Payment | Total |
| --- | --- | --- | --- |
| `BS-10421` | Shipped | UPI | ₹3,357.90 |
| `BS-10427` | Placed | Cash on delivery | ₹992.95 |

`BS-10427` can still be cancelled, because its status is `placed`. `BS-10421` has already shipped, so the server refuses the cancel. There is also an admin user in the database. The React site has no admin pages. Those routes exist only on the API.

## 3. Why I split the project in two

The product list could have lived in a file that the browser reads directly. I do keep a copy of the catalogue in the frontend, and the running pages leave it alone. They ask the API. A few jobs have to happen where a visitor cannot edit them.

The password is checked on the server. The server stores a hash made by bcrypt, which is a scrambled form of the password, and it compares what was typed with that hash. The password travels on register, login, and password change. It is absent from the browser’s storage.

The price is decided on the server. The basket in the browser stores a product id and a quantity. The server looks up the real price on the product. A total typed in the browser would be easy to change before the request left the machine, so the browser is not the place that decides it.

Stock moves on the server. When an order is placed, the server reduces the stock of each flower. If one flower does not have enough, it puts back the stock it already took for that order. Decoration packages skip that stock step.

The sign-in proof is checked on the server. That proof is a JWT, a signed string. The server writes it at login, and the server is the part that later trusts it.

So the project is two folders that run at the same time.

| Folder | Program | Usual address |
| --- | --- | --- |
| `flower-shop-frontend` | The React website | `http://localhost:5173` |
| `flower-shop-backend` | The Express API | `http://localhost:3000` |

The React file `src/services/baseURL.js` holds the API address, `http://localhost:3000`.

## 4. The frontend, from zero

### A component

React is the library I use to build the screens. A component is a function that returns a description of a piece of the screen. `HomePage` is a component. `Price` is a smaller one. React calls the function, reads what it returned, and updates the page to match.

### JSX

Inside those functions I write JSX. It looks like HTML. `<Link to="/shop">` is JavaScript, and React turns it into the live page. `className` is the JSX name for an HTML class. A value in braces, such as `{product.name}`, is JavaScript. I write a component once and use it on many pages. The price label is one example. The empty-state message is another.

### State

State is data that belongs to one visit of a component and can change. `useState` gives me the current value and a function that replaces it. When I replace it, React calls the component again, and the screen updates.

On this shop, state holds the email typed into the newsletter box, the quantity on a flower page, and whether the cancel-order dialog is open.

Some data is shared by many components, so one component’s state is the wrong place for it. The signed-in user, the priced basket, and the wishlist live in memory inside `src/services/session.js`. The basket drawer and the small confirmation messages live in `src/ui/screen.js`. When those change, the code fires a window event named `bloom-shop`. Components that care use the `useLive` hook, which re-reads the value.

A hook is a function whose name starts with `use`. React gives me `useState` and `useEffect`. I wrote `useLive` and `useTitle` for this shop. `useTitle` sets the browser tab title. The document starts as “Bloom Street,” and each page replaces that.

### An effect

An effect is work that should happen because the screen is showing. Calculating the price label is not an effect. Asking the API is an effect. `useEffect` runs that work after the paint.

The function I return from an effect is a cleanup. Pages use it so a slow answer is ignored when the visitor has already moved to another product.

While I am developing, React StrictMode runs some setup twice, so a list can be requested twice. That second request is the development check. The production build asks once.

### A route

A route pairs an address with a component. React Router reads the address bar and chooses the page. The browser keeps the same HTML document. `:slug` and `:orderId` are the changing part of an address. The page reads them with `useParams`.

### How a visit starts

The browser loads one document, `index.html`. The language is English. The icon is the flower mark in `public/favicon.svg`. The body has one empty element, `<div id="root">`, and one script, `/src/main.jsx`.

`main.jsx` runs once. It loads the fonts, Fraunces and Source Sans 3, the Bootstrap icons, and the style files. Then `createRoot` draws the app into `#root`.

`App.jsx` is the route table. `BrowserRouter` reads the address. One parent route renders `Layout`, and every page is a child of that route. `Layout` draws the header, the footer, the basket drawer, and the toasts. The current page appears where `<Outlet />` sits, so every page gets the same frame. I import the pages at the top of `App.jsx`. They travel in the first bundle.

| Address | What I show |
| --- | --- |
| `/` | Home |
| `/shop` | Flower catalogue. Filters are in the query string |
| `/shop/:slug` | One bouquet, plant, or hamper |
| `/occasions` | Occasion list. Each one opens the shop already filtered |
| `/decorations` | Function packages |
| `/decorations/:slug` | One package, an event date, and an enquiry |
| `/cart` | Basket and coupon |
| `/checkout` | Address, PIN-code delivery, payment choice |
| `/orders/:orderId` | Confirmation and status. A guest link can carry the mobile number |
| `/login` | Sign in |
| `/register` | Create an account, then go to sign-in |
| `/account` | Profile, addresses, wishlist, and orders. Sign-in is required |
| `/account/orders/:orderId` | The same order screen, opened from the account |
| `/about` | Shop story and questions |
| `/contact` | Message form and guest order lookup |
| any other path | Not found |

That is fifteen page components and sixteen addresses. `OrderDetailPage` is used twice, so a guest confirmation and an account order share one screen.

The account page wraps its contents in `RequireAuth`. With no sign-in, that component sends the visitor to `/login` and remembers the page they wanted.

### Where the frontend files live

```
index.html                 The single document
src/main.jsx               Fonts, styles, and the React root
src/App.jsx                The route table
src/pages/                 One screen per route
src/components/layout/     Header, footer, search, drawer, page frame
src/components/catalog/    Cards, filters, ratings, reviews
src/components/cart/       One basket line, the totals, the coupon box
src/components/checkout/   Address, delivery choices, payment choices
src/components/account/    Profile, order table, status timeline
src/components/common/     Small pieces used on many screens
src/services/              The calls to the API
src/domain/                Rupees, form checks, the guest basket
src/content/shop.js        Name, story, hours, and questions
src/data/                  Catalogue copy. The running pages ask the API
src/hooks/                 useLive and useTitle
src/ui/screen.js           Drawer and toasts, in memory only
```

Tailwind sets the layout, the type, and the color. Bootstrap covers a few pieces: the basket drawer, the account menu, the toasts, the order-cancel dialog, the question accordion, and the quote carousel.

## 5. How the screen asks for data

A page calls a function in `src/services/session.js`. Public lists can also go through `src/services/allapi.js`. Both use one helper, `axiosConfig.js`.

Axios is the library that sends the HTTP request. My helper returns the response when the call works, and it returns the error object when the call fails. The page can then read the status in one place. `apiOk`, in `apiResult.js`, treats a status from 200 to 299 as success. `apiMessage` reads the sentence the server sent, such as “Your basket is empty.”

`allapi.js` is one function per path. `getHomeProducts` calls `GET /getHomeProducts`. `placeOrder` calls `POST /placeOrder`. The decisions sit in `session.js`: when to merge a guest basket, when to clear a token, and which basket to send.

When a token is stored, `authHeaders` adds `Authorization: Bearer <token>`. Bearer is the label in front of the token. The server splits that header on the space and checks the second part.

A signed-in request that comes back as `401` clears the token in `session.js`. The visitor is signed out. A bad token cannot keep the session alive.

Login is the moment the token appears. `POST /login` checks the email and the password. On success the server returns the token and a public user: name, email, phone, and user type. The password is absent from that object. The website stores the token in `localStorage` under the key `token`. That storage survives a refresh and a closed tab.

Register is `POST /register`. The server checks the name, the email, an Indian mobile number, and a password of at least eight characters. It hashes the password and saves the user. The response has the public user and no token. The register page sends the visitor to sign-in. The seeded demo password is the short word `bloom`, because the seed writes that hash itself. The register form asks for eight characters.

## 6. What the browser keeps

`localStorage` holds two shop keys.

`token` is the JWT from login. The signed payload contains the name, the email, and the user type. The server checks the signature with `jwtSecretKey` from the server environment. This project sets no expiry on that token. It stays valid until the secret changes, or until logout or a `401` deletes it from the browser.

`bloom.guest.cart` is the guest basket. The shape is `{ items, couponCode }`. Each item is a product id, a quantity, an event date, a venue, and a note. When the screen needs a total, `session.js` posts those lines to `POST /priceCart`. The server joins them to the product records and returns the prices.

The drawer and the toasts are variables in `src/ui/screen.js`. A refresh closes the drawer and drops the toasts. They are confirmations for this visit.

Wishlist ids live on the user document in MongoDB. After sign-in, the website keeps a copy in memory. Saving a flower calls `POST /addWishlist`, which requires the token, so a guest is sent to sign in.

## 7. The backend, from zero

### The words

A route is a path plus a verb, wired to a function. `POST /login` is a route.

A controller is that function. It reads the request, talks to the database, and sends the response.

A model describes one kind of record. Mongoose is the library that talks to MongoDB. A schema is the list of fields. When I save through the model, MongoDB stores a document. A collection is the set of documents of one kind.

Middleware is a function that runs before the controller. Mine check the token. When the check fails, the controller never runs.

### How this server starts

`index.js` is the startup.

It loads the environment file with dotenv. The names I set there are `dbConnectString`, `jwtSecretKey`, and `PORT`. The connection string names the database `bloomstreet`, so this shop stays apart from other apps on the same cluster. That file is gitignored, and the React app never sees it.

CORS is enabled, so the React app on port 5173 is allowed to call the API on port 3000.

`express.json()` turns a JSON body into `req.body`.

`routes.js` is mounted as the list of paths.

The process listens on `PORT`, or on 3000 when `PORT` is missing. The terminal prints the port.

`db.connect.js` calls `mongoose.connect` with `dbConnectString`. On success the terminal says it is connected to MongoDB.

The server is CommonJS, so files use `require` and `module.exports`. The React app uses `import` and `export`. Both are JavaScript. They are two module styles.

### The folders

```
index.js            Starts Express
db.connect.js       Connects to MongoDB
routes.js           Every path
seed.js             Loads the demo shop once
controllers/        Users, products, cart, orders, and shop notes
models/             The Mongoose schemas
middlewares/        The two token checks
domain/             Pricing, the basket, the catalogue list, and checks
data/               The catalogue, reviews, coupons, and Meera’s records
```

`domain/pricing.js` on the server is the formula behind a quote. The frontend has the same idea in `src/domain/pricing.js`, so I can read the numbers in the React folder. Checkout posts the basket to `POST /quoteOrder` and shows the server’s answer. The React copy is for reading. It is not the total on the order.

## 8. The three doors on the API

Every path is in `routes.js`. I think of them as three doors.

### Anyone can call these

These routes have no token middleware. A guest can browse and check out with them.

| Path | What it does |
| --- | --- |
| `POST /register` | Create an account. The answer has no token |
| `POST /login` | Check the password and return a token |
| `GET /getHomeProducts` | Featured flowers, bestsellers, and a few packages |
| `GET /getAllProducts` | The shop list. Search, category, occasion, price, rating, and sort arrive in the query string |
| `GET /:slug/getSingleProduct` | One product and its reviews. This route is registered last, because the first piece of the path changes |
| `GET /getRelatedProducts/:slug` | Other products related to that one |
| `POST /priceCart` | Price a list of lines. The guest basket uses this |
| `POST /quoteOrder` | Price the lines and add delivery for a PIN code |
| `POST /placeOrder` | Create the order. A guest sends the lines in the body. A signed-in caller’s lines are read from the saved cart |
| `POST /findGuestOrder` | Find an order by id and mobile number |
| `GET /:orderId/getOrder` | Read one order if the account email matches, or if the checkout mobile matches |
| `PATCH /:orderId/cancelOrder` | Cancel an order that is still `placed`, with the same email or mobile check |
| `POST /saveMessage` | The contact form |
| `POST /saveEnquiry` | A decoration enquiry: name, contact, date, package, and message |
| `POST /saveNewsletter` | Save an email. Sending the same address again keeps the one record |

`getOrder` and `cancelOrder` are open routes, and the controller still decides who may see the order. A matching account email is allowed. A matching mobile number is allowed. Any other caller gets “We could not find that order.”

### A signed-in customer can call these

`jwtMiddleware` reads `Authorization`, verifies the token with `jwtSecretKey`, and stores the email on the request as `req.userMail`. A missing or bad token gets status `401`. The controller then loads the user by that email.

| Path | What it does |
| --- | --- |
| `GET /getSingleUser` | The public profile |
| `PATCH /updateProfile` | Change name, email, or phone |
| `PATCH /changePassword` | Check the current password, then save a new hash |
| `GET /getCart` | The priced basket for this email |
| `POST /addToCart` | Add a line |
| `PATCH /updateCartItem` | Change a quantity |
| `DELETE /:productId/removeCartItem` | Remove one line |
| `DELETE /clearCart` | Empty the basket |
| `POST /applyCoupon` | Store `BLOOM10` on the cart |
| `DELETE /removeCoupon` | Clear the coupon |
| `GET /listAddresses` | Saved addresses |
| `POST /saveAddress` | Create or update one |
| `DELETE /:id/deleteAddress` | Remove one |
| `GET /readWishlist` | The saved products |
| `POST /addWishlist` | Save a product id |
| `DELETE /:productId/removeWishlist` | Remove one |
| `POST /addReview` | A rating and a comment. The author name comes from the account |
| `GET /listOrders` | This account’s orders, newest first |

### An admin can call these

`jwtAdminMiddleware` checks the token, then requires `userType` to be `admin`. A normal customer receives status `403`. The website never calls these paths.

| Path | What it does |
| --- | --- |
| `GET /getAllUsers` | List users |
| `POST /addProduct` | Add a product |
| `DELETE /:id/deleteProduct` | Remove a product |
| `DELETE /:id/userDelete` | Remove a user |

## 9. What is stored

**Users.** Name, unique email, password hash, phone, user type (`user` or `admin`), and a wishlist of product ids.

**Products.** Product id, slug, name, kind (`flower` or `decoration`), category, occasions, price in paise, stock, rating, review count, featured and bestseller flags, the art colors, and `leadDays` for a package that needs notice.

**Reviews.** Review id, product id, author name, rating, text, and a time.

**Carts.** One cart per email. A line holds a product id, a quantity, an event date, a venue, and a note. The coupon code sits on the cart. The price stays on the product, and it is joined in when the cart is priced.

**Addresses.** Address id, the owner’s email, name, phone, two address lines, city, state, PIN code, and a default flag.

**Orders.** Order id, the account id and email when there is an account, the contact name, email, and phone, the lines, the shipping address, the delivery method, the payment method name, the coupon, every money field in paise, a status, a timeline, and a created time. A guest order leaves the account email empty. Checkout still stores the contact email and the mobile number.

**Messages, enquiries, and newsletter emails.** The contact form, the decoration enquiry, and the home-page list. They record what the visitor sent. They do not become an order.

`seed.js` connects, counts the products, and stops when any product exists. On an empty database it inserts the catalogue and the reviews, hashes Meera’s password and the admin password, creates both users, saves Meera’s address, and inserts her two orders. Her wishlist is the Peace Lily, `fl_07`, and the Wedding Aisle Posy, `fl_13`. A second seed prints “Catalog already seeded” and inserts nothing. Editing `data/products.js` after that first seed leaves the live shop as it is.

The frontend `src/data` folder is the authoring copy of that catalogue. The pages do not import it for the live list.

## 10. One full visit, told slowly

I start both programs. The API listens on 3000. Vite serves the website on 5173. I open the site.

### Home

The browser loads `index.html` and `main.jsx`. React shows `HomePage` inside `Layout`. The page effect calls `getHomeProducts`. Express reaches the product controller, which reads the products and returns featured flowers, up to four bestsellers, and up to three featured packages, plus counts for categories and occasions. The large picture is the Monsoon Rose Bouquet. The newsletter box calls `POST /saveNewsletter`.

### The shop and one flower

Shop reads the filters from the address bar and sends them on `GET /getAllProducts`. The server filters and sorts. Sharing the address shares the filter. Search, category, occasion, minimum price, maximum price, rating, and sort are the fields. The default sort is featured.

I open `/shop/monsoon-rose-bouquet`. The page calls `GET /monsoon-rose-bouquet/getSingleProduct`. The controller finds the product by its slug, loads the reviews, and returns both. Related products are a second call.

I am still a guest. I add one bouquet. `session.js` sees that I am signed out, so it writes a line into `bloom.guest.cart`. It then posts the lines to `POST /priceCart`. The server finds the product, multiplies price by quantity, applies a coupon when there is one, adds GST, and estimates standard delivery. The drawer opens from the memory in `screen.js`. A refresh keeps the basket, because `localStorage` kept it, and the drawer closes.

### Sign in, and the basket moves

I sign in as Meera. `POST /login` returns a token. The website stores it. `mergeGuestCart` posts each guest line to `POST /addToCart`, now with the token. The server saves those lines on the cart for Meera’s email. The guest record is cleared. A coupon code the guest had typed is applied to the account cart. If one line fails to merge, the sign-in still stands. The website then loads `GET /getCart`.

From here, add, update, remove, and the coupon use the signed-in cart routes. The prices in the response still come from the server.

### Coupon, PIN code, and the quote

On the basket page I enter `BLOOM10`. The server accepts that one demo code, ten percent, and stores it on the cart. The discount applies to the goods. GST is calculated after the discount.

The basket’s own delivery line is an estimate of standard delivery, made before anyone has typed a PIN code. Checkout replaces that estimate.

Checkout collects the contact and the address. When the PIN code changes, the page calls `POST /quoteOrder`. The response is the allowed delivery methods and a total.

For flowers and an ordinary PIN, the methods are standard and express. Standard is free when the goods, after the coupon, are at least ₹499. Otherwise standard is ₹49. Express is ₹99 on every quote. PIN codes that start with `79`, `18`, or `19` offer only remote delivery, at ₹149, with a longer estimate. `999999` returns an error and no method. A basket with no flowers returns one method, event booking, at ₹0, and the shop confirms the venue by phone. On the package page, the date has to be at least as far ahead as that package’s `leadDays`. That check runs in the browser before the line is added. The server stores the date with the line.

### Place the order

I choose cash on delivery, UPI, or card. The body contains `paymentMethod` as `cod`, `upi`, or `card`. The card fields and the UPI id stay inside `PaymentOptions`.

`POST /placeOrder` runs. With a token that belongs to a user, the server loads that user’s cart and uses those lines. With no user, it uses the lines and the coupon in the body, which are the guest basket. It prices them again. An empty basket is rejected. A flower quantity above the live stock is rejected.

It checks the contact and the address, then quotes the PIN code again. The saved total is that new quote. It takes stock one flower at a time, and only when the current stock covers the quantity. A failure restores the reductions already made for this attempt. Decoration lines skip stock.

The new id is `BS-` followed by `10430` plus the number of orders already stored. Meera’s seeded orders keep `BS-10421` and `BS-10427`. They are not renumbered.

The order is saved with status `placed` and a timeline of one step. For a signed-in customer the server empties the cart. If they asked to save a new address, the server stores it, and the first saved address is the default. For a guest, the website clears `bloom.guest.cart`.

The browser opens `/orders/<orderId>`. A guest link adds `?phone=` and the mobile number, which is how `getOrder` allows a guest to see the order. A signed-in customer is allowed because the token email matches the account email on the order.

### Later

From the account, Meera can open her orders. She can cancel `BS-10427` while it is `placed`. The server sets the status to `cancelled` and adds a timeline step. A shipped order answers that it can no longer be cancelled. Cancelling leaves the flower stock where the original order put it.

A guest who closed the tab can use Contact, or the order page, and send the order id with the mobile number to `POST /findGuestOrder`. The demo orders use `9845012345`.

### A decoration-only basket

I open a package, pick a date far enough ahead, and add a venue area. The basket line carries the date and the venue. The quote comes back as event booking at ₹0. Placing the order stores those fields on the line and leaves flower stock untouched. The enquiry form on the same page is a separate call, `POST /saveEnquiry`. It saves a message. It does not create an order.

## 11. Money, slowly

A paise is one hundredth of a rupee. I store ₹1,299 as the integer `129900`. Integers avoid the small drift that comes from binary fractions. `formatINR` divides by 100 and formats the number for India. A whole-rupee price is shown without paise. A total that lands between rupees shows two decimals, so ₹3,357.90 keeps the paise.

The live formula runs in this order.

1. Add price times quantity. That is the subtotal.
2. If the coupon is `BLOOM10`, take 10% off, rounded to the nearest paise. Goods are the subtotal minus that discount.
3. Split the discounted goods into flowers and decorations. Add 5% GST on the flower part and 18% GST on the decoration part. Both rates are demo rates.
4. Choose delivery from the PIN code and the method.
5. The total is goods, plus delivery, plus GST.

`BS-10421` follows that formula. The Monsoon Rose Bouquet is `129900` paise and the Rose and Chocolate Hamper is `189900`. The subtotal is `319800` paise, which is ₹3,198. There is no coupon, so the goods stay ₹3,198. That is more than ₹499, so standard delivery is ₹0. GST is 5% of the flowers, `15990` paise, which is ₹159.90. The total is `335790` paise. The screen shows ₹3,357.90, paid in the demo as UPI, and the status is shipped.

`BS-10427` is the other saved order: the Birthday Garden Bunch, cash on delivery, status `placed`, total ₹992.95. Its stored parts are ₹899 of goods, ₹49 of delivery, and ₹44.95 of GST. I treat those as the numbers written into the database at seed time. A new quote uses the rule above. The Birthday Garden Bunch is ₹899, which is over ₹499, so a new standard delivery for that bunch alone is free. The saved order keeps the ₹49 it was given. Seed inserts finished orders. It does not run them through `quoteOrder` again.

A flower basket under ₹499, after the coupon, pays ₹49 for standard delivery. Express stays ₹99 even when standard is free. Remote delivery stays ₹149, and it is the only flower method for those PIN prefixes. A decoration-only basket pays ₹0 for delivery.

The basket page can show the standard estimate before a PIN code exists. The number on the order is the quote from checkout, calculated again inside `placeOrder`.

## 12. Where I look next

When I want the click-by-click tour, I open [SIMPLE.md](../flower-shop-frontend/docs/SIMPLE.md).

When I want every React file, I open [FRONTEND.md](../flower-shop-frontend/docs/FRONTEND.md).

When I want practice questions, I open [INTERVIEW.md](../flower-shop-frontend/docs/INTERVIEW.md).

When I am explaining the system out loud, I stay in this script. The short part is the overview. The long part is the beginner walk, from the browser, through React, across to Express, and down to one order in MongoDB.

To run the shop while I explain it, I start the API, then the website.

```bash
# flower-shop-backend
npm install
npm run seed
npm start
```

```bash
# flower-shop-frontend
npm install
npm run dev
```

The API needs a local `.env` with `dbConnectString`, `jwtSecretKey`, and `PORT` before `seed` and `start`. I copy that from the example file. The website reads the API from `src/services/baseURL.js`.
