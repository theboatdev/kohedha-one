import { PLAN_COPY } from '@kohedha-one/shared/plan';
import { requestMessage } from '@kohedha-one/shared/whatsapp';
import type { Metadata } from 'next';
import { GateIcon } from '@/components/art';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { gutter, textButton } from '@/components/ui';
import { apiGet, type LeadView } from '@/lib/api';
import { waLink } from '@/lib/site';
import { SendButton } from './SendButton';

export const metadata: Metadata = {
  title: 'Request received | Kohedha One',
  robots: { index: false, follow: false },
};

async function findLead(ref: string | string[] | undefined) {
  if (typeof ref !== 'string' || !/^[A-Z2-9]{10}$/.test(ref)) return null;
  return apiGet<LeadView>(`/v1/leads/${ref}`).catch(() => null);
}

export default async function Sent({ searchParams }: PageProps<'/proposal/sent'>) {
  const lead = await findLead((await searchParams).ref);
  const wa = lead && waLink(requestMessage(lead.event, lead));
  const title = 'text-[clamp(36px,4vw,52px)] font-extrabold leading-[1.1] tracking-[-0.02em]';

  return (
    <div className="flex min-h-screen flex-col">
      <Header nav={false} cta={false} />
      <main id="main" className={`${gutter} flex-1 py-[clamp(48px,6vw,80px)]`}>
        <div className="mx-auto flex max-w-[600px] flex-col gap-5">
          {lead ? (
            <>
              <GateIcon name="ticket" />
              <h1 className={title}>{PLAN_COPY[lead.plan].title}</h1>
              <p className="text-[19px]">
                {PLAN_COPY[lead.plan].text}
                {lead.event.presales === 'Yes, or passes' && ' We’ll also talk about your early buyers and passes.'}
              </p>
              <div className="rounded-panel bg-yellow p-6">
                <p className="text-xl font-bold">
                  {lead.standard ? 'Your event fits our standard price.' : 'We’ll price this one for you.'}
                </p>
                <p className="mt-2">
                  {wa ? 'We have your request. Send it on WhatsApp too, and we’ll reply there.' : 'We have your request.'}
                </p>
                <p className="mt-2 text-base">Your reference is {lead.ref}.</p>
              </div>
              <div className="mt-2 flex flex-wrap gap-3.5">
                {wa && <SendButton url={wa} />}
                <a href="/proposal" className={textButton}>
                  Change my answers
                </a>
              </div>
            </>
          ) : (
            <>
              <h1 className={title}>We can’t show that request.</h1>
              <p>The link may be incomplete, or we can’t reach it right now.</p>
              <a href="/proposal" className={textButton}>
                Go to the proposal form
              </a>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
