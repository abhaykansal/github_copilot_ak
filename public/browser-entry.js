import { mountRegistrationPage } from './registration-page.js';
const root = document.querySelector('#registration-page');
const submitButton = document.querySelector('#submit-button');
const status = document.querySelector('#form-status');
function showUnavailable() {
    if (submitButton)
        submitButton.disabled = true;
    if (status) {
        status.hidden = false;
        status.dataset.status = 'unavailable';
        status.textContent = 'Registration is temporarily unavailable. Reload the page to try again.';
    }
}
if (!root || !submitButton)
    showUnavailable();
else {
    try {
        mountRegistrationPage(root);
    }
    catch {
        showUnavailable();
    }
}
