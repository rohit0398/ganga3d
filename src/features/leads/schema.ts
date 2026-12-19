import { z } from 'zod';
import { parsePhoneNumberFromString } from 'libphonenumber-js/min';
import { products, services } from '@/content/catalog';

const optionalText = (max: number) => z.string().trim().max(max).default('');
export const leadSchema = z
  .object({
    submissionId: z.uuid(),
    type: z.enum(['contact', 'printing', 'equipment', 'materials', 'lab-setup']),
    name: z.string().trim().min(2, 'Please enter your name.').max(100),
    email: z.union([z.email('Please enter a valid email.'), z.literal('')]).default(''),
    phone: optionalText(40).refine(
      (value) => !value || Boolean(parsePhoneNumberFromString(value, 'IN')?.isValid()),
      'Please enter a valid phone number with country code.',
    ),
    company: optionalText(150),
    message: z
      .string()
      .trim()
      .min(10, 'Please add a little more detail (at least 10 characters).')
      .max(3000),
    service: z.enum(['', 'fdm', 'sla', 'sls', 'mjp', 'help']).default(''),
    material: z.enum(['', 'help', 'thermoplastic', 'resin', 'nylon', 'wax']).default(''),
    quantity: z.union([z.literal(''), z.coerce.number().int().min(1).max(100000)]).default(''),
    product: optionalText(80).refine(
      (value) => !value || products.some((p) => p.slug === value),
      'Select a listed product.',
    ),
    requiredDate: z.union([z.literal(''), z.iso.date()]).default(''),
    consent: z.literal(true, { error: 'Please acknowledge the privacy notice.' }),
    source: z
      .enum(['contact', 'quote', 'homepage', 'gallery', 'service', 'product', 'study'])
      .default('quote'),
    campaign: z
      .object({ source: optionalText(80), medium: optionalText(80), campaign: optionalText(100) })
      .strict()
      .optional(),
    attachments: z.array(z.uuid()).max(3).default([]),
    turnstileToken: z.string().max(2048).default(''),
    website: z.string().max(200).default(''),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (!data.email && !data.phone)
      ctx.addIssue({
        code: 'custom',
        path: ['email'],
        message: 'Add an email address or phone number so we can reply.',
      });
    if (data.type !== 'contact' && data.message.length < 20)
      ctx.addIssue({
        code: 'custom',
        path: ['message'],
        message: 'Please describe your requirement in at least 20 characters.',
      });
    if (data.requiredDate && data.requiredDate < new Date().toISOString().slice(0, 10))
      ctx.addIssue({
        code: 'custom',
        path: ['requiredDate'],
        message: 'Please choose today or a future date.',
      });
    if (data.service && !services.some((s) => s.slug === data.service) && data.service !== 'help')
      ctx.addIssue({ code: 'custom', path: ['service'], message: 'Select a listed service.' });
    if (new Set(data.attachments).size !== data.attachments.length)
      ctx.addIssue({ code: 'custom', path: ['attachments'], message: 'Duplicate attachment.' });
  });
export type LeadInput = z.infer<typeof leadSchema>;
export type LeadPayload = Omit<LeadInput, 'submissionId' | 'turnstileToken' | 'website'> & {
  policyVersion: string;
};
export function normalizeLead(input: LeadInput): LeadPayload {
  const { submissionId: _, turnstileToken: __, website: ___, ...fields } = input;
  void _;
  void __;
  void ___;
  return {
    ...fields,
    email: fields.email.toLowerCase(),
    phone: fields.phone ? parsePhoneNumberFromString(fields.phone, 'IN')!.number : '',
    policyVersion: '2026-12-18',
  };
}
