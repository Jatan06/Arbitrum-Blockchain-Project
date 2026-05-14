# ArbiLearn - Arbitrum Layer 2 Lab

ArbiLearn is a four-page Web3 learning website built for the Arbitrum Builder Pods assignment. It explains the need for Layer 2 scaling, compares foundational Web3 ideas, fetches live crypto prices, and includes an interactive block mining simulator.

## Pages

- **Home / Landing (`index.html`)** - Introduces the Arbitrum Layer 2 theme with a hero section, visual rollup flow, benefits, and a short explanation of why Ethereum needs Layer 2 solutions.
- **Concepts (`concepts.html`)** - Uses visual comparison cards for Web2 vs Web3, Ethereum vs Bitcoin, Public Key vs Private Key, and Blockchain vs Traditional Databases.
- **Live Prices (`prices.html`)** - Fetches live BTC, ETH, ARB, and SOL prices from the CoinGecko public API and displays USD price plus 24 hour movement.
- **Block Simulator (`simulator.html`)** - Demonstrates nonce-based mining, hash validation, previous-hash linking, and how editing Block 1 invalidates Block 2.

## Run Locally

No build step is required. The project uses plain HTML, CSS, and JavaScript.

```bash
python -m http.server 5173
```

Then open:

```text
http://localhost:5173
```

## Project Structure

```text
.
├── index.html
├── concepts.html
├── prices.html
├── simulator.html
├── css/
│   └── styles.css
├── js/
│   ├── prices.js
│   └── simulator.js
└── screenshots/
```

## Screenshots

All four screenshots are in the `screenshots/` folder:

- `home.png` — Home / Landing page
- `concepts.png` — Web3 Concepts comparison cards
- `prices.png` — Live Crypto Prices dashboard
- `simulator.png` — Block Mining Simulator

## Known Issues / Future Improvements

- CoinGecko can rate-limit public API requests if the Refresh button is clicked repeatedly.
- A future version could add wallet connection demos or a deeper Arbitrum bridge walkthrough.
