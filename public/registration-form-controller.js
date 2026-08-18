import { emptyRegistrationForm } from './form-model.js';
import { validateRegistration } from './registration-validator.js';
export class RegistrationFormController {
    view;
    model = emptyRegistrationForm();
    constructor(view) {
        this.view = view;
    }
    handleSubmit(event) {
        try {
            event.preventDefault();
            this.model = this.view.readModel();
            const errors = validateRegistration(this.model);
            this.view.renderErrors(errors);
            const firstInvalidField = Object.keys(errors)[0];
            if (firstInvalidField) {
                this.view.renderStatus('invalid', 'Please correct the highlighted fields.');
                this.view.focusField(firstInvalidField);
                return;
            }
            this.model = emptyRegistrationForm();
            this.view.clearForm();
            this.view.renderStatus('success', 'Registration successful!');
        }
        catch {
            try {
                this.view.setSubmitAvailable(false);
                this.view.renderStatus('unavailable', 'Registration is temporarily unavailable. Reload the page to try again.');
            }
            catch {
            }
        }
    }
}
