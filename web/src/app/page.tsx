import { GateIcon, type IconName, ReportArt, TicketsArt, TillArt } from '@/components/art';
import { CtaBand } from '@/components/CtaBand';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Testimonial } from '@/components/Testimonial';
import { button, container, gutter, h2, section, textButton } from '@/components/ui';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  path: '/',
  title: 'Kohedha One: we run the gate at your event',
  description:
    'Ticket sales, cash and wristbands at the door of your event, and a full report when the night is over.',
  image: 'home',
});

const receipt = [
  [
    ['Early door, 80 sold', '160,000'],
    ['General, 236 sold', '590,000'],
    ['VIP, 41 sold', '205,000'],
  ],
  [
    ['Cash', '380,000'],
    ['Card', '465,000'],
    ['Bank transfer', '110,000'],
  ],
];

const questions: [IconName, string, string][] = [
  ['cash', '“Who has the cash?”', 'Every cashier has their own drawer. We count it before the system shows what should be there.'],
  ['band', '“How many bands are left?”', 'One ticket, one band. The bands left over should match the tickets you didn’t sell.'],
  ['ticket', '“Who paid by card?”', 'Every sale is saved as cash, card or bank transfer, with the name of the cashier who made it.'],
  ['report', '“Who gave him 5,000 for ice?”', 'Money leaves a drawer only with a manager’s PIN. It goes in the report with who it was paid to.'],
];

const stages = [
  { title: 'Before', look: 'bg-yellow', text: 'You send us ticket types, prices and how many people you can let in. We set up the gate and train whoever is selling.', Art: TicketsArt },
  { title: 'On the night', look: 'bg-black text-white', text: 'We sell by cash, card or bank transfer. You can check the totals from your phone while the queue is still moving.', Art: TillArt },
  { title: 'After', look: 'bg-red text-white', text: 'We count the cash and the bands, then send you the report. You can download your buyer list too.', Art: ReportArt },
];

const reportLines = [
  ['Which ticket sold.', 'Set better prices next time.'],
  ['How people paid.', 'Know if you need another card machine.'],
  ['Sales by cashier.', 'Know how many you need at the gate.'],
  ['Cash counted against cash expected.', 'See any gap that night.'],
  ['Who bought.', 'Invite the people who agreed to hear from you.'],
];

const answers = [
  ['Do you sell tickets online?', 'No. We sell at the gate. Keep your online seller and tell us how many you’ve sold.'],
  ['Who brings the wristbands?', 'You do. We need the same number of bands as tickets.'],
  ['Can I change prices on the day?', 'On Plans 2 and 3, yes. On Plan 1, everything must be final before sales open.'],
  ['Whose buyer list is it?', 'Yours. You can download it after the event.'],
];

