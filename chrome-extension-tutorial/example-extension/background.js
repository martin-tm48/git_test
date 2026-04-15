// Background service worker
// Runs when the extension is installed or updated

chrome.runtime.onInstalled.addListener(() => {
  console.log('My First Extension installed!');
});

// Listen for messages from popup or content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'greeting') {
    sendResponse({ reply: 'Hello from background!' });
  }
});
