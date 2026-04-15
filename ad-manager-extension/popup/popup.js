/**
 * AdPush Manager - Popup Script
 * Handles tab navigation, form interactions, notifications, and UI state.
 */

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initAdForm();
  initFileUpload();
  initCountryTags();
  initNotifications();
  initBilling();
  initAccounts();
  loadState();
});

// ============================================================
// Tab Navigation
// ============================================================

function initTabs() {
  const tabs = document.querySelectorAll('.tab');
  const contents = document.querySelectorAll('.tab-content');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      tabs.forEach(t => t.classList.remove('active'));
      contents.forEach(c => c.classList.remove('active'));

      tab.classList.add('active');
      document.getElementById(target).classList.add('active');

      // Save active tab
      chrome.storage.local.set({ activeTab: target });
    });
  });

  // Notification bell shortcut
  document.getElementById('notif-bell').addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    contents.forEach(c => c.classList.remove('active'));

    document.querySelector('[data-tab="notifications"]').classList.add('active');
    document.getElementById('notifications').classList.add('active');
  });
}

// ============================================================
// Ad Creation Form
// ============================================================

function initAdForm() {
  const form = document.getElementById('ad-form');
  const successModal = document.getElementById('success-modal');
  const closeModalBtn = document.getElementById('close-modal');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const adData = {
      title: document.getElementById('ad-title').value,
      body: document.getElementById('ad-body').value,
      link: document.getElementById('ad-link').value,
      budget: document.getElementById('ad-budget').value,
      duration: document.getElementById('ad-duration').value,
      platforms: getSelectedPlatforms(),
      countries: getSelectedCountries(),
      audience: {
        ageMin: document.getElementById('age-min').value || 18,
        ageMax: document.getElementById('age-max').value || 55,
        interests: document.getElementById('interests').value
      },
      schedule: {
        startDate: document.getElementById('start-date').value,
        startTime: document.getElementById('start-time').value
      },
      createdAt: new Date().toISOString(),
      status: 'active'
    };

    // Save ad to storage
    chrome.storage.local.get({ ads: [] }, (result) => {
      const ads = result.ads;
      ads.push(adData);
      chrome.storage.local.set({ ads }, () => {
        // Show success modal
        successModal.classList.add('show');

        // Send to background for API calls
        chrome.runtime.sendMessage({
          action: 'publishAd',
          data: adData
        });
      });
    });
  });

  closeModalBtn.addEventListener('click', () => {
    successModal.classList.remove('show');
    form.reset();

    // Switch to dashboard
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelector('[data-tab="dashboard"]').classList.add('active');
    document.getElementById('dashboard').classList.add('active');
  });
}

function getSelectedPlatforms() {
  const checkboxes = document.querySelectorAll('input[name="platform"]:checked');
  return Array.from(checkboxes).map(cb => cb.value);
}

function getSelectedCountries() {
  const tags = document.querySelectorAll('#country-tags .tag');
  return Array.from(tags).map(tag => tag.textContent.trim().replace(/\s*\u00d7\s*$/, ''));
}

// ============================================================
// File Upload
// ============================================================

function initFileUpload() {
  const uploadArea = document.getElementById('file-upload-area');
  const fileInput = document.getElementById('ad-image');

  uploadArea.addEventListener('click', () => fileInput.click());

  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#6C5CE7';
  });

  uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = '#ddd';
  });

  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#ddd';
    if (e.dataTransfer.files.length) {
      fileInput.files = e.dataTransfer.files;
      showUploadedFile(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files.length) {
      showUploadedFile(fileInput.files[0]);
    }
  });
}

