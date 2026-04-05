document.addEventListener('DOMContentLoaded', async () => {
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  if (tabs.length === 0) return;
  const currentTab = tabs[0];

  let hostname = "Unknown Asset";
  try {
    hostname = new URL(currentTab.url).hostname;
  } catch (e) {
    // Handle internal pages like about:debugging
  }

  const storageKey = `tab_${currentTab.id}`;
  const data = await browser.storage.local.get(storageKey);
  const result = data[storageKey];

  const titleEl = document.getElementById('statusTitle');
  const assetEl = document.getElementById('assetName');
  const messageEl = document.getElementById('statusMessage');
  const refBox = document.getElementById('referenceBox');
  const refFile = document.getElementById('referenceFile');

  // Update asset name immediately
  assetEl.textContent = hostname;

  if (!result || result.state === 'GRAY') {
    titleEl.textContent = 'OUT...?';
    titleEl.className = 'color-out-gray';
    assetEl.style.color = '#B0B0B0';
    messageEl.innerHTML = "This asset wasn't found in any configuration file.";
    refBox.style.display = 'none';

  } else if (result.state === 'IN') {
    titleEl.textContent = 'IN';
    titleEl.className = 'color-in';
    assetEl.style.color = '#00FF7F';
    messageEl.textContent = "This asset is in scope.";
    refBox.style.display = 'block';
    refFile.textContent = result.source;

  } else if (result.state === 'OUT') {
    titleEl.textContent = 'OUT';
    titleEl.className = 'color-out-red';
    assetEl.style.color = '#FF3131';
    messageEl.innerHTML = "<strong>STOP!</strong><br>Explicitly excluded from scope.";
    refBox.style.display = 'block';
    refFile.textContent = result.source;
  }
});
