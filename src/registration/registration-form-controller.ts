import { emptyRegistrationForm, type RegistrationErrors, type RegistrationFormModel, type RegistrationStatus } from './form-model.js';
import { validateRegistration } from './registration-validator.js';

export interface RegistrationViewPort {
  readModel(): RegistrationFormModel;
  renderErrors(errors: RegistrationErrors): void;
  renderStatus(status: RegistrationStatus, message: string): void;
  clearForm(): void;
  focusField(field: keyof RegistrationFormModel): void;
  setSubmitAvailable(available: boolean): void;
}

export class RegistrationFormController {
  private model = emptyRegistrationForm();

  public constructor(private readonly view: RegistrationViewPort) {}

  public handleSubmit(event: { preventDefault(): void }): void {
    try {
      event.preventDefault();
      this.model = this.view.readModel();
      const errors = validateRegistration(this.model);
      this.view.renderErrors(errors);
      const firstInvalidField = Object.keys(errors)[0] as keyof RegistrationFormModel | undefined;
      if (firstInvalidField) {
        this.view.renderStatus('invalid', 'Please correct the highlighted fields.');
        this.view.focusField(firstInvalidField);
        return;
      }
      this.model = emptyRegistrationForm();
      this.view.clearForm();
      this.view.renderStatus('success', 'Registration successful!');
    } catch {
      try {
        this.view.setSubmitAvailable(false);
        this.view.renderStatus('unavailable', 'Registration is temporarily unavailable. Reload the page to try again.');
      } catch {
      }
    }
  }
}