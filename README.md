# TradeLite

TradeLite is an educational portfolio tracker for practicing basic investment tracking. It lets a user maintain a watchlist, record simulated buy and sell orders, and review portfolio holdings. It does not connect to a broker or execute real trades.

## Features

- Add and remove ticker symbols from a MongoDB-backed watchlist.
- Record simulated buy and sell orders with request and schema validation.
- Prevent selling more shares than the portfolio holds.
- Calculate open positions, average cost, and cost basis from the order history.
- Show success and error feedback in the React interface.
- Return clear API errors for invalid JSON and oversized request bodies.

## Stack and architecture

- React + Vite frontend (`client/`)
- Node.js + Express API (`server/`)
- MongoDB with Mongoose (`server/src/models/`)

The client calls the API under `/api`. The server validates requests, applies the portfolio rules, and persists records in MongoDB.

## Run locally

Requirements: Node.js 20.19+ and a local MongoDB instance or MongoDB Atlas connection string.

1. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`.
2. In `server/`, run `npm install`, then `npm run dev`.
3. In `client/`, run `npm install`, then `npm run dev`.
4. Open the Vite URL shown in the terminal. The client proxy forwards `/api` requests to `http://localhost:5000`.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check API status |
| GET | `/api/watchlist` | List watchlist entries |
| POST | `/api/watchlist` | Add a symbol |
| DELETE | `/api/watchlist/:id` | Remove a symbol |
| GET | `/api/orders` | List simulated orders |
| POST | `/api/orders` | Record a simulated buy/sell |
| GET | `/api/portfolio` | Calculate holdings from orders |

## Testing

- `cd server && npm test` — 4 portfolio calculation tests pass, including interleaved orders for multiple symbols.
- `cd client && npm run build` — production build succeeds.
- Manually verified watchlist creation, simulated buy and sell, oversell rejection, and HTTP 413 for an oversized JSON request against MongoDB Atlas.

## Screenshots / demo

### App workflow

![TradeLite oversell validation in the browser](docs/screenshots/oversell-validation.png)

### Recorded simulated order

![TradeLite portfolio after a simulated buy](docs/screenshots/simulated-buy.png)

## Code0 development notes

The CodeZero (Code0) VS Code extension was used during development for these activities:

1. **Trace the simulated order flow.** CodeZero followed the React form through the Vite proxy, Express validation, Mongoose schema, and MongoDB. **Verified:** checked the referenced code and exercised a buy, a sell, and an oversell in the running app. **Outcome:** confirmed the main order path and the insufficient-holdings check.
2. **Add portfolio calculation coverage.** CodeZero added a test for interleaved orders across two symbols. **Verified:** reviewed the expected per-symbol quantities and cost bases; all 4 server tests passed. **Outcome:** the test suite now covers multi-symbol interleaving as well as buys, partial sells, and full closes.
3. **Review API validation and error handling.** CodeZero identified input, concurrency, and error-response gaps. **Verified:** checked its findings against the route and middleware code, then exercised oversell rejection. **Outcome:** selected the oversized-body response fix for this demo; documented other findings as scope limitations.
4. **Return HTTP 413 for oversized requests.** CodeZero added a 413 branch to the Express error handler. **Verified:** sent a 21 KB JSON body with PowerShell `curl.exe` and received HTTP 413 with `Request body too large.` **Outcome:** oversized payloads no longer fall through to the generic 500 response.
5. **Distinguish success and error notifications.** CodeZero added message-type state in React and a red error style in CSS. **Verified:** confirmed a successful action stays green, an oversell error displays red, and `npm run build` succeeds. **Outcome:** API failures are visually distinct from successful actions.

## Known limitations

- Educational simulation only; no brokerage integration or live price feed. Prices are entered by the user.
- Authentication and multi-user isolation are not included; this assessment build is a single shared local/demo portfolio.
- Concurrent sell requests are not transactionally serialized; the app is intended for a single-user educational demo.
- Ticker syntax is validated, but symbols are not checked against a market-data provider.

