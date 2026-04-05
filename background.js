const STATE_MAP = {
  'IN': {
    text: "IN",
    color: "#28a745",
    icon: "icons/satisfied.png"
  },
  'OUT': {
    text: "NO",
    color: "#dc3545",
    icon: "icons/death.png"
  },
  'GRAY': {
    text: "?",
    color: "#6c757d",
    icon: "icons/neutral.png"
  }
};

// Core logic to check if a URL is in scope based on loaded configs
async function evaluateScope(url) {
  try {
    const parsedUrl = new URL(url);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) return { state: 'GRAY' };
  } catch (e) { return { state: 'GRAY' }; }

  const data = await browser.storage.local.get({ configs: [] });
  const configs = data.configs;

  if (configs.length === 0) {
    console.log("No configs loaded in storage.");
    return { state: 'GRAY' };
  }

  let isIncluded = false;
  let includeSource = "";

  for (const config of configs) {
    const checkMatch = (patterns, type) => {
      return patterns.some(p => {
        try {
          // Burp rules can be complex; we try to match the host or the full URL
          const regex = new RegExp(p);
          const match = regex.test(url) || regex.test(new URL(url).hostname);
          if (match) console.log(`Match found [${type}]: ${p} in ${config.fileName}`);
          return match;
        } catch (e) { return false; }
      });
    };

    if (checkMatch(config.exclude || [], "EXCLUDE")) {
      return { state: 'OUT', source: config.fileName };
    }

    if (!isIncluded && checkMatch(config.include || [], "INCLUDE")) {
      isIncluded = true;
      includeSource = config.fileName;
    }
  }

  return isIncluded ? { state: 'IN', source: includeSource } : { state: 'GRAY' };
}

async function updateBadge(tabId, url) {
  const result = await evaluateScope(url);
  const state = STATE_MAP[result.state] || STATE_MAP['GRAY'];

  // 1. Update the Badge Text (IN, ?, NO)
  browser.action.setBadgeText({ 
    text: state.text, 
    tabId: tabId 
  });

  // 2. Update the Badge Background Color
  browser.action.setBadgeBackgroundColor({ 
    color: state.color, 
    tabId: tabId 
  });

  // 3. Swap the Actual Icon Image
  browser.action.setIcon({
    path: state.icon,
    tabId: tabId
  });

  // 4. Store state for the popup to read
  browser.storage.local.set({ [`tab_${tabId}`]: result });
}

// Listeners for navigation and tab switching
browser.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tab.url) updateBadge(tabId, tab.url);
});

browser.tabs.onActivated.addListener(async (activeInfo) => {
  const tab = await browser.tabs.get(activeInfo.tabId);
  if (tab.url) updateBadge(tab.id, tab.url);
});
