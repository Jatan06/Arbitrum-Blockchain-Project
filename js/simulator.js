const difficultyPrefix = "00";
const genesisHash = "GENESIS-ARBITRUM-ROOT";

const elements = {
  block1: {
    card: document.querySelector("#block1Card"),
    data: document.querySelector("#block1Data"),
    prev: document.querySelector("#block1Prev"),
    nonce: document.querySelector("#block1Nonce"),
    hash: document.querySelector("#block1Hash"),
    status: document.querySelector("#block1Status"),
  },
  block2: {
    card: document.querySelector("#block2Card"),
    data: document.querySelector("#block2Data"),
    prev: document.querySelector("#block2Prev"),
    nonce: document.querySelector("#block2Nonce"),
    hash: document.querySelector("#block2Hash"),
    status: document.querySelector("#block2Status"),
  },
};

function toHex(buffer) {
  return [...new Uint8Array(buffer)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function fallbackHash(input) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  let h3 = 0xc0ffee11;
  let h4 = 0x9e3779b9;

  for (let index = 0; index < input.length; index += 1) {
    const code = input.charCodeAt(index);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
    h3 = Math.imul(h3 ^ code, 2246822507);
    h4 = Math.imul(h4 ^ code, 3266489909);
  }

  const parts = [h1, h2, h3, h4, h1 ^ h3, h2 ^ h4, h1 ^ h4, h2 ^ h3];
  return parts.map((part) => (part >>> 0).toString(16).padStart(8, "0")).join("");
}

async function sha256(input) {
  if (window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest("SHA-256", encoded);
    return toHex(digest);
  }

  return fallbackHash(input);
}

function blockString(index, previousHash, data, nonce) {
  return JSON.stringify({
    index,
    previousHash,
    data,
    nonce: Number(nonce),
  });
}

async function calculateBlock(index) {
  const block = elements[`block${index}`];
  return sha256(blockString(index, block.prev.value, block.data.value, block.nonce.value));
}

function setStatus(index, isValid) {
  const status = elements[`block${index}`].status;
  status.classList.toggle("valid", isValid);
  status.textContent = isValid ? "Block Valid" : "Block Invalid";
}

function hasValidLink(index) {
  return index === 1 || elements.block2.prev.value === elements.block1.hash.textContent;
}

function hasValidParent(index) {
  return index === 1 || elements.block1.status.classList.contains("valid");
}

async function refreshBlock(index) {
  const hash = await calculateBlock(index);
  elements[`block${index}`].hash.textContent = hash;

  const hasValidProof = hash.startsWith(difficultyPrefix);
  setStatus(index, hasValidProof && hasValidLink(index) && hasValidParent(index));

  if (index === 1) {
    await refreshBlock(2);
  }
}

async function mineBlock(index, button) {
  const block = elements[`block${index}`];
  const originalLabel = button.innerHTML;
  let nonce = Number(block.nonce.value) || 0;
  let hash = "";

  button.disabled = true;
  button.textContent = "Mining...";

  if (index === 2) {
    elements.block2.prev.value = elements.block1.hash.textContent;
  }

  do {
    block.nonce.value = String(nonce);
    hash = await calculateBlock(index);
    nonce += 1;

    if (nonce % 75 === 0) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  } while (!hash.startsWith(difficultyPrefix));

  block.hash.textContent = hash;

  if (index === 1) {
    setStatus(1, true);
    elements.block2.prev.value = hash;
    await refreshBlock(2);
  } else {
    await refreshBlock(2);
  }

  button.disabled = false;
  button.innerHTML = originalLabel;
}

async function syncBlock2() {
  elements.block2.prev.value = elements.block1.hash.textContent;
  elements.block2.nonce.value = "0";
  await refreshBlock(2);
}

document.querySelectorAll(".mine-button").forEach((button) => {
  button.addEventListener("click", () => mineBlock(Number(button.dataset.block), button));
});

document.querySelector("#syncBlock2").addEventListener("click", syncBlock2);

[elements.block1.data, elements.block1.nonce].forEach((input) => {
  input.addEventListener("input", () => refreshBlock(1));
});

[elements.block2.data, elements.block2.nonce].forEach((input) => {
  input.addEventListener("input", () => refreshBlock(2));
});

elements.block1.prev.value = genesisHash;
elements.block2.prev.value = "";
refreshBlock(1);
