import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppEnquiryUrl,
  sanitizeText,
  validateEnquiry,
  FIELD_LIMITS,
} from './enquiry';

test('sanitizeText strips control characters and trims to limit', () => {
  const dirty = '  Hello\u0000\u0007   World\n\tTest  ';
  assert.equal(sanitizeText(dirty, 50), 'Hello World Test');
  assert.equal(sanitizeText('a'.repeat(120), FIELD_LIMITS.nameMax).length, FIELD_LIMITS.nameMax);
});

test('validateEnquiry rejects empty or invalid fields', () => {
  const empty = validateEnquiry({ name: '', phone: '', service: '', message: '' });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.phone);
  assert.ok(empty.errors.service);
  assert.ok(empty.errors.message);

  const badPhone = validateEnquiry({
    name: 'Ameen',
    phone: '12345',
    service: 'RO Plants (25 / 50 / 100 LPH)',
    message: 'Need pricing for 50 LPH.',
  });
  assert.equal(badPhone.valid, false);
  assert.ok(badPhone.errors.phone);
  assert.equal(badPhone.errors.name, undefined);
});

test('validateEnquiry accepts valid 10-digit and +91 Indian numbers', () => {
  const tenDigit = validateEnquiry({
    name: 'Nadia Karim',
    phone: '9847358880',
    service: 'Water Purifiers (Prolife / Matrix)',
    message: 'Looking for home purifier installation in Pallimukku.',
  });
  assert.equal(tenDigit.valid, true);

  const withPrefix = validateEnquiry({
    name: 'Nadia Karim',
    phone: '+91 98473 58881',
    service: 'Installation & Repair',
    message: 'Filter service required.',
  });
  assert.equal(withPrefix.valid, true);
});

test('buildWhatsAppEnquiryUrl encodes message safely for wa.me', () => {
  const url = buildWhatsAppEnquiryUrl('919847358880', {
    name: 'Ameen & Co',
    phone: '+91 9847012345',
    service: 'RO Plants (25 / 50 / 100 LPH)',
    message: 'Need 50 LPH plant details? Please call.',
  });
  assert.ok(url.startsWith('https://wa.me/919847358880?text='));
  assert.ok(!url.includes(' '));
  assert.ok(url.includes(encodeURIComponent('Ameen & Co')));
  assert.ok(url.includes(encodeURIComponent('RO Plants (25 / 50 / 100 LPH)')));
});
