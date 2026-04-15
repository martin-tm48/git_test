# How to Create a Chrome Extension

A step-by-step guide to building your first Chrome extension from scratch.

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Project Structure](#project-structure)
4. [Step 1: Create the Manifest](#step-1-create-the-manifest)
5. [Step 2: Add a Popup](#step-2-add-a-popup)
6. [Step 3: Add Styling](#step-3-add-styling)
7. [Step 4: Add Functionality](#step-4-add-functionality)
8. [Step 5: Add a Content Script (Optional)](#step-5-add-a-content-script-optional)
9. [Step 6: Add a Background Service Worker (Optional)](#step-6-add-a-background-service-worker-optional)
10. [Loading Your Extension in Chrome](#loading-your-extension-in-chrome)
11. [Debugging Tips](#debugging-tips)
12. [Publishing to the Chrome Web Store](#publishing-to-the-chrome-web-store)
13. [Resources](#resources)

---

## Overview

A Chrome extension is a small program that customizes your browsing experience. Extensions are built with standard web technologies -- HTML, CSS, and JavaScript -- and run inside the Chrome browser.

Chrome extensions use **Manifest V3** (the current standard). This guide covers Manifest V3 exclusively.

## Prerequisites

- Google Chrome browser installed
- A text editor (VS Code, Sublime Text, etc.)
- Basic knowledge of HTML, CSS, and JavaScript

## Project Structure

Here's what a typical Chrome extension looks like:

```
my-extension/
├── manifest.json        # Required: extension metadata and configuration
├── popup.html           # The popup UI that appears when you click the icon
├── popup.css            # Styles for the popup
├── popup.js             # JavaScript for the popup
├── content.js           # Script injected into web pages (optional)
├── background.js        # Background service worker (optional)
└── icons/
    ├── icon16.png       # 16x16 icon
    ├── icon48.png       # 48x48 icon
    └── icon128.png      # 128x128 icon
```

---

## Step 1: Create the Manifest

The `manifest.json` file is the heart of every Chrome extension. It tells Chrome everything it needs to know about your extension.

Create a file called `manifest.json`:

```json
{
  "manifest_version": 3,
  "name": "My First Extension",
  "version": "1.0",
  "description": "A simple Chrome extension tutorial",
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "permissions": [],
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

### Key fields explained:

| Field | Description |
|-------|-------------|
| `manifest_version` | Must be `3` for Manifest V3 |
| `name` | The name displayed in Chrome |
| `version` | Your extension's version number |
| `description` | A short description (max 132 characters) |
| `action` | Defines the toolbar icon behavior |
| `permissions` | APIs your extension needs access to |
| `icons` | Icons at different sizes |

---

## Step 2: Add a Popup

The popup is the small window that appears when a user clicks your extension icon.

Create `popup.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="popup.css">
  <title>My Extension</title>
</head>
<body>
  <div class="container">
    <h1>My First Extension</h1>
    <p id="status">Hello! Click the button below.</p>
    <button id="actionBtn">Do Something</button>
    <div id="result"></div>
  </div>
  <script src="popup.js"></script>
</body>
</html>
```

---

## Step 3: Add Styling

Create `popup.css`:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  width: 300px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f5f5f5;
}

.container {
  padding: 20px;
}

h1 {
  font-size: 18px;
  color: #333;
  margin-bottom: 12px;
}

p {
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
}

button {
  width: 100%;
  padding: 10px 16px;
  background-color: #4285f4;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

button:hover {
  background-color: #3367d6;
}

#result {
  margin-top: 16px;
  padding: 12px;
  background-color: white;
  border-radius: 6px;
  font-size: 13px;
  color: #333;
  display: none;
}
```

---

## Step 4: Add Functionality

Create `popup.js`:

```javascript
document.addEventListener('DOMContentLoaded', () => {
  const button = document.getElementById('actionBtn');
  const result = document.getElementById('result');
  const status = document.getElementById('status');

  button.addEventListener('click', () => {
    // Example: Get the current tab's URL
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const currentTab = tabs[0];
      result.style.display = 'block';
      result.textContent = `Current page: ${currentTab.title}`;
      status.textContent = 'Got it!';
    });
  });
});
```

If you use `chrome.tabs.query`, add the `"activeTab"` permission to your manifest:

```json
"permissions": ["activeTab"]
```

---

## Step 5: Add a Content Script (Optional)

Content scripts run in the context of web pages. They can read and modify the DOM of pages the user visits.

Create `content.js`:

```javascript
// This script runs on every page that matches the pattern in manifest.json
console.log('Content script loaded on:', window.location.href);

// Example: Highlight all links on the page
const links = document.querySelectorAll('a');
links.forEach(link => {
  link.style.backgroundColor = '#ffeb3b';
});
```

Add this to your `manifest.json` to inject it:

```json
"content_scripts": [
  {
    "matches": ["<all_urls>"],
    "js": ["content.js"]
  }
]
```

---

## Step 6: Add a Background Service Worker (Optional)

The background service worker handles events and runs independently of any web page.

Create `background.js`:

```javascript
// Runs when the extension is first installed
chrome.runtime.onInstalled.addListener(() => {
  console.log('Extension installed!');
});

// Example: Listen for messages from popup or content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'greeting') {
    sendResponse({ reply: 'Hello from background!' });
  }
});
```

Add this to your `manifest.json`:

```json
"background": {
  "service_worker": "background.js"
}
```

---

## Loading Your Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select your extension's folder
5. Your extension icon should appear in the toolbar

### After making changes:

- Click the **refresh icon** on your extension card at `chrome://extensions/`
- Or press `Ctrl+R` / `Cmd+R` on the extensions page

---

## Debugging Tips

### Popup
- Right-click your extension icon and select **Inspect popup** to open DevTools for the popup

### Content Scripts
- Open the regular page DevTools (`F12`) and check the **Console** tab -- content script logs appear there

### Background Service Worker
- Go to `chrome://extensions/`, find your extension, and click **Inspect views: service worker**

### Common issues:
- **Popup doesn't show**: Check that `default_popup` in manifest points to the correct file
- **Permission errors**: Make sure required permissions are listed in the manifest
- **Content script not running**: Verify the `matches` pattern is correct
- **Changes not reflecting**: Reload the extension at `chrome://extensions/`

---

## Publishing to the Chrome Web Store

1. **Create a developer account** at the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) (one-time $5 fee)
2. **Prepare your assets**:
   - Extension ZIP file (your entire extension folder, zipped)
   - Screenshots (1280x800 or 640x400)
   - Promotional images (optional)
   - Privacy policy (if your extension handles user data)
3. **Submit for review**: Upload the ZIP and fill in the listing details
4. **Wait for review**: Usually takes a few business days

---

## Useful Permissions Reference

| Permission | What it does |
|-----------|--------------|
| `activeTab` | Access the current tab when the user clicks the extension |
| `storage` | Store and retrieve data using `chrome.storage` |
| `tabs` | Access tab URLs and metadata |
| `notifications` | Show desktop notifications |
| `alarms` | Schedule periodic tasks |
| `contextMenus` | Add items to the right-click menu |
| `bookmarks` | Read and modify bookmarks |
| `history` | Access browsing history |

---

## Resources

- [Chrome Extensions Documentation](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 Migration Guide](https://developer.chrome.com/docs/extensions/develop/migrate)
- [Chrome Extensions Samples](https://github.com/GoogleChrome/chrome-extensions-samples)
- [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)

---

## Example Extension

Check the `example-extension/` folder in this repo for a complete working example you can load directly into Chrome.
