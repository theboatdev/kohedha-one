'use client';

import { button } from '@/components/ui';

// A button, not a link: analytics records where links go, and this address holds the reference.
export function SendButton({ url }: Readonly<{ url: string }>) {
  return (
    <button
      type="button"
      data-wa-place="proposal_sent"
      onClick={() => {
        const tab = window.open(url, '_blank');
        if (tab) tab.opener = null;
        else window.location.assign(url);
      }}
      className={`${button} cursor-pointer bg-red text-white`}
    >
      Send on WhatsApp
    </button>
  );
}
