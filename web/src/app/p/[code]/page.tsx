import { formatDate } from '@kohedha-one/shared/date';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { button, gutter } from '@/components/ui';
import { apiGet, type ProposalView } from '@/lib/api';
import { waLink } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Your proposal | Kohedha One',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

const PLANS = {
  1: {
    title: 'Plan 1: your team sells',
    included: ['We set up the software and train your cashiers.', 'You get the report after the event.'],
    yours: ['Cashiers, devices and a network at the gate.', 'Wristbands.', 'The final setup, before sales open.'],
    note: 'Your team handles the money, so we can’t guarantee the cash.',
  },
  2: {
    title: 'Plan 2: your team, our manager',
    included: [
      'We set up the software and train your cashiers.',
      'Our manager is there all night and can make changes after sales open.',
      'You get the report after the event.',
    ],
    yours: ['Cashiers, devices and a network at the gate.', 'Wristbands.'],
    note: 'Your team handles the money, so we can’t guarantee the cash.',
  },
  3: {
    title: 'Plan 3: our team sells',
    included: [
      'Our manager, cashiers, devices, cash box and network.',
      'We look after the cash and the bands.',
      'You get the report after the event.',
    ],
    yours: ['Tickets or wristbands.'],
    note: null,
  },
};

export default async function PrivateProposal({ params }: PageProps<'/p/[code]'>) {
  const { code } = await params;
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(code)) notFound();
  const proposal = await apiGet<ProposalView>(`/v1/proposals/${code}`);
  if (!proposal) notFound();

  const { event, priceLkr, expired, notes, validUntil } = proposal;
  const plan = PLANS[proposal.plan];
  const wa = waLink(`About my proposal for ${formatDate(event.date)} in ${event.area}`);
  const heading = 'mb-2 text-2xl font-bold';
  const details = [
    ['Event', event.kind],
    ['Area', event.area],
    ['Date', formatDate(event.date)],
    ['People', event.size],
    ['Gates', event.gates],
  ];

  return (
    <>
      <Header nav={false} cta={false} />
      <main id="main" className={`${gutter} py-[clamp(48px,6vw,80px)]`}>
        <div className="mx-auto flex max-w-[720px] flex-col gap-10">
          <div>
            <h1 className="text-[clamp(38px,5vw,56px)] font-extrabold leading-[1.1] tracking-[-0.02em]">
              Your proposal.
            </h1>
            <p className="mt-3 text-xl font-bold">{plan.title}</p>
          </div>

          <div className="rounded-panel bg-yellow p-7">
            {expired || priceLkr === null ? (
              <p className="text-xl font-bold">This price has expired. Ask us for a new one.</p>
            ) : (
              <>
                <p className="text-[clamp(36px,6vw,56px)] font-extrabold leading-[1.1]">
                  LKR {priceLkr.toLocaleString('en-US')}
                </p>
                <p className="mt-1">
                  {event.gates === '1' ? 'For one gate. ' : ''}Valid until {formatDate(validUntil)}.
                </p>
              </>
            )}
          </div>

          <dl className="rounded-panel bg-cream p-6">
            {details.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b-2 border-dashed border-black py-2.5 last:border-b-0">
                <dt>{label}</dt>
                <dd className="text-right font-bold">{value}</dd>
              </div>
            ))}
          </dl>

          {[
            ['What we do', plan.included],
            ['What you bring', plan.yours],
          ].map(([title, items]) => (
            <div key={title as string}>
              <h2 className={heading}>{title}</h2>
              <ul className="list-disc pl-5">
                {(items as string[]).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}

          {plan.note && <p className="font-bold">{plan.note}</p>}
          {notes && (
            <div>
              <h2 className={heading}>Notes</h2>
              <p className="whitespace-pre-line">{notes}</p>
            </div>
          )}
          {wa && (
            <a href={wa} rel="noreferrer" className={`${button} self-start bg-red text-white`}>
              Reply on WhatsApp
            </a>
          )}
        </div>
      </main>
    </>
  );
}
