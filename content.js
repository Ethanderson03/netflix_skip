// Streaming Auto Skip - Content Script
// Automatically clicks skip buttons for intros, recaps, and outros on Netflix and Crunchyroll

(function() {
  'use strict';

  let isEnabled = true;
  const LOG_PREFIX = '[Streaming Auto Skip]';

  // Load initial state and listen for changes
  chrome.storage.sync.get(['enabled'], (result) => {
    isEnabled = result.enabled !== false;
    console.log(LOG_PREFIX, 'Enabled:', isEnabled);
  });

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.enabled) {
      isEnabled = changes.enabled.newValue !== false;
      console.log(LOG_PREFIX, 'Toggled:', isEnabled);
    }
  });

  // Selectors for Netflix skip buttons
  const NETFLIX_SELECTORS = [
    '[data-uia="player-skip-intro"]',           // Skip Intro
    '[data-uia="player-skip-recap"]',           // Skip Recap
    '[data-uia="player-skip-preplay"]',         // Skip Preview
    '[data-uia="next-episode-seamless-button"]', // Next Episode (credits)
    '.watch-video--skip-content-button',        // Alternative skip button class
    '[data-uia="player-skip-credits"]'          // Skip Credits
  ];

  // Selectors for Crunchyroll skip buttons
  const CRUNCHYROLL_SELECTORS = [
    '[data-testid="skipIntroText"]',            // Skip Intro button
    '[data-testid="vilosSkipIntroContainer"]',  // Skip Intro container
    '.skip-intro-button',                        // Skip Intro class
    '[class*="skip-button"]',                    // Any skip button
    '[class*="skipIntro"]',                      // Skip intro variations
    '[data-testid="skipRecapText"]',            // Skip Recap
    '[data-testid="vilosSkipRecapContainer"]'   // Skip Recap container
  ];

  const ALL_SELECTORS = [...NETFLIX_SELECTORS, ...CRUNCHYROLL_SELECTORS];
  const COMBINED_SELECTOR = ALL_SELECTORS.join(', ');

  // Click any visible skip button
  function clickSkipButtons() {
    if (!isEnabled) return;

    const buttons = document.querySelectorAll(COMBINED_SELECTOR);
    buttons.forEach(button => {
      if (button.offsetParent !== null) { // Check if visible
        const identifier = button.getAttribute('data-uia') ||
                          button.getAttribute('data-testid') ||
                          button.className;
        console.log(LOG_PREFIX, 'Clicking:', identifier);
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
      const site = window.location.hostname.includes('netflix') ? 'Netflix' :
                   window.location.hostname.includes('crunchyroll') ? 'Crunchyroll' : 'Unknown';
      console.log(LOG_PREFIX, `Extension loaded on ${site}, watching for skip buttons`);
    } else {
      setTimeout(startObserving, 100);
    }
  }

  startObserving();
})();
