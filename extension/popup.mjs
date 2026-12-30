import { find, load, rate } from "./offers.mjs";

const SOURCES = { klarna: "Klarna", refunder: "Refunder", sas: "SAS EuroBonus" };

function row(offer) {
  const link = document.createElement("a");
  link.href = offer.url;
  link.target = "_blank";
  const source = document.createElement("span");
  source.textContent = SOURCES[offer.source] ?? offer.source;
  const amount = document.createElement("strong");
  amount.textContent = rate(offer);
  const info = document.createElement("small");
  info.textContent = `${offer.name}, hämtat ${offer.updated.slice(0, 10)}`;
  link.append(source, amount, info);
  const item = document.createElement("li");
  item.append(link);
  return item;
}

function show(text) {
  const message = document.getElementById("message");
  message.textContent = text;
  message.hidden = false;
}

try {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const offers = find(await load(), tab?.url);
  document.getElementById("offers").append(...offers.map(row));
  if (!offers.length) show("Ingen cashback hittades för den här sidan.");
} catch (e) {
  console.error(e);
  show("Kunde inte läsa offers.json. Kör: cargo run -- cashback.db extension/offers.json");
}
