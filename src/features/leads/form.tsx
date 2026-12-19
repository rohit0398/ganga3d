'use client';
import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Paperclip, CheckCircle2 } from 'lucide-react';
import { leadSchema } from './schema';
import { products, services } from '@/content/catalog';
import { safeTrack } from '@/components/site/analytics';
import { useHydrated } from '@/lib/use-hydrated';

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: Record<string, unknown>) => string;
      reset: (id: string) => void;
      remove: (id: string) => void;
    };
  }
}
type Fields = Record<string, string[] | undefined>;
type Props = {
  kind?: 'contact' | 'quote';
  initial?: { type?: string; service?: string; product?: string; source?: string };
  siteKey?: string;
  localPreview?: boolean;
  uploads?: boolean;
};
export function LeadForm({
  kind = 'contact',
  initial = {},
  siteKey = '',
  localPreview = false,
  uploads = false,
}: Props) {
  const hydrated = useHydrated();
  const [type, setType] = useState(initial.type || 'printing');
  const [busy, setBusy] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [fields, setFields] = useState<Fields>({});
  const [ready, setReady] = useState(false);
  const [files, setFiles] = useState<{ id: string; name: string }[]>([]);
  const [localSuccess, setLocalSuccess] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const token = useRef('');
  const submission = useRef({ id: '', signature: '' });
  const started = useRef(false);
  const router = useRouter();
  useEffect(() => {
    if (!ready || !siteKey || !widget.current || !window.turnstile) return;
    widgetId.current = window.turnstile.render(widget.current, {
      sitekey: siteKey,
      action: 'lead',
      theme: 'light',
      callback: (value: string) => {
        token.current = value;
      },
      'expired-callback': () => {
        token.current = '';
      },
      'error-callback': () => {
        token.current = '';
        setMessage('The security check could not load. Please try again, or call the team.');
      },
    });
    return () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
    };
  }, [ready, siteKey]);
  function resetToken() {
    token.current = '';
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }
  function errorText(name: string) {
    return fields[name]?.[0];
  }
  function inputProps(name: string) {
    return {
      name,
      id: `${kind}-${name}`,
      'aria-invalid': Boolean(errorText(name)),
      'aria-describedby': errorText(name) ? `${kind}-${name}-error` : undefined,
    };
  }
  function error(name: string) {
    return errorText(name) ? (
      <span id={`${kind}-${name}-error`} className="field-error">
        {errorText(name)}
      </span>
    ) : null;
  }
  function trackStart() {
    if (!started.current) {
      started.current = true;
      safeTrack('lead_form_start', { type: kind });
    }
  }
  async function uploadFile(file: File) {
    setMessage('');
    if (files.length >= 3) {
      setMessage('You can attach up to three files.');
      return;
    }
    if (file.size > 26214400 || !file.size || !/\.(stl|step|stp|3mf|pdf)$/i.test(file.name)) {
      setMessage('Choose an STL, STEP, 3MF or PDF file up to 25 MB.');
      return;
    }
    if (!token.current) {
      setMessage('Complete the security check before attaching a file.');
      return;
    }
    setUploadBusy(true);
    try {
      const response = await fetch('/api/uploads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: file.name, size: file.size, turnstileToken: token.current }),
      });
      resetToken();
      const prepared = await response.json();
      if (!response.ok) throw new Error(prepared.error || 'The file could not be uploaded.');
      const data = new FormData();
      for (const [key, value] of Object.entries(prepared.fields)) data.append(key, String(value));
      data.append('file', file);
      const upload = await fetch(prepared.url, { method: 'POST', body: data });
      if (!upload.ok)
        throw new Error(
          'The upload could not finish. Try again or send the enquiry without a file.',
        );
      const finalized = await fetch('/api/uploads/finalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: prepared.id }),
      });
      const result = await finalized.json();
      if (!finalized.ok) throw new Error(result.error || 'The file could not be verified.');
      setFiles((current) => [...current, result]);
      setMessage('File attached. Complete the refreshed security check before submitting.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The file could not be uploaded.');
    } finally {
      setUploadBusy(false);
    }
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || uploadBusy) return;
    setMessage('');
    setFields({});
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) || '').trim();
    const campaignParams = new URLSearchParams(window.location.search);
    const clean = (v: string | null, max: number) =>
      (v || '').replace(/[^a-zA-Z0-9 _.-]/g, '').slice(0, max);
    const campaign = {
      source: clean(campaignParams.get('utm_source'), 80),
      medium: clean(campaignParams.get('utm_medium'), 80),
      campaign: clean(campaignParams.get('utm_campaign'), 100),
    };
    const payload = {
      type: kind === 'contact' ? 'contact' : type,
      name: value('name'),
      email: value('email'),
      phone: value('phone'),
      company: value('company'),
      message: value('message'),
      service: value('service'),
      material: value('material'),
      quantity: value('quantity'),
      product: value('product'),
      requiredDate: value('requiredDate'),
      consent: data.get('consent') === 'on',
      source: initial.source || (kind === 'contact' ? 'contact' : 'quote'),
      campaign,
      attachments: files.map((f) => f.id),
      website: value('website'),
    };
    const signature = JSON.stringify(payload);
    if (submission.current.signature !== signature)
      submission.current = { id: crypto.randomUUID(), signature };
    const parsed = leadSchema.safeParse({
      ...payload,
      submissionId: submission.current.id,
      turnstileToken: token.current,
    });
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      setFields(errors);
      const first = Object.keys(errors)[0];
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (!localPreview && !token.current) {
      setMessage('Please complete the security check before submitting.');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const result = await response.json();
      resetToken();
      if (!response.ok) {
        if (result.fields) setFields(result.fields);
        if (result.conflict) submission.current = { id: '', signature: '' };
        const retry = response.headers.get('Retry-After');
        throw new Error(
          `${result.error || 'Please try again.'}${response.status === 429 && retry ? ` Try again in ${retry} seconds.` : ''}`,
        );
      }
      if (!result.received || !result.receipt)
        throw new Error('We could not confirm receipt. Please try again.');
      safeTrack('lead_submit_success', { type: parsed.data.type });
      if (result.local) setLocalSuccess(true);
      else router.push('/thank-you');
    } catch (e) {
      setMessage(
        e instanceof Error
          ? e.message
          : 'The connection was interrupted. Your details are still here; please try again.',
      );
      safeTrack('lead_submit_error', { type: kind });
    } finally {
      setBusy(false);
    }
  }
  if (localSuccess)
    return (
      <div className="form-message" role="status">
        <CheckCircle2 size={28} />
        <h3>Local test enquiry saved.</h3>
        <p>
          Your submission was saved on this device for testing. No Telegram notification was sent.
        </p>
        <button
          className="text-link"
          onClick={() => {
            setLocalSuccess(false);
            submission.current = { id: '', signature: '' };
          }}
        >
          Start another enquiry
        </button>
      </div>
    );
  const unavailable = !localPreview && !siteKey;
  return (
    <>
      {siteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          onReady={() => setReady(true)}
          onError={() =>
            setMessage('The security check is unavailable. Please call or email the team.')
          }
          strategy="afterInteractive"
        />
      )}
      <form ref={form} className="lead-form" noValidate onSubmit={submit} onFocus={trackStart}>
        {localPreview && (
          <p className="form-message">Local preview · enquiries are saved on this device only.</p>
        )}
        {unavailable && (
          <p className="form-message">
            Online enquiries are being connected. Please call{' '}
            <a href="tel:+917837218919">+91 78372 18919</a> or{' '}
            <a href="mailto:printofy3d@gmail.com">email the team</a>.
          </p>
        )}
        <div className="honeypot" aria-hidden="true">
          <label>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <div className="form-grid">
          {kind === 'quote' && (
            <div className="field field-full">
              <label htmlFor={`${kind}-type`}>What can we help with?</label>
              <select
                {...inputProps('type')}
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="printing">3D printing a part or model</option>
                <option value="equipment">Printer or scanner enquiry</option>
                <option value="materials">Filaments or resins</option>
                <option value="lab-setup">A complete printing setup</option>
              </select>
              {error('type')}
            </div>
          )}
          <div className="field">
            <label htmlFor={`${kind}-name`}>Your name *</label>
            <input {...inputProps('name')} autoComplete="name" maxLength={100} required />
            {error('name')}
          </div>
          <div className="field">
            <label htmlFor={`${kind}-company`}>
              Company <span className="optional">(optional)</span>
            </label>
            <input {...inputProps('company')} autoComplete="organization" maxLength={150} />
            {error('company')}
          </div>
          <div className="field">
            <label htmlFor={`${kind}-email`}>Email address</label>
            <input {...inputProps('email')} type="email" autoComplete="email" maxLength={254} />
            {error('email')}
          </div>
          <div className="field">
            <label htmlFor={`${kind}-phone`}>Phone number</label>
            <input
              {...inputProps('phone')}
              type="tel"
              autoComplete="tel"
              maxLength={40}
              placeholder="+91"
            />
            {error('phone')}
          </div>
          <p className="fine-print field-full">
            Please add an email address or phone number so we can reply.
          </p>
          {kind === 'quote' && type === 'printing' && (
            <>
              <div className="field">
                <label htmlFor={`${kind}-service`}>Printing process</label>
                <select {...inputProps('service')} defaultValue={initial.service || 'help'}>
                  <option value="help">Help me choose</option>
                  {services.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.name}
                    </option>
                  ))}
                </select>
                {error('service')}
              </div>
              <div className="field">
                <label htmlFor={`${kind}-material`}>Material preference</label>
                <select {...inputProps('material')} defaultValue="help">
                  <option value="help">Help me choose</option>
                  <option value="thermoplastic">Thermoplastic / filament</option>
                  <option value="resin">Resin</option>
                  <option value="nylon">Nylon</option>
                  <option value="wax">Wax</option>
                </select>
                {error('material')}
              </div>
              <div className="field">
                <label htmlFor={`${kind}-quantity`}>
                  Quantity <span className="optional">(optional)</span>
                </label>
                <input {...inputProps('quantity')} type="number" min={1} max={100000} step={1} />
                {error('quantity')}
              </div>
              <div className="field">
                <label htmlFor={`${kind}-requiredDate`}>
                  Preferred date <span className="optional">(optional)</span>
                </label>
                <input {...inputProps('requiredDate')} type="date" />
                {error('requiredDate')}
              </div>
            </>
          )}
          {kind === 'quote' && type === 'equipment' && (
            <div className="field field-full">
              <label htmlFor={`${kind}-product`}>Product of interest</label>
              <select {...inputProps('product')} defaultValue={initial.product || ''}>
                <option value="">Please advise me</option>
                {products.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
              {error('product')}
            </div>
          )}
          <div className="field field-full">
            <label htmlFor={`${kind}-message`}>
              {kind === 'quote' ? 'Tell us about your requirement *' : 'How can we help? *'}
            </label>
            <textarea
              {...inputProps('message')}
              required
              maxLength={3000}
              rows={5}
              placeholder={
                kind === 'quote'
                  ? 'What are you making? Include dimensions, use, quantity and any finish requirements.'
                  : 'Tell us a little about what you have in mind.'
              }
            />
            {error('message')}
          </div>
          {kind === 'quote' && uploads && (
            <div className="field field-full">
              <label htmlFor="quote-file">
                <Paperclip size={15} /> Attach a drawing or model{' '}
                <span className="optional">(optional)</span>
              </label>
              <input
                type="file"
                id="quote-file"
                accept=".stl,.step,.stp,.3mf,.pdf"
                disabled={uploadBusy || busy || files.length >= 3}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void uploadFile(file);
                  e.target.value = '';
                }}
              />
              <p className="fine-print">
                Up to 3 files, 25 MB each. STL, STEP, 3MF or PDF. Files are private and checked
                before attachment.
              </p>
              {uploadBusy && <p role="status">Uploading and checking your file…</p>}
              <ul className="upload-list">
                {files.map((file) => (
                  <li key={file.id}>
                    <span>{file.name}</span>
                    <button
                      type="button"
                      onClick={() => setFiles((current) => current.filter((f) => f.id !== file.id))}
                      disabled={busy}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
              {error('attachments')}
            </div>
          )}
          {kind === 'quote' && !uploads && (
            <p className="fine-print field-full">
              Have CAD files or drawings? Describe them here; we can arrange file sharing during
              follow-up.
            </p>
          )}
        </div>
        <label className="checkbox-field">
          <input {...inputProps('consent')} type="checkbox" required />
          <span>
            I have read the <Link href="/privacy">privacy notice</Link> and agree to be contacted
            about this enquiry. *
          </span>
        </label>
        {error('consent')}
        {!localPreview && siteKey && <div ref={widget} className="turnstile" />}
        {message && (
          <p className="form-message error" role="alert">
            {message}
          </p>
        )}
        <div className="form-bottom">
          <button
            className="button"
            type="submit"
            disabled={!hydrated || busy || uploadBusy || unavailable}
          >
            {busy ? 'Sending enquiry…' : 'Send enquiry'}
            <ArrowUpRight size={18} />
          </button>
          <p>A quotation follows a review of your requirements. This does not place an order.</p>
        </div>
      </form>
    </>
  );
}
