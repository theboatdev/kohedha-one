'use client';

import { todayInColombo } from '@kohedha-one/shared/date';
import { AREAS, GATES, KINDS, PRESALES, SELLERS, SIZES } from '@kohedha-one/shared/options';
import { toE164 } from '@kohedha-one/shared/phone';
import { requestMessage } from '@kohedha-one/shared/whatsapp';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Logo } from '@/components/Header';
import { button, textButton } from '@/components/ui';
import { track, trackThen } from '@/lib/analytics';
import { waLink, whatsappDisplay } from '@/lib/site';
import { readSource } from '@/lib/source';
import { submitLead } from './actions';
import { type Answers, setAnswer, useAnswers } from './answers';

const NEEDED: Record<number, (keyof Answers)[]> = {
  1: ['kind', 'area', 'date'],
  2: ['size', 'gates', 'seller', 'presales'],
  3: ['name', 'phone'],
};

const field =
  'h-14 w-full rounded-panel border-2 border-black bg-white px-4 text-[17px] font-semibold text-black aria-invalid:border-red';
const question = 'mb-3.5 text-2xl font-bold';

/** A random UUID, also on plain-http test addresses where randomUUID is missing. */
function uuid() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16),
  );
}

const noSubscribe = () => () => {};

export function ProposalForm() {
  const answers = useAnswers();
  const today = useSyncExternalStore(noSubscribe, todayInColombo, () => '');
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState('');
  const [invalid, setInvalid] = useState<(keyof Answers)[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const [sending, setSending] = useState(false);
  const busy = useRef(false);
  const request = useRef({ id: '', answers: '' });
  const started = useRef(false);
  const moved = useRef(false);
  const heading = useRef<HTMLParagraphElement>(null);

  // After Next or Back, take keyboard and screen reader users to the new step.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);

  const answer = (key: keyof Answers, value: string) => {
    if (!started.current) {
      started.current = true;
      track('proposal_start');
    }
    setAnswer(key, value);
    setMessage('');
    setInvalid((keys) => keys.filter((k) => k !== key));
  };

  const goTo = (next: number) => {
    moved.current = true;
    setStep(next);
    setMessage('');
    setSaveFailed(false);
  };

  const reject = (keys: (keyof Answers)[], text: string) => {
    setInvalid(keys);
    setMessage(text);
  };

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;

    const missing = NEEDED[step].filter((key) => !answers[key].trim());
    if (missing.length) {
      return reject(missing, missing.length === 1 ? 'One answer missing.' : `${missing.length} answers missing.`);
    }
    if (step === 1 && answers.date < todayInColombo()) return reject(['date'], 'That date has passed.');
    if (step === 3 && !toE164(answers.phone)) return reject(['phone'], 'Check your WhatsApp number.');

    if (step < 3) {
      track('proposal_step', { step });
      return goTo(step + 1);
    }

    busy.current = true;
    setSending(true);
    setSaveFailed(false);
    setMessage('');

    // One id per set of answers: a double tap or a retry makes one lead.
    const snapshot = JSON.stringify(answers);
    if (request.current.answers !== snapshot) request.current = { id: uuid(), answers: snapshot };

    const { name, phone, ...eventAnswers } = answers;
    const honeypot = new FormData(event.currentTarget).get('companyUrl');
    const result = await submitLead({
      clientRequestId: request.current.id,
      event: eventAnswers,
      contact: { name, phone },
      source: readSource(),
      companyUrl: String(honeypot ?? ''),
    }).catch(() => ({ ok: false as const, code: 'unavailable', message: '' }));

    if (result.ok) {
      const go = () => window.location.assign(`/proposal/sent?ref=${result.ref}`);
      track('proposal_step', { step: 3 });
      if (result.created) trackThen('generate_lead', { plan: result.plan, area: answers.area }, go);
      else go();
      return;
    }

    busy.current = false;
    setSending(false);
    if (result.code === 'invalid_date') {
      goTo(1);
      return reject(['date'], result.message);
    }
    if (result.code === 'invalid_name') return reject(['name'], result.message);
    if (result.code === 'invalid_phone') return reject(['phone'], result.message);
    setSaveFailed(true);
  }

  // The browser's Back button can restore this page mid-send.
  useEffect(() => {
    const reset = () => {
      busy.current = false;
      setSending(false);
    };
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  const choices = (key: keyof Answers, label: string, options: readonly string[]) => (
    <fieldset aria-describedby={invalid.includes(key) ? 'form-message' : undefined}>
      <legend className={question}>{label}</legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={answers[key] === option}
            onClick={() => answer(key, option)}
            className="min-h-[52px] rounded-button border-2 border-black bg-white px-[22px] text-[17px] font-semibold aria-pressed:bg-yellow"
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );

  const textInput = (
    key: 'name' | 'phone',
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement>,
  ) => (
    <div>
      <label htmlFor={key} className="mb-2 block font-semibold">
        {label}
      </label>
      <input
        id={key}
        value={answers[key]}
        onChange={(e) => answer(key, e.target.value)}
        aria-invalid={invalid.includes(key) || undefined}
        aria-describedby={invalid.includes(key) ? 'form-message' : undefined}
        className={field}
        {...props}
      />
    </div>
  );

  const summary = [
    ['Event', answers.kind],
    ['Area', answers.area],
    ['Date', answers.date],
    ['People', answers.size],
    ['Gates', answers.gates],
    ['Who sells', answers.seller],
  ];
  const talk = waLink('GATE');
  const fallback = waLink(requestMessage(answers as Parameters<typeof requestMessage>[0]));

  return (
    <div className="flex min-h-screen flex-wrap leading-normal">
      <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-7 bg-black px-[clamp(20px,4vw,48px)] pt-8 pb-10 text-white">
        <div className="flex">
          <Logo />
        </div>
        <h1 className="text-[clamp(36px,3.8vw,48px)] font-extrabold leading-[1.1] tracking-[-0.02em]">
          Tell us about your event.
        </h1>
        <div className="rounded-panel bg-cream p-6 text-black">
          <h2 className="mb-3 text-xl font-extrabold">Your gate so far</h2>
          <dl>
            {summary.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-t-2 border-dashed border-black py-[9px] text-base">
                <dt>{label}</dt>
                <dd className="text-right font-bold">{value || 'Not yet'}</dd>
              </div>
            ))}
          </dl>
        </div>
        {talk && (
          <p className="mt-auto text-base text-grey">
            Rather talk?{' '}
            <a href={talk} data-wa-place="proposal_aside" className="inline-block py-2.5 underline">
              WhatsApp GATE to {whatsappDisplay}
            </a>
          </p>
        )}
      </aside>

      <main id="main" className="min-w-0 flex-[2_1_560px] px-[clamp(20px,5vw,72px)] py-[clamp(32px,5vw,64px)]">
        <noscript>
          <p className="mb-6 font-bold">Turn on JavaScript to use this form.</p>
        </noscript>
        <form noValidate onSubmit={onSubmit}>
          <p ref={heading} tabIndex={-1} className="mb-8 font-bold">
            Step {step} of 3
          </p>

          {step === 1 && (
            <div className="flex flex-col gap-8">
              {choices('kind', 'What kind of event is it?', KINDS)}
              {choices('area', 'Where is it?', AREAS)}
              <div>
                <label htmlFor="date" className={`${question} block`}>
                  When is it?
                </label>
                <input
                  id="date"
                  type="date"
                  min={today || undefined}
                  value={answers.date}
                  onChange={(e) => answer('date', e.target.value)}
                  aria-invalid={invalid.includes('date') || undefined}
                  aria-describedby={invalid.includes('date') ? 'form-message' : undefined}
                  className={`${field} max-w-[320px]`}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-8">
              {choices('size', 'How many people can you let in?', SIZES)}
              {choices('gates', 'How many gates?', GATES)}
              {choices('seller', 'Who sells at the gate?', SELLERS)}
              {choices('presales', 'Selling tickets before the night?', PRESALES)}
            </div>
          )}

          {step === 3 && (
            <div className="flex max-w-[520px] flex-col gap-7">
              <h2 className="text-2xl font-bold">Where do we send it?</h2>
              {textInput('name', 'Your name', { type: 'text', autoComplete: 'name', maxLength: 80 })}
              {textInput('phone', 'WhatsApp number', { type: 'tel', autoComplete: 'tel', maxLength: 30 })}
              <p className="text-base text-muted">
                We use this to send your proposal and talk about this event. Nothing else.{' '}
                <a href="/privacy" className="inline-block py-2.5 underline">
                  Privacy
                </a>
              </p>
              <div aria-hidden="true" className="absolute -left-[9999px]">
                <label>
                  Leave this empty
                  <input name="companyUrl" type="text" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
            </div>
          )}

          <div className="mt-11 flex flex-wrap items-center gap-3.5">
            <button type="submit" disabled={sending} className={`${button} bg-black text-white disabled:opacity-70`}>
              {step < 3 ? 'Next' : sending ? 'Saving' : 'Show my plan'}
            </button>
            {step > 1 && (
              <button type="button" onClick={() => goTo(step - 1)} className={textButton}>
                Back
              </button>
            )}
            <span id="form-message" role="alert" className="font-semibold text-red">
              {message}
            </span>
          </div>

          <div role="alert">
            {saveFailed && (
              <div className="mt-6 max-w-[600px] rounded-panel bg-cream p-6">
                <p className="font-bold">We couldn’t save your request.</p>
                <p className="mt-2">
                  Your answers are still here. Try again{fallback ? ', or send your event on WhatsApp' : ' in a few minutes'}.
                </p>
                {fallback && (
                  <a href={fallback} data-wa-place="form_error" className={`${button} mt-4 bg-red text-white`}>
                    Send on WhatsApp
                  </a>
                )}
              </div>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
