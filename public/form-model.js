export const supportedCountries = ['India', 'United States', 'United Kingdom', 'Canada', 'Australia'];
export const registrationFields = [
    'firstName',
    'lastName',
    'email',
    'password',
    'age',
    'country',
    'acceptedTerms'
];
export function emptyRegistrationForm() {
    return { firstName: '', lastName: '', email: '', password: '', age: '', country: '', acceptedTerms: false };
}
