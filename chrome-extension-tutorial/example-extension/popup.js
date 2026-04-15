document.addEventListener('DOMContentLoaded', () => {
  const button = document.getElementById('actionBtn');
  const result = document.getElementById('result');
  const status = document.getElementById('status');

  button.addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const currentTab = tabs[0];
      result.style.display = 'block';
      result.innerHTML = `
        <strong>Title:</strong> ${currentTab.title}<br>
        <strong>URL:</strong> ${currentTab.url}
      `;
      status.textContent = 'Here is your current tab info:';
    });
  });
});