const noGuarantee = 'Your team handles the money, so we can’t guarantee the cash.';
const plans = [
  ['Your team sells', 'Plan 1, from LKR 25,000', 'We set up the software and train your cashiers. You bring the devices and the network.', noGuarantee, 'bg-cream'],
  ['Your team, our manager', 'Plan 2, price depends on the area', 'Your cashiers sell. Our manager is there all night and can change the setup after sales open.', noGuarantee, 'bg-cream'],
  ['Our team sells', 'Plan 3, price depends on the area', 'Our manager, cashiers, devices, cash box and network. We look after the cash and the bands.', 'You bring the tickets or wristbands.', 'bg-yellow'],
];

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <section className={`${gutter} bg-black pt-[clamp(40px,6vw,80px)] text-white`}>
          <div className={`${container} flex flex-wrap items-end gap-x-16 gap-y-12`}>
            <div className="min-w-0 flex-[1_1_340px] pb-[clamp(24px,6vw,88px)]">
              <h1 className="text-[clamp(46px,6.6vw,86px)] font-extrabold leading-[1.04] tracking-[-0.025em]">
                You bring
                <br />
                the crowd.
                <br />
                <span className="text-yellow">
                  We run
                  <br />
                  the gate.
                </span>
              </h1>
              <p className="mt-7 max-w-[480px] text-xl leading-normal">
                Ticket sales, cash and wristbands at the door of your event, and a full report when
                the night is over.
              </p>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <a href="/proposal" className={`${button} bg-yellow text-black`}>
                  Get a proposal
                </a>
                <a href="/report" className={textButton}>
                  See a sample report
                </a>
              </div>
              <p className="mt-5 text-base text-grey">From LKR 25,000 for one gate.</p>
            </div>

            <div className="mx-auto min-w-0 flex-[0_1_440px] rounded-t-panel bg-cream px-[clamp(20px,3vw,36px)] pt-8 pb-7 text-base text-black">
              <div className="flex items-baseline justify-between gap-3">
                <b className="text-2xl font-extrabold">Tonight’s gate</b>
                <span className="text-sm">Example figures</span>
              </div>
              {receipt.map((rows, i) => (
                <dl
                  key={i}
                  className={`flex flex-col gap-2 border-b-2 border-dashed border-black py-4 ${i === 0 ? 'mt-5 border-t-2' : ''}`}
                >
                  {rows.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3">
                      <dt>{label}</dt>
                      <dd className="font-bold">{value}</dd>
                    </div>
                  ))}
                </dl>
              ))}
              <dl>
                <div className="flex justify-between gap-3 pt-4">
                  <dt>Bands left at the gate</dt>
                  <dd className="font-bold">83 of 440</dd>
                </div>
                <div className="flex justify-between gap-3 pt-2 pb-4">
                  <dt>Cash drawers short</dt>
                  <dd className="font-bold text-red">500</dd>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-panel bg-red px-5 py-4 text-white">
                  <dt className="font-bold">Total sales</dt>
                  <dd className="text-[28px] font-extrabold whitespace-nowrap max-[380px]:text-2xl">
                    LKR 955,000
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section className={`${section} bg-cream`}>
          <div className={container}>
            <h2 className={`${h2} mb-10 max-w-[760px]`}>Four questions nobody can answer at 2 AM.</h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,480px),1fr))] gap-x-14 gap-y-9">
              {questions.map(([icon, q, a]) => (
                <div key={q}>
                  <div className="mb-4">
                    <GateIcon name={icon} />
                  </div>
                  <h3 className="mb-1.5 text-2xl font-bold text-red">{q}</h3>
                  <p className="max-w-[460px]">{a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className={section}>
          <div className={container}>
            <h2 className={`${h2} mb-10`}>Before, on the night, after.</h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-5">
              {stages.map(({ title, look, text, Art }) => (
                <div key={title} className={`flex flex-col rounded-panel p-7 ${look}`}>
                  <h3 className="mb-3.5 text-[28px] font-extrabold">{title}</h3>
                  <p className="mb-6">{text}</p>
                  <div className="mt-auto">
                    <Art />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={`${section} bg-black text-white`}>
          <div className={`${container} flex flex-wrap gap-x-[72px] gap-y-10`}>
            <div className="min-w-0 flex-[1_1_320px]">
              <h2 className={h2}>Your night, on one page.</h2>
              <p className="mt-5 mb-7 max-w-[440px]">
                The report comes with every plan. It tells you what happened at this event, and what
                to change at the next one.
              </p>
              <a href="/report" className={`${button} bg-yellow text-black`}>
                See a sample report
              </a>
            </div>
            <ul className="min-w-0 flex-[1_1_420px] divide-y divide-rule text-lg">
              {reportLines.map(([lead, rest]) => (
                <li key={lead} className="py-4 last:pb-0">
                  <b className="font-bold text-yellow">{lead}</b> {rest}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="plans" className={section}>
          <div className={container}>
            <h2 className={h2}>Who’s selling, your people or ours?</h2>
            <p className="mt-[18px] mb-10 max-w-[640px] text-lg">
              That decides your plan. Each one covers one gate and under 500 people. For a bigger
              event, we price it for you.
            </p>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
              {plans.map(([title, price, text, note, look]) => (
                <div key={title} className={`flex flex-col gap-3.5 rounded-panel p-7 ${look}`}>
                  <h3 className="text-[28px] font-extrabold leading-tight">{title}</h3>
                  <p className="font-bold">{price}</p>
                  <p>{text}</p>
                  <p className="mt-auto border-t-2 border-dashed border-black pt-3.5 text-base">
                    {note}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-7 text-lg">
              Already sold tickets or given out passes?{' '}
              <a href="/proposal" className="font-bold underline underline-offset-4">
                Tell us in your request
              </a>{' '}
              and we’ll plan for them.
            </p>
          </div>
        </section>

        <Testimonial />

        <section className={section}>
          <div className={`${container} flex flex-wrap gap-x-16 gap-y-8`}>
            <h2 className={`${h2} flex-[1_1_280px]`}>Straight answers.</h2>
            <div className="flex min-w-0 flex-[2_1_480px] flex-col gap-7">
              {answers.map(([q, a]) => (
                <div key={q}>
                  <h3 className="mb-1 text-xl font-bold">{q}</h3>
                  <p>{a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
