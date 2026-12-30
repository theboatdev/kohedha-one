import { APP_URL } from '@/lib/site';

export function Footer() {
  const link = 'inline-block py-2.5 underline';

  return (
    <footer className="bg-black px-[clamp(20px,5vw,64px)] py-10 text-base text-white">
      <div className="mx-auto flex max-w-[1152px] flex-wrap items-center gap-x-8 gap-y-2">
        <span className="mr-auto font-semibold">Kohedha One, B2B Solutions</span>
        {APP_URL && (
          <a href={APP_URL} className={link}>
            Client login
          </a>
        )}
        <a href="/privacy" className={link}>
          Privacy
        </a>
        <a href="https://kohedha.lk" className={link}>
          Going out tonight? Kohedha
        </a>
      </div>
    </footer>
  );
}
