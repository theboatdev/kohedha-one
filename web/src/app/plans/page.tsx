import { CtaBand } from '@/components/CtaBand';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { container, gutter, section } from '@/components/ui';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  path: '/plans',
  title: 'Gate plans | Kohedha One',
  description:
    'Your team sells, your team with our manager, or our team sells. See what each plan includes and what you bring.',
  image: 'plans',
});

const rows = [
  'Who sells',
  'Setup and report',
  'Changes after sales open',
  'Devices and network',
  'Cash and bands handled by',
  'Tickets or wristbands',
];

// Each plan adds one thing to the one before it.
const stack = [['Software'], ['Software', '+ Manager on site'], ['Software', 'Manager on site', '+ Cashier team']];

const noGuarantee = 'Your team handles the money, so we can’t guarantee the cash.';

const plans = [
  {
    title: 'Your team sells',
    price: 'Plan 1, from LKR 25,000',
    values: ['Your team', 'Included', 'No. Setup must be final first', 'Yours', 'You', 'You bring them'],
    note: noGuarantee,
    look: 'bg-cream',
  },
  {
    title: 'Your team, our manager',
    price: 'Plan 2, price depends on the area',
    values: ['Your team, with our manager on site', 'Included', 'Yes', 'Yours', 'You', 'You bring them'],
    note: noGuarantee,
    look: 'bg-cream',
  },
  {
    title: 'Our team sells',
    price: 'Plan 3, price depends on the area',
    values: ['Our team', 'Included', 'Yes', 'Ours', 'Us', 'You bring them'],
    note: null,
    look: 'bg-yellow',
  },
];

export default function Plans() {
  return (
    <>
      <Header />
      <main id="main">
        <section className={`${gutter} bg-black py-[clamp(40px,5vw,72px)] text-white`}>
          <div className={container}>
            <h1 className="max-w-[800px] text-[clamp(42px,5.6vw,72px)] font-extrabold leading-[1.06] tracking-[-0.025em]">
              Who’s selling, your people or ours?
            </h1>
            <p className="mt-[22px] max-w-[620px] text-[19px]">
              That decides your plan. Each one covers one gate and under 500 people. For a bigger
              event, we price it for you.
            </p>
            <ol aria-label="What each plan adds" className="mt-10 grid items-end gap-6 sm:grid-cols-3">
              {stack.map((layers, i) => (
                <li key={i}>
                  <ul className="flex flex-col-reverse gap-2">
                    {layers.map((layer, j) => (
                      <li
                        key={layer}
                        className={`rounded-lg px-5 py-4 font-bold ${j === layers.length - 1 ? 'bg-yellow text-black' : 'bg-block'}`}
                      >
                        {layer}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-2xl font-extrabold text-yellow">Plan {i + 1}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={section}>
          <div className={container}>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
              {plans.map((plan) => (
                <article key={plan.title} className={`flex flex-col gap-3.5 rounded-panel p-7 ${plan.look}`}>
                  <h2 className="text-[28px] font-extrabold leading-tight">{plan.title}</h2>
                  <p className="font-bold">{plan.price}</p>
                  <dl className="text-base">
                    {rows.map((row, i) => (
                      <div key={row} className="border-t-2 border-dashed border-black py-3">
                        <dt className="text-sm">{row}</dt>
                        <dd className="font-bold">{plan.values[i]}</dd>
                      </div>
                    ))}
                  </dl>
                  {plan.note && <p className="mt-auto text-base">{plan.note}</p>}
                </article>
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
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
