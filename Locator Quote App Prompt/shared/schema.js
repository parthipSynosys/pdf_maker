// zod schema for a quote request, shared by the form and the server.
import { z } from 'zod';

const money = z.coerce.number({ invalid_type_error: 'must be a number' }).min(0, 'cannot be negative').max(10_000_000);
const qty = z.coerce.number({ invalid_type_error: 'must be a number' }).int('must be a whole number').min(0).max(100_000);
const text = (max = 200) => z.string().trim().max(max).optional().default('');

export const deviceRowSchema = z.object({
  model: z.string().min(1, 'choose a device model'),
  qty,
  unitPrice: money,
});

export const addonRowSchema = z.object({
  itemId: z.string().min(1),
  description: text(300),
  qty,
  unitPrice: money,
  recurring: z.boolean().optional().default(false),
});

export const quoteInputSchema = z.object({
  packageId: z.string().min(1),
  clientName: z.string().trim().min(1, 'Client name is required').max(200),
  contactTitle: z.enum(['Mr.', 'Ms.']).default('Mr.'),
  contactName: text(120),
  preparedBy: text(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
  vehicles: qty.refine((n) => n >= 1, 'at least 1 vehicle'),
  devices: z.array(deviceRowSchema).max(50).default([]),
  swPrice: money,
  renewalPrice: money,
  addons: z.array(addonRowSchema).max(100).default([]),
  // ASATEEL only: "Include LOCATOR Lite software" (adds the subscription row) and the ASATEEL renewal per vehicle
  includeSoftware: z.boolean().optional().default(false),
  asateelRenewal: money.optional(),
  initials: z.string().trim().min(1, 'initials are required').max(12).regex(/^[A-Za-z0-9]+$/, 'initials: letters and digits only'),
  // internal, saved to the log only
  region: text(),
  source: text(),
  contactNumber: text(60),
  contactEmail: z.union([z.literal(''), z.string().trim().email('invalid email')]).optional().default(''),
});

export const quoteRequestSchema = quoteInputSchema.extend({
  confirmWarnings: z.boolean().optional().default(false),
});

/** Flattens zod issues into readable strings. */
export function describeIssues(error) {
  return error.issues.map((i) => `${i.path.join('.') || 'input'}: ${i.message}`);
}
