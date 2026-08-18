import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyRegistrationForm, type RegistrationErrors, type RegistrationFormModel, type RegistrationStatus } from '../../src/registration/form-model.js';
import { RegistrationFormController, type RegistrationViewPort } from '../../src/registration/registration-form-controller.js';

class FakeView implements RegistrationViewPort {
  model: RegistrationFormModel = emptyRegistrationForm();
  errors: RegistrationErrors = {};
  status: { state: RegistrationStatus; message: string } = { state: 'idle', message: '' };
  focusedField: keyof RegistrationFormModel | undefined;
  submitAvailable = true;
  readThrows = false;

  readModel(): RegistrationFormModel { if (this.readThrows) throw new Error('controlled failure'); return this.model; }
  renderErrors(errors: RegistrationErrors): void { this.errors = errors; }
  renderStatus(state: RegistrationStatus, message: string): void { this.status = { state, message }; }
  clearForm(): void { this.model = emptyRegistrationForm(); }
  focusField(field: keyof RegistrationFormModel): void { this.focusedField = field; }
  setSubmitAvailable(available: boolean): void { this.submitAvailable = available; }
}

function submitEvent(onPreventDefault: () => void = () => {}): { preventDefault(): void } {
  return { preventDefault: onPreventDefault };
}

test('controller retains values, renders all errors, and focuses the first invalid field', () => {
  const view = new FakeView();
  view.model = { ...view.model, firstName: 'A', lastName: 'Valid', email: 'valid@example.com', password: 'Secure123', age: '25', country: 'India', acceptedTerms: true };
  let prevented = false;
  new RegistrationFormController(view).handleSubmit(submitEvent(() => { prevented = true; }));
  assert.equal(prevented, true);
  assert.equal(view.model.firstName, 'A');
  assert.ok(view.errors.firstName);
  assert.equal(view.status.state, 'invalid');
  assert.equal(view.focusedField, 'firstName');
});

test('controller clears all controls and reports exact success after correction', () => {
  const view = new FakeView();
  const controller = new RegistrationFormController(view);
  view.model = { ...view.model, firstName: 'A', lastName: 'Valid', email: 'valid@example.com', password: 'Secure123', age: '25', country: 'India', acceptedTerms: true };
  controller.handleSubmit(submitEvent());
  view.model.firstName = 'Ada';
  controller.handleSubmit(submitEvent());
  assert.deepEqual(view.model, emptyRegistrationForm());
  assert.deepEqual(view.status, { state: 'success', message: 'Registration successful!' });
});

test('controller disables submission and exposes only generic recovery on failure', () => {
  const view = new FakeView();
  view.readThrows = true;
  new RegistrationFormController(view).handleSubmit(submitEvent());
  assert.equal(view.submitAvailable, false);
  assert.equal(view.status.state, 'unavailable');
  assert.equal(view.status.message, 'Registration is temporarily unavailable. Reload the page to try again.');
});

test('controller contains failures while rendering the recovery state', () => {
  const view = new FakeView();
  view.readThrows = true;
  view.renderStatus = () => { throw new Error('controlled view failure'); };

  assert.doesNotThrow(() => new RegistrationFormController(view).handleSubmit(submitEvent()));
  assert.equal(view.submitAvailable, false);
});