function showUploadedFile(file) {
  const uploadArea = document.getElementById('file-upload-area');
  uploadArea.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00b894" stroke-width="2">
      <circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-5"/>
    </svg>
    <span style="color: #00b894; font-weight: 500;">${file.name}</span>
    <span style="font-size: 10px; color: #b2bec3;">${(file.size / 1024).toFixed(1)} KB</span>
  `;
}

// ============================================================
// Country Tags
// ============================================================

function initCountryTags() {
  const countrySelect = document.getElementById('add-country');
  const tagsContainer = document.getElementById('country-tags');

  countrySelect.addEventListener('change', () => {
    const value = countrySelect.value;
    const text = countrySelect.options[countrySelect.selectedIndex].text;

    if (!value) return;

    // Check if already added
    const existing = tagsContainer.querySelectorAll('.tag-remove');
    for (const btn of existing) {
      if (btn.dataset.country === value) {
        countrySelect.value = '';
        return;
      }
    }

    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.innerHTML = `${text} <button class="tag-remove" data-country="${value}">&times;</button>`;
    tagsContainer.appendChild(tag);

    tag.querySelector('.tag-remove').addEventListener('click', () => tag.remove());

    countrySelect.value = '';
  });

  // Handle existing tag remove buttons
  tagsContainer.querySelectorAll('.tag-remove').forEach(btn => {
    btn.addEventListener('click', () => btn.parentElement.remove());
  });
}

// ============================================================
// Notifications
// ============================================================

function initNotifications() {
  // Filter buttons
  const filterBtns = document.querySelectorAll('.filter-btn');
  const notifItems = document.querySelectorAll('.notification-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      notifItems.forEach(item => {
        if (filter === 'all' || item.dataset.type === filter) {
          item.style.display = 'flex';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // Mark all read
  document.getElementById('mark-all-read').addEventListener('click', () => {
    notifItems.forEach(item => item.classList.remove('unread'));
    document.getElementById('notif-badge').style.display = 'none';
  });
}

// ============================================================
// Billing
// ============================================================

function initBilling() {
  const paymentModal = document.getElementById('payment-modal');
  const updateBtn = document.getElementById('update-payment');
  const cancelBtn = document.getElementById('cancel-payment');
  const paymentForm = document.getElementById('payment-form');

  updateBtn.addEventListener('click', () => paymentModal.classList.add('show'));
  cancelBtn.addEventListener('click', () => paymentModal.classList.remove('show'));

  paymentForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const last4 = document.getElementById('card-number').value.replace(/\s/g, '').slice(-4);
    const expiry = document.getElementById('card-exp').value;

    // Update displayed card
    document.querySelector('.card-number').textContent = `**** **** **** ${last4}`;
    document.querySelector('.card-expiry').textContent = `Expires ${expiry}`;

    // Save to storage
    chrome.storage.local.set({
      paymentMethod: { last4, expiry }
    });

    paymentModal.classList.remove('show');
    paymentForm.reset();
  });

  // Card number formatting
  document.getElementById('card-number').addEventListener('input', (e) => {
    let val = e.target.value.replace(/\s/g, '').replace(/\D/g, '');
    val = val.match(/.{1,4}/g)?.join(' ') || val;
    e.target.value = val;
  });

  // Expiry formatting
  document.getElementById('card-exp').addEventListener('input', (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length >= 2) {
      val = val.slice(0, 2) + '/' + val.slice(2, 4);
    }
    e.target.value = val;
  });
}

// ============================================================
// Accounts
// ============================================================

function initAccounts() {
  // Connect buttons
  document.querySelectorAll('.connect').forEach(btn => {
    btn.addEventListener('click', () => {
      const platform = btn.dataset.platform;
      simulateOAuthConnect(platform, btn);
    });
  });

  // Disconnect buttons
  document.querySelectorAll('.disconnect').forEach(btn => {
    btn.addEventListener('click', () => {
      const platform = btn.dataset.platform;
      disconnectPlatform(platform, btn);
    });
  });

  // Save API keys
  document.getElementById('save-api-keys').addEventListener('click', () => {
    const keys = {
      twitter: document.getElementById('twitter-api-key').value,
      meta: document.getElementById('meta-api-key').value,
      tiktok: document.getElementById('tiktok-api-key').value
    };

    chrome.storage.local.set({ apiKeys: keys }, () => {
      const btn = document.getElementById('save-api-keys');
      btn.textContent = 'Saved!';
      btn.style.background = '#00b894';
      setTimeout(() => {
        btn.textContent = 'Save API Keys';
        btn.style.background = '';
      }, 2000);
    });
  });
}

function simulateOAuthConnect(platform, btn) {
  // In production, this would open an OAuth popup via chrome.identity.launchWebAuthFlow
  btn.textContent = 'Connecting...';
  btn.disabled = true;

  setTimeout(() => {
    const card = btn.closest('.account-card');
    const status = card.querySelector('.account-status');
    status.textContent = `Connected as @your_${platform}`;
    status.className = 'account-status connected';

    btn.textContent = 'Disconnect';
    btn.className = 'btn btn-sm btn-outline disconnect';
    btn.disabled = false;

    btn.removeEventListener('click', arguments.callee);
    btn.addEventListener('click', () => disconnectPlatform(platform, btn));

    // Save connection state
    chrome.storage.local.get({ connections: {} }, (result) => {
      result.connections[platform] = true;
      chrome.storage.local.set({ connections: result.connections });
    });

    // Notify background
    chrome.runtime.sendMessage({
      action: 'platformConnected',
      platform
    });
  }, 1500);
}

function disconnectPlatform(platform, btn) {
  const card = btn.closest('.account-card');
  const status = card.querySelector('.account-status');
  status.textContent = 'Not connected';
  status.className = 'account-status not-connected';

  btn.textContent = 'Connect';
  btn.className = 'btn btn-sm btn-primary connect';

  btn.addEventListener('click', () => simulateOAuthConnect(platform, btn), { once: true });

  // Update storage
  chrome.storage.local.get({ connections: {} }, (result) => {
    result.connections[platform] = false;
    chrome.storage.local.set({ connections: result.connections });
  });
}

// ============================================================
// State Persistence
// ============================================================

function loadState() {
  chrome.storage.local.get(['activeTab', 'connections', 'paymentMethod'], (result) => {
    // Restore active tab
    if (result.activeTab) {
      const tab = document.querySelector(`[data-tab="${result.activeTab}"]`);
      if (tab) {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(result.activeTab).classList.add('active');
      }
    }

    // Restore payment method
    if (result.paymentMethod) {
      document.querySelector('.card-number').textContent = `**** **** **** ${result.paymentMethod.last4}`;
      document.querySelector('.card-expiry').textContent = `Expires ${result.paymentMethod.expiry}`;
    }
  });
}
