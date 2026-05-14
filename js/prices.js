const coins = [
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin" },
  { id: "ethereum", symbol: "ETH", name: "Ethereum" },
  { id: "arbitrum", symbol: "ARB", name: "Arbitrum" },
  { id: "solana", symbol: "SOL", name: "Solana" },
];

const priceGrid = document.querySelector("#priceGrid");
const priceStatus = document.querySelector("#priceStatus");
const lastUpdated = document.querySelector("#lastUpdated");
const refreshButton = document.querySelector("#refreshPrices");

const formatUsd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function renderSkeleton() {
  priceGrid.innerHTML = coins
    .map(
      (coin) => `
        <article class="price-card" aria-label="${coin.name} loading">
          <div class="price-card-header">
            <div class="coin-meta">
              <h2>${coin.name}</h2>
              <p>${coin.symbol}</p>
            </div>
            <span class="coin-badge">${coin.symbol.slice(0, 1)}</span>
          </div>
          <p class="price-value">...</p>
          <span class="change-pill">Loading</span>
          <div class="sparkline"></div>
        </article>
      `
    )
    .join("");
}

function renderPrices(data) {
  priceGrid.innerHTML = coins
    .map((coin) => {
      const market = data[coin.id];
      const price = market?.usd;
      const change = market?.usd_24h_change ?? 0;
      const isUp = change >= 0;
      const direction = isUp ? "up" : "down";
      const arrow = isUp ? "↑" : "↓";

      return `
        <article class="price-card" aria-label="${coin.name} price card">
          <div class="price-card-header">
            <div class="coin-meta">
              <h2>${coin.name}</h2>
              <p>${coin.symbol}</p>
            </div>
            <span class="coin-badge">${coin.symbol.slice(0, 1)}</span>
          </div>
          <p class="price-value">${typeof price === "number" ? formatUsd.format(price) : "Unavailable"}</p>
          <span class="change-pill ${direction}">
            <span aria-hidden="true">${arrow}</span>
            ${Math.abs(change).toFixed(2)}% 24h
          </span>
          <div class="sparkline ${direction}" aria-hidden="true"></div>
        </article>
      `;
    })
    .join("");
}

async function fetchPrices() {
  const ids = coins.map((coin) => coin.id).join(",");
  const endpoint = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true`;

  refreshButton.disabled = true;
  priceStatus.textContent = "Fetching live prices from CoinGecko...";
  renderSkeleton();

  try {
    const response = await fetch(endpoint, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`CoinGecko returned ${response.status}`);
    }

    const data = await response.json();
    renderPrices(data);
    priceStatus.textContent = "Live prices loaded.";
    lastUpdated.textContent = `Updated ${new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })}`;
  } catch (error) {
    priceStatus.textContent = "Price data could not be loaded. Try Refresh again.";
    lastUpdated.textContent = error.message;
    priceGrid.innerHTML = `
      <article class="price-card">
        <div class="price-card-header">
          <div class="coin-meta">
            <h2>Connection issue</h2>
            <p>CoinGecko API</p>
          </div>
          <span class="coin-badge">!</span>
        </div>
        <p class="price-value">Offline</p>
        <span class="change-pill down">No live data</span>
      </article>
    `;
  } finally {
    refreshButton.disabled = false;
  }
}

refreshButton.addEventListener("click", fetchPrices);
fetchPrices();
