// Kör: node --test extension/offers.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULTS, badge, convert, find, keys, rate } from "./offers.mjs";

test("nycklar från adresser", () => {
  assert.deepEqual(keys("https://www.cdon.com/x?y=1"), ["cdon"]);
  assert.deepEqual(keys("https://www.p-lindberg.se/"), ["plindberg"]);
  assert.deepEqual(keys("https://se.puma.com/"), ["sepuma", "puma"]);
  assert.deepEqual(keys("chrome://extensions"), []);
  assert.deepEqual(keys("http://localhost:3000"), []);
});

test("hittar mest specifika butiken", () => {
  const all = { puma: [1], sepuma: [2] };
  assert.deepEqual(find(all, "https://se.puma.com/"), [2]);
  assert.deepEqual(find(all, "https://shop.puma.com/"), [1]);
  assert.deepEqual(find(all, "https://constructor.com/"), []);
  assert.deepEqual(find(all, undefined), []);
});

test("formaterar belopp", () => {
  const o = (kind, amount, up_to = false) => ({ kind, amount, up_to });
  assert.equal(rate(o("percent", 1250, true)), "Upp till 12,5 %");
  assert.equal(rate(o("fixed", 5000)), "50 kr");
  assert.equal(rate(o("points", 30)), "30 poäng/100 kr");
  assert.equal(badge([o("fixed", 5000), o("percent", 250), o("percent", 800)]), "8%");
  assert.equal(badge([o("fixed", 5000)]), "kr");
  assert.equal(badge([o("points", 30)]), "p");
  assert.equal(badge([]), "");
});

test("räknar om SAS-poäng och Klarna", () => {
  const offers = [
    { source: "sas", kind: "fixed_points", amount: 100 },
    { source: "refunder", kind: "percent", amount: 250 },
    { source: "klarna", kind: "percent", amount: 200 },
    { source: "sas", kind: "points", amount: 30 },
  ];
  const result = (s) => convert(offers, { ...DEFAULTS, ...s }).map((o) => [o.source, rate(o)]);
  assert.deepEqual(result({}), [
    ["refunder", "2,5 %"], ["klarna", "2 %"], ["sas", "30 poäng/100 kr"], ["sas", "100 poäng"],
  ]);
  assert.deepEqual(result({ sasPoint: 0.1, klarnaFactor: 1.5 }), [
    ["klarna", "3 %"], ["sas", "3 %"], ["refunder", "2,5 %"], ["sas", "10 kr"],
  ]);
  assert.equal(offers[2].amount, 200);
});
