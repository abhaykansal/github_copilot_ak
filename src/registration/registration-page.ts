import { RegistrationFormController } from './registration-form-controller.js';
import { RegistrationView } from './registration-view.js';

export function mountRegistrationPage(root: HTMLElement): void {
  const view = new RegistrationView(root);
  const controller = new RegistrationFormController(view);
  root.querySelector<HTMLButtonElement>('#submit-button')?.addEventListener('click', controller.handleSubmit.bind(controller));
}