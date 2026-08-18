import { RegistrationFormController } from './registration-form-controller.js';
import { RegistrationView } from './registration-view.js';
export function mountRegistrationPage(root) {
    const view = new RegistrationView(root);
    const controller = new RegistrationFormController(view);
    root.querySelector('#submit-button')?.addEventListener('click', controller.handleSubmit.bind(controller));
}
