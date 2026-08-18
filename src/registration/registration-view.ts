import { registrationFields, supportedCountries, type RegistrationErrors, type RegistrationFormModel, type RegistrationStatus } from './form-model.js';
import type { RegistrationViewPort } from './registration-form-controller.js';

const errorIds: Record<keyof RegistrationFormModel, string> = {
  firstName: 'first-name-error', lastName: 'last-name-error', email: 'email-error', password: 'password-error',
  age: 'age-error', country: 'country-error', acceptedTerms: 'terms-error'
};

export class RegistrationView implements RegistrationViewPort {
  private readonly form: HTMLFormElement;
  private readonly controls: Record<keyof RegistrationFormModel, HTMLInputElement | HTMLSelectElement>;
  private readonly status: HTMLElement;
  private readonly submitButton: HTMLButtonElement;

  public constructor(root: HTMLElement) {
    const form = root.querySelector<HTMLFormElement>('#registration-form');
    const status = root.querySelector<HTMLElement>('#form-status');
    const submitButton = root.querySelector<HTMLButtonElement>('#submit-button');
    if (!form || !status || !submitButton) throw new Error('Registration form is unavailable.');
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

  public get formElement(): HTMLFormElement { return this.form; }

  public readModel(): RegistrationFormModel {
    return {
      firstName: this.controls.firstName.value, lastName: this.controls.lastName.value, email: this.controls.email.value,
      password: this.controls.password.value, age: this.controls.age.value,
      country: this.controls.country.value as RegistrationFormModel['country'],
      acceptedTerms: (this.controls.acceptedTerms as HTMLInputElement).checked
    };
  }

  public renderErrors(errors: RegistrationErrors): void {
    for (const field of registrationFields) {
      const control = this.controls[field];
      const error = this.form.querySelector<HTMLElement>(`#${errorIds[field]}`);
      if (!error) continue;
      error.textContent = errors[field] ?? '';
      error.hidden = !errors[field];
      control.setAttribute('aria-invalid', String(Boolean(errors[field])));
      control.setAttribute('aria-describedby', errorIds[field]);
    }
  }

  public renderStatus(status: RegistrationStatus, message: string): void {
    this.status.dataset.status = status;
    this.status.textContent = message;
    this.status.hidden = !message;
    if (status === 'success') this.status.focus();
  }

  public clearForm(): void {
    this.form.reset();
    this.renderErrors({});
  }

  public focusField(field: keyof RegistrationFormModel): void { this.controls[field].focus(); }
  public setSubmitAvailable(available: boolean): void { this.submitButton.disabled = !available; }

  private requireControl(id: string): HTMLInputElement | HTMLSelectElement {
    const control = this.form.querySelector<HTMLInputElement | HTMLSelectElement>(`#${id}`);
    if (!control) throw new Error(`Registration control ${id} is unavailable.`);
    return control;
  }

  private ensureCountryOptions(): void {
    const country = this.controls.country as HTMLSelectElement;
    const existingValues = new Set(Array.from(country.options, (option) => option.value));
    for (const supportedCountry of supportedCountries) {
      if (!existingValues.has(supportedCountry)) country.add(new Option(supportedCountry, supportedCountry));
    }
  }
}