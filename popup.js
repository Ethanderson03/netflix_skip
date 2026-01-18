const toggle = document.getElementById('enabled');
const status = document.getElementById('status');

// Load current state
chrome.storage.sync.get(['enabled'], (result) => {
  // Default to enabled if not set
  const isEnabled = result.enabled !== false;
  toggle.checked = isEnabled;
  updateStatus(isEnabled);
});

// Handle toggle changes
toggle.addEventListener('change', () => {
  const isEnabled = toggle.checked;
  chrome.storage.sync.set({ enabled: isEnabled }, () => {
    updateStatus(isEnabled);
  });
});

function updateStatus(isEnabled) {
  status.textContent = isEnabled ? 'Active on Netflix & Crunchyroll' : 'Disabled';
}
