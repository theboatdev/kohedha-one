import Image from 'next/image';
import { waLink, whatsappDisplay } from '@/lib/site';
import { button, container, gutter } from './ui';

export function CtaBand() {
  const wa = waLink('GATE');
  return (
    <section className={`${gutter} bg-red pt-[clamp(64px,8vw,112px)] text-white`}>
      <div className={`${container} flex flex-wrap items-end justify-between gap-x-16 gap-y-10`}>
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-8 pb-[clamp(64px,8vw,112px)]">
        <h2 className="text-[clamp(42px,6vw,80px)] font-extrabold leading-[1.05] tracking-[-0.025em]">
          Tell us about
          <br />
          your event.
        </h2>
        <div className="flex flex-col items-start gap-3.5">
          <p className="max-w-[360px] text-lg">
            The date, the area and how many people. We’ll send a plan and a price.
          </p>
          <a href="/proposal" className={`${button} bg-yellow text-black`}>
            Get a proposal
          </a>
          {wa && (
            <a href={wa} data-wa-place="home_cta" className="inline-flex min-h-11 items-center font-semibold">
              Or WhatsApp GATE to {whatsappDisplay}
            </a>
          )}
          </div>
        </div>
        {/* Raised hands with wristbands, standing on the bottom edge of the band. */}
        <Image src="/art/hands.svg" alt="" width={546} height={722} className="mx-auto h-auto w-full max-w-[400px]" />
      </div>
    </section>
  );
}
