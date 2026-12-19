import type { LeadInput, LeadPayload } from '@/features/leads/schema';
import { normalizeLead } from '@/features/leads/schema';
import type { LeadRepository } from './repository';
export class SubmissionConflict extends Error {}
export interface LeadDependencies {
  repository: Pick<LeadRepository, 'find' | 'save'>;
  fingerprint: (v: string) => string;
  verify: (token: string) => Promise<void>;
  limitContact: (hash: string) => Promise<void>;
}
export async function submitLead(input: LeadInput, session: string | null, deps: LeadDependencies) {
  if (input.website) throw new SubmissionConflict('This enquiry could not be verified.');
  const payload = normalizeLead(input);
  const hash = deps.fingerprint(JSON.stringify(payload));
  const existing = await deps.repository.find(input.submissionId);
  if (existing) {
    if (existing.payload_hash !== hash)
      throw new SubmissionConflict('This submission has changed. Please start a new enquiry.');
    return { receipt: existing.receipt, id: existing.id, created: false };
  }
  await deps.verify(input.turnstileToken);
  const contacts = [payload.email, payload.phone].filter(Boolean);
  for (const contact of contacts) await deps.limitContact(deps.fingerprint(contact));
  const saved = await deps.repository.save(input.submissionId, hash, payload, session);
  if (saved.lead.payload_hash !== hash)
    throw new SubmissionConflict('This submission has changed. Please start a new enquiry.');
  return { receipt: saved.lead.receipt, id: saved.lead.id, created: saved.created };
}
export function telegramText(id: string, payload: LeadPayload) {
  return [
    `Ganga3D · New enquiry`,
    `Lead: ${id}`,
    `Type: ${payload.type}`,
    `Name: ${payload.name}`,
    payload.company ? `Company: ${payload.company}` : '',
    payload.email ? `Email: ${payload.email}` : '',
    payload.phone ? `Phone: ${payload.phone}` : '',
    payload.product ? `Product: ${payload.product}` : '',
    payload.service ? `Process: ${payload.service}` : '',
    payload.quantity ? `Quantity: ${payload.quantity}` : '',
    `Summary: ${payload.message.slice(0, 900)}`,
    `Attachments: ${payload.attachments.length} (private)`,
    `Source: ${payload.source}`,
  ]
    .filter(Boolean)
    .join('\n')
    .slice(0, 3500);
}
