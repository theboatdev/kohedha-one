import { formatDate } from './date.js';

/**
 * The message a visitor sends us. Takes no name or phone, so it cannot leak them.
 * @param {Partial<import('./options.js').LeadEvent>} event
 * @param {{ ref?: string, plan?: number }} [request]
 */
export function requestMessage(event, { ref, plan } = {}) {
  return [
    'Hi Kohedha One, here is my event.',
    ref && `Reference: ${ref}`,
    event.kind && `Event: ${event.kind}`,
    event.area && `Area: ${event.area}`,
    event.date && `Date: ${formatDate(event.date)}`,
    event.size && `People: ${event.size}`,
    event.gates && `Gates: ${event.gates}`,
    plan && `Plan: ${plan}`,
  ]
    .filter(Boolean)
    .join('\n');
}

/** @param {string | undefined} number @param {string} text */
export function whatsappUrl(number, text) {
  const digits = (number ?? '').replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : null;
}
