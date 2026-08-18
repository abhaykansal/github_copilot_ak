import { registrationFields, supportedCountries } from './form-model.js';
const errorIds = {
    firstName: 'first-name-error', lastName: 'last-name-error', email: 'email-error', password: 'password-error',
    age: 'age-error', country: 'country-error', acceptedTerms: 'terms-error'
};
export class RegistrationView {
    form;
    controls;
    status;
    submitButton;
    constructor(root) {
        const form = root.querySelector('#registration-form');
        const status = root.querySelector('#form-status');
        const submitButton = root.querySelector('#submit-button');
        if (!form || !status || !submitButton)
            throw new Error('Registration form is unavailable.');
        this.form = form;
        this.status = status;
        this.submitButton = submitButton;
        this.controls = {
            firstName: this.requireControl('first-name'), lastName: this.requireControl('last-name'), email: this.requireControl('email'),
            password: this.requireControl('password'), age: this.requireControl('age'), country: this.requireControl('country'),
            acceptedTerms: this.requireControl('accepted-terms')
        };
        this.ensureCountryOptions();
    }
    get formElement() { return this.form; }
    readModel() {
        return {
            firstName: this.controls.firstName.value, lastName: this.controls.lastName.value, email: this.controls.email.value,
            password: this.controls.password.value, age: this.controls.age.value,
            country: this.controls.country.value,
            acceptedTerms: this.controls.acceptedTerms.checked
        };
    }
    renderErrors(errors) {
        for (const field of registrationFields) {
            const control = this.controls[field];
            const error = this.form.querySelector(`#${errorIds[field]}`);
            if (!error)
                continue;
            error.textContent = errors[field] ?? '';
            error.hidden = !errors[field];
            control.setAttribute('aria-invalid', String(Boolean(errors[field])));
            control.setAttribute('aria-describedby', errorIds[field]);
        }
    }
    renderStatus(status, message) {
        this.status.dataset.status = status;
        this.status.textContent = message;
        this.status.hidden = !message;
        if (status === 'success')
            this.status.focus();
    }
    clearForm() {
        this.form.reset();
        this.renderErrors({});
    }
    focusField(field) { this.controls[field].focus(); }
    setSubmitAvailable(available) { this.submitButton.disabled = !available; }
    requireControl(id) {
        const control = this.form.querySelector(`#${id}`);
        if (!control)
            throw new Error(`Registration control ${id} is unavailable.`);
        return control;
    }
    ensureCountryOptions() {
        const country = this.controls.country;
        const existingValues = new Set(Array.from(country.options, (option) => option.value));
        for (const supportedCountry of supportedCountries) {
            if (!existingValues.has(supportedCountry))
                country.add(new Option(supportedCountry, supportedCountry));
        }
    }
}
