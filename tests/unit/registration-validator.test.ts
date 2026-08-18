import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyRegistrationForm, type RegistrationFormModel } from '../../src/registration/form-model.js';
import { validateRegistration } from '../../src/registration/registration-validator.js';

function validModel(): RegistrationFormModel {
  return { ...emptyRegistrationForm(), firstName: 'Ada', lastName: "O'Neil", email: 'ada@example.com', password: 'Secure123', age: '18', country: 'India', acceptedTerms: true };
}

test('validator accepts canonical valid input and age boundaries', () => {
  assert.deepEqual(validateRegistration(validModel()), {});
  assert.deepEqual(validateRegistration({ ...validModel(), age: '100' }), {});
});

test('validator aggregates required and field-rule errors in stable order', () => {
  const errors = validateRegistration(emptyRegistrationForm());
  assert.deepEqual(Object.keys(errors), ['firstName', 'lastName', 'email', 'password', 'age', 'country', 'acceptedTerms']);
  assert.match(errors.firstName ?? '', /First Name/);
  assert.match(errors.country ?? '', /Country/);
});

test('validator rejects invalid grammar and boundaries', () => {
  const errors = validateRegistration({ ...validModel(), firstName: 'A1', lastName: 'B', email: 'test@test.com@test.com', password: 'short', age: '101', country: '' });
  assert.ok(errors.firstName);
  assert.ok(errors.lastName);
  assert.ok(errors.email);
  assert.ok(errors.password);
  assert.ok(errors.age);
  assert.ok(errors.country);
});

test('validator rejects non-integer and below-range ages', () => {
  assert.ok(validateRegistration({ ...validModel(), age: '17' }).age);
  assert.ok(validateRegistration({ ...validModel(), age: '18.5' }).age);
});