# AdPush Manager - Chrome Extension

A Chrome extension for managing and pushing advertisements across multiple social media platforms (Twitter/X, Facebook, Instagram, TikTok) from a single interface.

## Features

- **Multi-Platform Ad Publishing** - Create an ad once and push it to Twitter/X, Facebook, Instagram, and TikTok simultaneously
- **Analytics Dashboard** - Track impressions, clicks, conversions, and spend across all platforms
- **Traffic by Country** - See where your audience is coming from with geographic breakdowns
- **Client Notifications** - Receive alerts when potential customers message you or interact with your ads
- **Lead Tracking** - Get notified when someone expresses interest in your products
- **Payment & Billing** - Manage your subscription and payment methods (Stripe integration)
- **Account Management** - Connect and manage all your social media accounts via OAuth
- **Campaign Management** - View, pause, and manage active ad campaigns
- **Target Audience Controls** - Set age ranges, interests, and target countries
- **Scheduling** - Schedule ads to go live at specific dates and times

## Installation (Development)

1. Clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked**
5. Select the `ad-manager-extension` directory
6. The AdPush icon will appear in your browser toolbar

## Project Structure

```
ad-manager-extension/
  manifest.json              # Extension configuration (Manifest V3)
  background/
    service-worker.js        # Background tasks: polling, notifications, API calls
  popup/
    popup.html               # Main UI with tabbed navigation
    popup.css                # Styles for all UI components
    popup.js                 # UI logic, form handling, state management
  icons/
    icon16.png               # Toolbar icon (16x16)
    icon48.png               # Extension page icon (48x48)
    icon128.png              # Chrome Web Store icon (128x128)
    generate-icons.html      # Helper to generate branded icons in-browser
```

## Configuration

### Connecting Social Media Accounts

1. Go to the **Accounts** tab in the extension popup
2. Click **Connect** next to each platform
3. Complete the OAuth authorization flow
4. Your account will show as connected

### API Keys

For full functionality, you need API credentials from each platform:

- **Twitter/X**: [Twitter Developer Portal](https://developer.twitter.com/)
- **Meta (Facebook/Instagram)**: [Meta for Developers](https://developers.facebook.com/)
- **TikTok**: [TikTok for Business](https://business-api.tiktok.com/)

Enter your API keys in the **Accounts** tab under "API Configuration".

### Payment Setup

The billing section supports Stripe for payment processing. To enable payments in production:

1. Create a [Stripe account](https://stripe.com/)
2. Add your Stripe publishable key to the extension configuration
3. Set up server-side payment processing endpoints

## Architecture

The extension uses Chrome's **Manifest V3** architecture:

- **Service Worker** (`background/service-worker.js`): Handles periodic polling for new leads/messages, budget alerts, and ad publishing API calls
- **Popup** (`popup/`): The main user interface with five tabs: Dashboard, Create Ad, Accounts, Messages, and Billing
- **Chrome Storage API**: Persists user settings, connected accounts, and ad data locally
- **Chrome Alarms API**: Schedules periodic checks for notifications and budget monitoring
- **Chrome Notifications API**: Delivers desktop notifications for new leads and alerts

## Production Considerations

To make this extension production-ready, you would need:

1. **Backend Server** - A server to securely handle OAuth token exchange and API calls
2. **Database** - Store campaign data, analytics, and user accounts
3. **Webhook Endpoints** - Receive real-time notifications from platforms
4. **Stripe Server Integration** - Handle payment processing server-side
5. **Content Security Policy** - Tighten CSP for production use
6. **Rate Limiting** - Respect each platform's API rate limits
7. **Error Handling** - Robust retry logic and error reporting

## License

MIT
