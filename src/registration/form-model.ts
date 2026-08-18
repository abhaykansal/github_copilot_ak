export const supportedCountries = ['India', 'United States', 'United Kingdom', 'Canada', 'Australia'] as const;

export type Country = (typeof supportedCountries)[number];

export interface RegistrationFormModel {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  age: string;
  country: Country | '';
  acceptedTerms: boolean;
}

export type RegistrationField = keyof RegistrationFormModel;
export type RegistrationErrors = Partial<Record<RegistrationField, string>>;
export type RegistrationStatus = 'idle' | 'invalid' | 'success' | 'unavailable';

export const registrationFields: RegistrationField[] = [
  'firstName',
  'lastName',
  'email',
  'password',
  'age',
  'country',
  'acceptedTerms'
];

export function emptyRegistrationForm(): RegistrationFormModel {
  return { firstName: '', lastName: '', email: '', password: '', age: '', country: '', acceptedTerms: false };
}