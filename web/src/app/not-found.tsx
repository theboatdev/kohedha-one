import { Header } from '@/components/Header';
import { gutter, textButton } from '@/components/ui';

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className={`${gutter} min-h-[60vh] py-20`}>
        <div className="mx-auto max-w-[720px]">
          <h1 className="text-[clamp(38px,5vw,56px)] font-extrabold leading-[1.1]">
            We can’t find that page.
          </h1>
          <a href="/" className={textButton}>
            Go to the home page
          </a>
        </div>
      </main>
    </>
  );
}
