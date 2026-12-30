// Möjliga butiksnycklar för en adress, mest specifik först. Nyckeln måste
// följa merchant() i src/source.rs: domänen utan toppdomän och skiljetecken.
export function keys(url) {
  const { protocol, hostname } = new URL(url);
  if (!/^https?:$/.test(protocol)) return [];
  const labels = hostname.replace(/^www\./, "").split(".").slice(0, -1);
  return labels.map((_, i) => labels.slice(i).join("").replace(/[^\p{L}\p{N}]/gu, ""));
}

export function find(all, url) {
  const key = url && keys(url).find((k) => Object.hasOwn(all, k));
  return key ? all[key] : [];
}

export async function load() {
  return (await fetch(chrome.runtime.getURL("offers.json"))).json();
}

const number = (n) => n.toLocaleString("sv-SE", { maximumFractionDigits: 2 });

export function rate({ kind, amount, up_to }) {
  const text = {
    percent: () => `${number(amount / 100)} %`,
    fixed: () => `${number(amount / 100)} kr`,
    points: () => `${number(amount)} poäng/100 kr`,
    fixed_points: () => `${number(amount)} poäng`,
  }[kind]();
  return up_to ? `Upp till ${text}` : text;
}

// Högsta procentsatsen, annars en markering för att det finns något.
export function badge(offers) {
  const percent = offers.filter((o) => o.kind === "percent").map((o) => o.amount);
  if (percent.length) return `${number(Math.floor(Math.max(...percent) / 10) / 10)}%`;
  if (offers.some((o) => o.kind === "fixed")) return "kr";
  return offers.length ? "p" : "";
}
