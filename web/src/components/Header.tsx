import Image from 'next/image';

const links = [
  { href: '/#how', label: 'How it works' },
  { href: '/report', label: 'The report' },
  { href: '/plans', label: 'Plans' },
];

export function Logo() {
  return (
    <a href="/" aria-label="Kohedha One home" className="mr-auto flex min-h-11 items-center gap-2.5">
      <Image src="/icon.svg" alt="" width={44} height={44} loading="eager" />
      <span className="text-[28px] font-extrabold tracking-[-0.5px]">One</span>
    </a>
  );
}

export function Header({ nav = true, cta = true }: Readonly<{ nav?: boolean; cta?: boolean }>) {
  return (
    <header className="flex flex-wrap items-center gap-x-8 gap-y-3 bg-black px-[clamp(20px,5vw,64px)] py-5 text-white">
      <Logo />
      {nav && (
        // On a phone the links drop below the logo and button.
        <nav aria-label="Main" className="order-last w-full sm:order-none sm:w-auto">
          <ul className="flex flex-wrap items-center gap-x-7 gap-y-1 text-base font-semibold">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="inline-block py-2.5">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {cta && (
        <a
          href="/proposal"
          className="inline-flex min-h-11 items-center rounded-button bg-yellow px-[22px] py-3 text-base font-bold text-black"
        >
          Get a proposal
        </a>
      )}
    </header>
  );
}
