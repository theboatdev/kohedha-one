import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { gutter } from '@/components/ui';
import { pageMetadata } from '@/lib/metadata';
import { waLink, whatsappDisplay } from '@/lib/site';

export const metadata = pageMetadata({
  path: '/privacy',
  title: 'Privacy | Kohedha One',
  description: 'What Kohedha One does with your name, number and event details.',
  image: 'privacy',
});

// DRAFT. Dusara to review before launch: how long we keep requests, how someone
// asks to be deleted, and who is named as responsible. Then remove the draft line.
export default function Privacy() {
  const wa = waLink('About my details');
  const heading = 'mt-10 mb-2 text-2xl font-bold';
  return (
    <>
      <Header />
      <main id="main" className={`${gutter} py-[clamp(48px,6vw,80px)]`}>
        <div className="mx-auto max-w-[720px]">
          <h1 className="text-[clamp(38px,5vw,56px)] font-extrabold leading-[1.1] tracking-[-0.02em]">
            What we do with your details.
          </h1>
          <p className="mt-5 font-bold">This is a draft. We are still reviewing it.</p>

          <h2 className={heading}>What you give us</h2>
          <p>
            When you ask for a proposal we save your name, your WhatsApp number and your answers
            about the event. We use them to send your proposal and talk about this event. Nothing
            else.
          </p>

          <h2 className={heading}>What we note ourselves</h2>
          <p>
            We keep the first page you opened here and any campaign tags in its address, so we know
            where requests come from. Your browser remembers these, and your answers while you fill
            in the form. We use your internet address for a short time to stop spam, and don’t save
            it with your request.
          </p>

          <h2 className={heading}>Who else sees it</h2>
          <p>
            We don’t sell your details. We use Google Analytics to count visits, and it sets cookies.
            We never send it your name or number. If you message us on WhatsApp, WhatsApp handles
            that message under its own terms.
          </p>

          <h2 className={heading}>How long we keep it</h2>
          <p>We haven’t set a fixed period yet. Ask us and we’ll delete your request.</p>

          <h2 className={heading}>Ask us</h2>
          <p>
            You can ask what we hold about you, or ask us to correct or delete it.{' '}
            {wa && (
              <a href={wa} data-wa-place="privacy" className="font-bold underline underline-offset-4">
                WhatsApp us on {whatsappDisplay}
              </a>
            )}
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
