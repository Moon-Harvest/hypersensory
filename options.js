document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('fileInput').addEventListener('change', handleFileUpload);
document.getElementById('clearAll').addEventListener('click', clearAllConfigs);

// Parses the specific Burp Suite JSON structure
function parseBurpConfig(jsonStr, fileName) {
  try {
    const data = JSON.parse(jsonStr);
    const scope = data?.target?.scope;
    
    if (!scope) throw new Error("Could not find 'target.scope' in JSON.");

    // Helper to extract regex strings from Burp's rule objects
    const extractRegex = (rules) => {
      if (!Array.isArray(rules)) return [];
      // Grab the 'host' regex from enabled rules
      return rules.filter(r => r.enabled && r.host).map(r => r.host);
    };

    return {
      fileName: fileName,
      include: extractRegex(scope.include),
      exclude: extractRegex(scope.exclude)
    };
  } catch (e) {
    throw new Error("Invalid format: " + e.message);
  }
}

function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async function(e) {
    try {
      const parsedConfig = parseBurpConfig(e.target.result, file.name);
      
      // Fetch existing configs, append the new one, and save
      const data = await browser.storage.local.get({ configs: [] });
      const currentConfigs = data.configs;
      
      // Prevent duplicate filenames to keep it clean
      const filteredConfigs = currentConfigs.filter(c => c.fileName !== file.name);
      filteredConfigs.push(parsedConfig);

      await browser.storage.local.set({ configs: filteredConfigs });
      
      showStatus(`Successfully loaded ${file.name}!`, 'success');
      restoreOptions(); // Refresh the list UI
      
    } catch (error) {
      showStatus(error.message, 'error');
    }
  };
  reader.readAsText(file);
}

// Renders the list of currently loaded files
async function restoreOptions() {
  const data = await browser.storage.local.get({ configs: [] });
  const listDiv = document.getElementById('configList');
  
  if (data.configs.length === 0) {
    listDiv.innerHTML = "<p style='color: #6c757d;'>No configurations loaded yet.</p>";
    return;
  }

  listDiv.innerHTML = "";
  data.configs.forEach(config => {
    const div = document.createElement('div');
    div.className = 'config-item';
    div.innerHTML = `
      <strong>${config.fileName}</strong> 
      <span style="font-size: 0.9em; color: #b0b0b0;">
        (Includes: ${config.include.length}, Excludes: ${config.exclude.length})
      </span>
    `;
    listDiv.appendChild(div);
  });
}

async function clearAllConfigs() {
  await browser.storage.local.set({ configs: [] });
  showStatus("All configurations cleared.", 'success');
  restoreOptions();
  document.getElementById('fileInput').value = ""; // Reset file input
}

function showStatus(message, type) {
  const statusDiv = document.getElementById('status');
  statusDiv.textContent = message;
  statusDiv.className = type;
  setTimeout(() => statusDiv.textContent = "", 3000);
}
