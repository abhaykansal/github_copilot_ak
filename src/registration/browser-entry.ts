import { mountRegistrationPage } from './registration-page.js';

const root = document.querySelector<HTMLElement>('#registration-page');
const submitButton = document.querySelector<HTMLButtonElement>('#submit-button');
const status = document.querySelector<HTMLElement>('#form-status');

function showUnavailable(): void {
  if (submitButton) submitButton.disabled = true;
  if (status) {
    status.hidden = false;
    status.dataset.status = 'unavailable';
    status.textContent = 'Registration is temporarily unavailable. Reload the page to try again.';
  }
}

if (!root || !submitButton) showUnavailable();
else {
  try { mountRegistrationPage(root); }
  catch { showUnavailable(); }
}