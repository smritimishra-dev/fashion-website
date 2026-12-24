export const OPENING_HOURS = [
  { days: 'Monday to Friday', hours: '9:00 AM to 6:00 PM' },
  { days: 'Saturday', hours: '10:00 AM to 4:00 PM' },
  { days: 'Sunday', hours: 'By appointment only' },
] as const;

/** Sample details for the demo store. */
export const CONTACT_DETAILS = [
  { label: 'Address', value: '123 Fashion Street, Designer District, Mumbai, Maharashtra 400001' },
  { label: 'Phone', value: '+91 00000 00000' },
  { label: 'Email', value: 'hello@example.com' },
] as const;
