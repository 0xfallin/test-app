'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Brand from '../../components/Brand.js';
import { Card } from '../../components/ui/card.js';
import { IconButton } from '../../components/ui/icon-button.js';

export default function ForgotClient() {
  const [theme, setTheme] = useState('light');
  useEffect(() => {
    try {
      setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    } catch {}
  }, []);
  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      document.documentElement.dataset.theme = next;
      localStorage.setItem('bota-theme', next);
    } catch {}
  }
  return (
    <main className="relative isolate grid min-h-[100vh] place-items-center overflow-hidden px-4 py-10 text-fg [background:radial-gradient(55%_45%_at_50%_108%,rgba(217,119,87,.38),transparent_70%),radial-gradient(45%_40%_at_10%_28%,rgba(230,162,60,.22),transparent_70%),radial-gradient(40%_40%_at_92%_18%,rgba(107,79,59,.22),transparent_70%),var(--bg)] dark:[background:radial-gradient(55%_45%_at_50%_108%,rgba(229,138,107,.18),transparent_70%),radial-gradient(45%_40%_at_10%_28%,rgba(230,162,60,.1),transparent_70%),radial-gradient(40%_40%_at_92%_18%,rgba(169,113,79,.14),transparent_70%),var(--bg)] selection:bg-[rgba(217,119,87,.45)] selection:text-fg dark:selection:bg-[rgba(229,138,107,.35)] [@media(max-width:600px)]:[place-items:start_center] [@media(max-width:600px)]:pt-[44px]">
      <div className="absolute top-4 right-4 z-[3] flex items-center gap-2">
        <IconButton variant="tool" aria-pressed={theme === 'dark'} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title="Dark mode" onClick={toggleTheme}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" /></svg>
        </IconButton>
      </div>
      <div className="w-full max-w-[420px] grid justify-items-center text-center animate-[as-in_.6s_cubic-bezier(.16,1,.3,1)_both] motion-reduce:animate-none">
        <div className="mb-[26px] text-[18px] [@media(max-width:600px)]:mb-[12px] [@media(max-width:600px)]:text-[16px]">
          <Brand as={Link} href="/" />
        </div>
        <div className="relative mb-[4px] grid place-items-center before:absolute before:size-[170px] before:rounded-[50%] before:bg-[radial-gradient(circle,rgba(217,119,87,.2),transparent_70%)] before:blur-[10px] before:content-[''] dark:before:bg-[radial-gradient(circle,rgba(var(--acc-rgb),.3),transparent_70%)]">
          <img src="/robots/nova.svg" alt="" width="150" height="162" />
        </div>
        <h1 className="mx-0 mt-0 mb-2 text-balance text-[32px] leading-[1.12] font-bold tracking-[-.03em] text-fg dark:bg-[image:var(--grad)] dark:bg-clip-text dark:text-transparent [@media(max-width:600px)]:mb-[4px] [@media(max-width:600px)]:text-[24px]">Reset your password</h1>
        <p className="mx-0 mt-0 mb-[24px] max-w-[38ch] text-[15px] leading-[1.5] text-muted [@media(max-width:600px)]:mb-[14px] [@media(max-width:600px)]:text-[13px] [@media(max-width:600px)]:leading-[1.4]">Enter your username or the email you confirmed. We&apos;ll send a 6-digit code to it.</p>
        <Card variant="auth">
          <p className="m-0 max-w-[38ch] text-[15px] leading-[1.5] text-muted [@media(max-width:600px)]:text-[13px] [@media(max-width:600px)]:leading-[1.4]">Password reset by email isn&apos;t available yet.</p>
        </Card>
        <p className="mx-0 mt-[22px] mb-0 text-[14px] text-muted">
          <Link href="/login" className="text-primary underline underline-offset-[3px] decoration-[rgba(217,119,87,.4)] focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:2px]">Back to sign in</Link>
        </p>
      </div>
    </main>
  );
}
