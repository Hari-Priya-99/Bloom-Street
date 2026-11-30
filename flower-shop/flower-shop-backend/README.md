# Bloom Street API

Express and MongoDB for the Bloom Street shop. The file layout follows `D:\REACT\MEARN\BE`: `index.js`, `db.connect.js`, `routes.js`, `controllers/`, `models/`, and JWT middleware.

A spoken script for this API and the React shop, in a short version and a long beginner version, is in [SCRIPT.md](../docs/SCRIPT.md).

## Run

```bash
npm install
copy .env.example .env
npm run seed
npm start
```

Set `dbConnectString`, `jwtSecretKey`, and `PORT` in `.env`. The default port is 3000. Use a database name in the connection string, for example `bloomstreet`, so these records stay apart from other apps on the same cluster. `.env` is gitignored.

`npm run seed` loads the catalogue, Meera Iyer (`guest@bloomstreet.test` / `bloom`), her address and two orders, and an admin (`admin@bloomstreet.test` / `bloom-admin`). If products already exist, it inserts nothing.

The React app reads this API from `src/services/baseURL.js`.
