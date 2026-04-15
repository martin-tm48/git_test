/**
 * AdPush Manager - Background Service Worker
 * Handles ad publishing to platform APIs, periodic polling for notifications,
 * and alarm-based checks for campaign budgets and lead alerts.
 */

// ============================================================
// Installation & Setup
// ============================================================

chrome.runtime.onInstalled.addListener(() => {
  console.log('[AdPush] Extension installed');

  // Set default storage values
  chrome.storage.local.set({
    ads: [],
    connections: {
      twitter: false,
      facebook: false,
      instagram: false,
      tiktok: false
    },
    apiKeys: {
      twitter: '',
      meta: '',
      tiktok: ''
    },
    notifications: [],
    settings: {
      notificationsEnabled: true,
      pollIntervalMinutes: 5
    }
  });

  // Create periodic alarm for checking notifications / leads
  chrome.alarms.create('checkNotifications', { periodInMinutes: 5 });
  chrome.alarms.create('checkBudgets', { periodInMinutes: 15 });
});

// ============================================================
// Message Handling (from popup)
// ============================================================

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {
    case 'publishAd':
      handlePublishAd(message.data);
      sendResponse({ status: 'publishing' });
      break;

    case 'platformConnected':
      handlePlatformConnected(message.platform);
      sendResponse({ status: 'ok' });
      break;

    case 'getAnalytics':
      fetchAnalytics(message.platforms).then(data => sendResponse(data));
      return true; // async response

    default:
      sendResponse({ status: 'unknown_action' });
  }
});

// ============================================================
// Ad Publishing
// ============================================================

async function handlePublishAd(adData) {
  const { connections, apiKeys } = await getStorageData(['connections', 'apiKeys']);

  const results = {};

  for (const platform of adData.platforms) {
    if (!connections[platform]) {
      results[platform] = { success: false, error: 'Not connected' };
      continue;
    }

    try {
      results[platform] = await publishToPlatform(platform, adData, apiKeys);
    } catch (err) {
      results[platform] = { success: false, error: err.message };
    }
  }

  // Store publish results
  await addNotification({
    type: 'alerts',
    title: `Ad "${adData.title}" published`,
    body: formatPublishResults(results),
    time: new Date().toISOString()
  });

  // Show browser notification
  if (Object.values(results).some(r => r.success)) {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: '../icons/icon128.png',
      title: 'Ad Published!',
      message: `"${adData.title}" has been pushed to ${adData.platforms.length} platform(s).`
    });
  }

  return results;
}

/**
 * Publish ad to a specific platform.
 * In production, these would be real API calls to each platform's Ads API.
 */
async function publishToPlatform(platform, adData, apiKeys) {
  // Platform-specific API endpoints (placeholders)
  const endpoints = {
    twitter: 'https://api.twitter.com/2/tweets',
    facebook: 'https://graph.facebook.com/v18.0/act_{ad_account_id}/ads',
    instagram: 'https://graph.facebook.com/v18.0/act_{ad_account_id}/ads',
    tiktok: 'https://business-api.tiktok.com/open_api/v1.3/ad/create/'
  };

  const apiKeyMap = {
    twitter: apiKeys.twitter,
    facebook: apiKeys.meta,
    instagram: apiKeys.meta,
    tiktok: apiKeys.tiktok
  };

  const apiKey = apiKeyMap[platform];

  if (!apiKey) {
    // Simulate success for demo purposes when no API key is configured
    console.log(`[AdPush] Simulating publish to ${platform} (no API key configured)`);
    return { success: true, simulated: true, platform };
  }

  // In production, this would make the actual API call:
  //
  // const response = await fetch(endpoints[platform], {
  //   method: 'POST',
  //   headers: {
  //     'Authorization': `Bearer ${apiKey}`,
  //     'Content-Type': 'application/json'
  //   },
  //   body: JSON.stringify(buildPlatformPayload(platform, adData))
  // });
  //
  // if (!response.ok) throw new Error(`API error: ${response.status}`);
  // return { success: true, data: await response.json() };

  console.log(`[AdPush] Would publish to ${platform}:`, adData.title);
  return { success: true, simulated: true, platform };
}

function formatPublishResults(results) {
  return Object.entries(results)
    .map(([platform, result]) => {
      const status = result.success ? 'Published' : `Failed: ${result.error}`;
      return `${platform}: ${status}`;
    })
    .join(', ');
}

// ============================================================
// Platform Connection
// ============================================================

function handlePlatformConnected(platform) {
  console.log(`[AdPush] Platform connected: ${platform}`);

  // In production, this would:
  // 1. Store OAuth tokens securely
  // 2. Fetch the user's ad accounts
  // 3. Set up webhooks for lead notifications

  addNotification({
    type: 'alerts',
    title: `${capitalize(platform)} connected`,
    body: `Your ${capitalize(platform)} account has been linked. You can now push ads to this platform.`,
    time: new Date().toISOString()
  });
}

// ============================================================
// Analytics Fetching
// ============================================================

async function fetchAnalytics(platforms) {
  // In production, this would aggregate data from each platform's analytics API.
  // For now, return mock data.

  return {
    impressions: 124892,
    clicks: 8431,
    conversions: 342,
    spend: 2847,
    byPlatform: {
      twitter: { clicks: 3210, impressions: 45000, spend: 890 },
      facebook: { clicks: 2580, impressions: 38000, spend: 720 },
      instagram: { clicks: 1891, impressions: 28000, spend: 650 },
      tiktok: { clicks: 750, impressions: 13892, spend: 587 }
    },
    byCountry: {
      US: 34, GB: 18, KE: 12, NG: 9, IN: 8, DE: 6
    }
  };
}

// ============================================================
// Alarm Handlers (periodic checks)
// ============================================================

chrome.alarms.onAlarm.addListener((alarm) => {
  switch (alarm.name) {
    case 'checkNotifications':
      pollForLeadsAndMessages();
      break;
    case 'checkBudgets':
      checkCampaignBudgets();
      break;
  }
});

/**
 * Poll platform APIs for new leads and messages.
 * In production, this would call each platform's messaging/leads API.
 */
async function pollForLeadsAndMessages() {
  const { connections } = await getStorageData(['connections']);

  for (const [platform, connected] of Object.entries(connections)) {
    if (!connected) continue;

    // Placeholder: In production, fetch new messages/leads from the platform API
    console.log(`[AdPush] Polling ${platform} for new leads and messages...`);
  }
}

/**
 * Check if any active campaigns are approaching their budget limits.
 */
async function checkCampaignBudgets() {
  const { ads } = await getStorageData(['ads']);

  for (const ad of ads) {
    if (ad.status !== 'active') continue;

    // Placeholder: In production, check actual spend against budget
    console.log(`[AdPush] Checking budget for: ${ad.title}`);
  }
}

// ============================================================
// Notification Helpers
// ============================================================

async function addNotification(notification) {
  const { notifications } = await getStorageData(['notifications']);
  notifications.unshift(notification);

  // Keep only the latest 50 notifications
  if (notifications.length > 50) {
    notifications.length = 50;
  }

  await chrome.storage.local.set({ notifications });
}

// ============================================================
// Utility
// ============================================================

function getStorageData(keys) {
  return new Promise((resolve) => {
    chrome.storage.local.get(keys, resolve);
  });
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
