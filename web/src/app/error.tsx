'use client';

import { button, gutter } from '@/components/ui';

export default function ErrorPage({ retry }: Readonly<{ retry: () => void }>) {
  return (
    <main id="main" className={`${gutter} py-20`}>
      <div className="mx-auto max-w-[720px]">
        <h1 className="mb-6 text-[clamp(38px,5vw,56px)] font-extrabold leading-[1.1]">
          Something went wrong.
        </h1>
        <button type="button" onClick={() => retry()} className={`${button} bg-black text-white`}>
          Try again
        </button>
      </div>
    </main>
  );
}
