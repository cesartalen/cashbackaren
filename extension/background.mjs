import { badge, convert, find, load, settings } from "./offers.mjs";

chrome.action.setBadgeBackgroundColor({ color: "#137333" });
chrome.action.setBadgeTextColor({ color: "#ffffff" });

async function update(tab) {
  try {
    const offers = convert(find(await load(), tab.url), await settings());
    await chrome.action.setBadgeText({ tabId: tab.id, text: badge(offers) });
  } catch (e) {
    // Fliken kan ha hunnit stängas, eller så saknas offers.json.
    console.warn(e);
  }
}

chrome.tabs.onUpdated.addListener((_, change, tab) => {
  if (change.url || change.status) update(tab);
});

chrome.storage.onChanged.addListener(async () => {
  (await chrome.tabs.query({})).forEach(update);
});
