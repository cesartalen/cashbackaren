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

// sasPoint är kronor per poäng; null betyder att poäng inte räknas om.
export const DEFAULTS = { sasPoint: null, klarnaFactor: 1 };

export const settings = () => chrome.storage.local.get(DEFAULTS);

// Räknar om erbjudandena enligt inställningarna, bäst först. Poäng per 100 kr
// blir procent och fasta poäng blir kronor.
export function convert(offers, { sasPoint, klarnaFactor }) {
  const order = ["percent", "fixed", "points", "fixed_points"];
  const scale = (o, kind, factor) => ({ ...o, kind, amount: Math.round(o.amount * factor), original: o });
  return offers
    .map((o) => {
      if (o.source === "klarna" && klarnaFactor !== 1) return scale(o, o.kind, klarnaFactor);
      if (o.source === "sas" && sasPoint !== null) {
        return scale(o, o.kind === "points" ? "percent" : "fixed", sasPoint * 100);
      }
      return o;
    })
    .sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || b.amount - a.amount);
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
