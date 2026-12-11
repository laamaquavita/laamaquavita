export interface EnquiryInput {
  name: string;
  phone: string;
  service: string;
  message: string;
}

export interface ValidationErrors {
  name?: string;
  phone?: string;
  service?: string;
  message?: string;
}

export interface ValidationResult {
  valid: boolean;
  sanitized: EnquiryInput;
  errors: ValidationErrors;
}

export const FIELD_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  phoneMinDigits: 10,
  phoneMaxDigits: 13,
  phoneInputMax: 20,
  serviceMax: 100,
  messageMin: 5,
  messageMax: 600,
} as const;

export const SERVICE_OPTIONS = [
  'Water Purifiers (Prolife / Matrix)',
  'Water Filters (Iron Removal / Softener / Turbidity)',
  'RO Plants (25 / 50 / 100 LPH)',
  'Water Treatment Plants',
  'Installation & Repair',
  'AMC & Maintenance / Filter Replacement',
  'Spares & General Enquiry',
] as const;

/**
 * Strips ASCII control characters and collapses excessive whitespace.
 */
export function sanitizeText(raw: string, maxLength: number): string {
  const withoutControl = raw.replace(/[\u0000-\u001F\u007F]/g, ' ');
  return withoutControl.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

/**
 * Normalizes a phone string into digits only for Indian/international validation.
 */
export function extractPhoneDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

/**
 * Validates and sanitizes enquiry form fields before building a WhatsApp URL.
 */
export function validateEnquiry(input: EnquiryInput): ValidationResult {
  const name = sanitizeText(input.name ?? '', FIELD_LIMITS.nameMax);
  const phoneRaw = sanitizeText(input.phone ?? '', FIELD_LIMITS.phoneInputMax);
  const service = sanitizeText(input.service ?? '', FIELD_LIMITS.serviceMax);
  const message = sanitizeText(input.message ?? '', FIELD_LIMITS.messageMax);

  const errors: ValidationErrors = {};

  if (name.length < FIELD_LIMITS.nameMin) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const digits = extractPhoneDigits(phoneRaw);
  const validIndian10 = digits.length === 10 && /^[6-9]\d{9}$/.test(digits);
  const validWith91 = digits.length === 12 && /^91[6-9]\d{9}$/.test(digits);
  const validWith0 = digits.length === 11 && /^0[6-9]\d{9}$/.test(digits);

  if (!(validIndian10 || validWith91 || validWith0)) {
    errors.phone = 'Please enter a valid 10-digit Indian phone number (with or without +91).';
  }

  if (!service) {
    errors.service = 'Please select the product or service you need.';
  }

  if (message.length < FIELD_LIMITS.messageMin) {
    errors.message = 'Please add a short message describing your requirement (at least 5 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    sanitized: {
      name,
      phone: phoneRaw,
      service,
      message,
    },
    errors,
  };
}

/**
 * Builds a properly URL-encoded WhatsApp click-to-chat URL with the sanitized enquiry.
 */
export function buildWhatsAppEnquiryUrl(
  whatsappDigits: string,
  sanitized: EnquiryInput
): string {
  const cleanDigits = whatsappDigits.replace(/\D/g, '');
  const lines = [
    'Hello LAAM AQUA VITA,',
    `Name: ${sanitized.name}`,
    `Phone: ${sanitized.phone}`,
    `Service Needed: ${sanitized.service}`,
    `Message: ${sanitized.message}`,
  ];
  const encodedText = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${cleanDigits}?text=${encodedText}`;
}
