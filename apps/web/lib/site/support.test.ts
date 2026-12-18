import { describe, expect, it } from 'vitest';
import { contactLine, SUPPORT_CONTACT, whatsAppDigits } from './support';

// TEST FIXTURES ONLY: made-up contact details to check each branch. The real ones come
// from SUFFA (TODO(lead) in support.ts).
const none = { whatsApp: null, email: null, hours: null };

describe('SUPPORT_CONTACT', () => {
  it('holds no contact details until SUFFA gives them', () => {
    expect(SUPPORT_CONTACT).toEqual(none);
  });
});

describe('whatsAppDigits', () => {
  it('keeps only the digits', () => {
    expect(whatsAppDigits('+91 98765-43210')).toBe('919876543210');
  });

  it('is null when there are no digits', () => {
    expect(whatsAppDigits(null)).toBeNull();
    expect(whatsAppDigits('')).toBeNull();
    expect(whatsAppDigits(' + ')).toBeNull();
  });
});

describe('contactLine', () => {
  it('prefers WhatsApp, then email, then the form', () => {
    expect(contactLine({ ...none, whatsApp: '+1 555 0100', email: 'a@example.org' }, true)).toBe(
      'whatsApp',
    );
    expect(contactLine({ ...none, email: 'a@example.org' }, true)).toBe('email');
    expect(contactLine(none, true)).toBe('form');
  });

  it('ignores a WhatsApp number or email that is only spaces', () => {
    expect(contactLine({ ...none, whatsApp: ' ', email: ' ' }, true)).toBe('form');
  });

  it('is "pending" when SUFFA cannot be reached yet', () => {
    expect(contactLine(none, false)).toBe('pending');
  });
});
