import { Header } from '@/components/Header';
import { button, container, gutter } from '@/components/ui';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  path: '/report',
  title: 'Sample event report | Kohedha One',
  description:
    'See what your event report tells you: tickets, payments, cash by drawer, wristbands and buyers. Example figures.',
  image: 'report',
});

function Block({ title, text, children }: Readonly<{ title: string; text: string; children: React.ReactNode }>) {
  return (
    <div className="flex flex-wrap gap-x-16 gap-y-5">
      <div className="min-w-0 flex-[1_1_280px]">
        <h2 className="mb-2 text-[32px] font-extrabold leading-[1.15]">{title}</h2>
        <p className="max-w-[360px]">{text}</p>
      </div>
      <div className="min-w-0 flex-[2_1_480px]">{children}</div>
    </div>
  );
}

/** The first column is the row's name; the rest are right-aligned figures. */
function Table({ name, head, rows }: Readonly<{ name: string; head: string[]; rows: string[][] }>) {
  const cell =
    'border-b border-black py-2.5 pl-3 text-right first:pl-0 first:text-left last:pr-0 max-sm:pl-2 max-sm:text-[15px]';
  return (
    <table className="w-full border-collapse">
      <caption className="sr-only">{name}</caption>
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h} scope="col" className={`${cell} font-semibold`}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([first, ...rest]) => (
          <tr key={first}>
            <th scope="row" className={`${cell} font-medium`}>
              {first}
            </th>
            {rest.map((value, i) => (
              <td key={i} className={`${cell} ${value.endsWith('short') ? 'font-bold text-red' : ''}`}>
                {value}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const payments = [
  ['Card', '465,000', '100%', 'bg-red'],
  ['Cash', '380,000', '81.7%', 'bg-black'],
  ['Bank transfer', '110,000', '23.7%', 'bg-blue'],
];

export default function Report() {
  return (
    <div className="min-h-screen bg-cream">
      <Header nav={false} />
      <main id="main">
        <section className={`${gutter} bg-black py-[clamp(40px,5vw,72px)] text-white`}>
          <div className={`${container} flex flex-wrap items-end gap-x-16 gap-y-10`}>
            <div className="min-w-0 flex-[1_1_400px]">
              <h1 className="text-[clamp(42px,5.6vw,72px)] font-extrabold leading-[1.06] tracking-[-0.025em]">
                What your event report tells you.
              </h1>
              <p className="mt-[22px] max-w-[520px] text-[19px]">
                You get this after every event. The figures here are an example, not a real client’s.
              </p>
            </div>
            <div className="min-w-0 flex-[0_1_420px]">
              <p className="font-semibold">Total sales, LKR</p>
              <p className="font-numerals text-[clamp(60px,6.4vw,82px)] font-bold leading-[1.1] text-yellow">
                955,000
              </p>
              <p className="mt-1">357 tickets. 936,500 after 18,500 of expenses.</p>
            </div>
          </div>
        </section>

        <section className={`${gutter} py-[clamp(48px,6vw,80px)]`}>
          <div className={`${container} flex flex-col gap-16`}>
            <Block title="Which ticket sold" text="Early door sold out and VIP didn’t. Next time, raise the early price or offer fewer VIP tickets.">
              <Table
                name="Tickets sold"
                head={['Ticket', 'Sold', 'LKR']}
                rows={[
                  ['Early door, 2,000', '80 of 80', '160,000'],
                  ['General, 2,500', '236 of 300', '590,000'],
                  ['VIP, 5,000', '41 of 60', '205,000'],
                ]}
              />
            </Block>
            <Block title="How they paid" text="Almost half the money came by card. One card machine at the gate may not be enough.">
              <ul className="flex flex-col gap-3.5">
                {payments.map(([label, value, width, color]) => (
                  <li key={label}>
                    <div className="mb-1.5 flex justify-between">
                      <span>{label}</span>
                      <b className="font-bold">{value}</b>
                    </div>
                    <div aria-hidden="true" className={`h-[22px] rounded ${color}`} style={{ width }} />
                  </li>
                ))}
              </ul>
            </Block>
            <Block title="Where the cash is" text="Expected is the opening cash plus cash sales, less anything paid out. You see a gap the same night, and whose drawer it’s in.">
              <Table
                name="Cash by drawer"
                head={['Drawer', 'Expected', 'Counted', 'Gap']}
                rows={[
                  ['Cashier A', '201,500', '201,500', '0'],
                  ['Cashier B', '180,000', '179,500', '500 short'],
                ]}
              />
            </Block>
            <Block title="Bands and tickets" text="Bands left should match tickets not sold. Here they do, so no bands went missing.">
              <Table
                name="Wristbands"
                head={['At the gate', 'Count']}
                rows={[
                  ['Bands at the start', '440'],
                  ['Tickets sold', '357'],
                  ['Bands left', '83'],
                ]}
              />
            </Block>
            <Block title="Who bought" text="Your next event starts with 97 people who already came and said you can message them.">
              <Table
                name="Buyers"
                head={['Buyers', 'Count']}
                rows={[
                  ['Orders', '198'],
                  ['Buyers who left their details', '162'],
                  ['Agreed to hear about your next event', '97'],
                ]}
              />
            </Block>
          </div>
        </section>

        <section className={`${gutter} bg-red py-[clamp(56px,7vw,88px)] text-white`}>
          <div className={`${container} flex flex-wrap items-center justify-between gap-x-16 gap-y-7`}>
            <h2 className="text-[clamp(38px,5vw,64px)] font-extrabold leading-[1.08] tracking-[-0.02em]">
              Get this for
              <br />
              your next event.
            </h2>
            <a href="/proposal" className={`${button} bg-yellow text-black`}>
              Get a proposal
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
