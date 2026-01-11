// Netflix Auto Skip - Content Script
// Automatically clicks skip buttons for intros, recaps, and outros

(function() {
  'use strict';

  let isEnabled = true;

  // Load initial state and listen for changes
  chrome.storage.sync.get(['enabled'], (result) => {
    isEnabled = result.enabled !== false;
    console.log('[Netflix Auto Skip] Enabled:', isEnabled);
  });

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.enabled) {
      isEnabled = changes.enabled.newValue !== false;
      console.log('[Netflix Auto Skip] Toggled:', isEnabled);
    }
  });

  // Selectors for Netflix skip buttons
  const SKIP_SELECTORS = [
    '[data-uia="player-skip-intro"]',           // Skip Intro
    '[data-uia="player-skip-recap"]',           // Skip Recap
    '[data-uia="player-skip-preplay"]',         // Skip Preview
    '[data-uia="next-episode-seamless-button"]', // Next Episode (credits)
    '.watch-video--skip-content-button',        // Alternative skip button class
    '[data-uia="player-skip-credits"]'          // Skip Credits
  ];

  const COMBINED_SELECTOR = SKIP_SELECTORS.join(', ');

  // Click any visible skip button
  function clickSkipButtons() {
    if (!isEnabled) return;

    const buttons = document.querySelectorAll(COMBINED_SELECTOR);
    buttons.forEach(button => {
      if (button.offsetParent !== null) { // Check if visible
        console.log('[Netflix Auto Skip] Clicking:', button.getAttribute('data-uia') || button.className);
        button.click();
      }
    });
  }

  // Check periodically for skip buttons
  setInterval(clickSkipButtons, 500);

  // Also use MutationObserver for faster detection
  const observer = new MutationObserver((mutations) => {
    if (!isEnabled) return;
    for (const mutation of mutations) {
      if (mutation.addedNodes.length) {
        clickSkipButtons();
      }
    }
  });

  // Start observing once the body exists
  function startObserving() {
    if (document.body) {
      observer.observe(document.body, {
        childList: true,
        subtree: true
      });
      console.log('[Netflix Auto Skip] Extension loaded and watching for skip buttons');
    } else {
      setTimeout(startObserving, 100);
    }
  }

  startObserving();
})();
