import { registrationFields, supportedCountries, type RegistrationErrors, type RegistrationFormModel } from './form-model.js';

const namePattern = /^[\p{L}]+(?:[ '\u002D][\p{L}]+)*$/u;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegistration(model: RegistrationFormModel): RegistrationErrors {
  const errors: RegistrationErrors = {};
  const firstName = model.firstName.trim();
  const lastName = model.lastName.trim();
  const email = model.email.trim();
  const age = model.age.trim();

  if (!firstName) errors.firstName = 'First Name is required.';
  else if (firstName.length < 2) errors.firstName = 'First Name must contain at least 2 characters.';
  else if (!namePattern.test(firstName)) errors.firstName = 'First Name may contain only letters, spaces, apostrophes, and hyphens.';

  if (!lastName) errors.lastName = 'Last Name is required.';
  else if (lastName.length < 2) errors.lastName = 'Last Name must contain at least 2 characters.';
  else if (!namePattern.test(lastName)) errors.lastName = 'Last Name may contain only letters, spaces, apostrophes, and hyphens.';

  if (!email) errors.email = 'Email is required.';
  else if (email.split('@').length !== 2 || !emailPattern.test(email)) errors.email = 'Email must be a valid single email address.';

  if (!model.password) errors.password = 'Password is required.';
  else if (model.password.length < 8 || !/[A-Z]/.test(model.password) || !/[0-9]/.test(model.password)) {
    errors.password = 'Password must contain at least 8 characters, one uppercase letter, and one number.';
  }

  if (!age) errors.age = 'Age is required.';
  else if (!/^\d+$/.test(age) || Number(age) < 18 || Number(age) > 100) errors.age = 'Age must be an integer from 18 through 100.';

  if (!supportedCountries.includes(model.country as (typeof supportedCountries)[number])) {
    errors.country = 'Country must be selected from the supported countries.';
  }
  if (!model.acceptedTerms) errors.acceptedTerms = 'Terms & Conditions must be accepted.';

  return registrationFields.reduce<RegistrationErrors>((ordered, field) => {
    if (errors[field]) ordered[field] = errors[field];
    return ordered;
  }, {});
}