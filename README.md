# TradeLite

TradeLite is an educational portfolio tracker for practicing basic investment tracking. It lets a user maintain a watchlist, record simulated buy and sell orders, and review portfolio holdings. It does not connect to a broker or execute real trades.

## Features

- [ ] Add, view, and remove symbols from a personal watchlist.
- [ ] Record simulated buy and sell orders with input validation.
- [ ] Review holdings and transaction history.
- [ ] Persist data in MongoDB through an Express REST API.
- [ ] Provide clear loading, empty, success, and error states in React.
- [ ] Add automated tests for core API validation and workflows.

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

- `cd server && npm test` — 3 portfolio calculation tests pass (buy aggregation, partial sale, fully closed position).
- `cd client && npm run build` — production build succeeds.
- The watchlist and order flows still need a manual end-to-end check against a running MongoDB instance before submission.

## Screenshots / demo

Add screenshots or a short demonstration link here after the application is running.

## Code0 development notes

Record 3–5 activities you actually completed with the required Code0 VS Code extension. For each, note the task, how Code0 helped, what you independently verified, and the outcome. Do not list activity until you have performed and checked it.

1. **Activity:** _To complete during development._  
   **Code0 help:** _Record what it contributed._  
   **Independent verification:** _Record checks you personally performed._  
   **Outcome:** _Record the final result._

2. **Activity:** _To complete during development._  
   **Code0 help:** _Record what it contributed._  
   **Independent verification:** _Record checks you personally performed._  
   **Outcome:** _Record the final result._

## Known limitations

- Educational simulation only; no brokerage integration or live price feed. Prices are entered by the user.
- Authentication and multi-user isolation are not included; this assessment build is a single shared local/demo portfolio.
- End-to-end API/database workflows have not yet been verified in an environment with MongoDB.

