import { badge, find, load } from "./offers.mjs";

chrome.action.setBadgeBackgroundColor({ color: "#137333" });
chrome.action.setBadgeTextColor({ color: "#ffffff" });

chrome.tabs.onUpdated.addListener(async (tabId, change, tab) => {
  if (!change.url && !change.status) return;
  try {
    await chrome.action.setBadgeText({ tabId, text: badge(find(await load(), tab.url)) });
  } catch (e) {
    // Fliken kan ha hunnit stängas, eller så saknas offers.json.
    console.warn(e);
  }
});
