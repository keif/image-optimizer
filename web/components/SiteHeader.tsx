'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Blob from './Blob';

const LINKS = [
  { href: '/', label: 'Images' },
  { href: '/spritesheet', label: 'Sprite sheets' },
  { href: '/articles', label: 'Guides' },
];
const CLI_URL = 'https://github.com/keif/image-optimizer/blob/main/cli/README.md';
const REPO_URL = 'https://github.com/keif/image-optimizer';

const linkClass =
  'rounded-[10px] px-3.5 py-2 text-[15px] font-medium hover:bg-panel aria-[current=page]:bg-panel aria-[current=page]:font-bold';

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isCurrent = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="border-b">
      <div className="wrap flex flex-wrap items-center gap-x-7 py-3 tab:min-h-[72px]">
        <Link href="/" className="flex items-center gap-2.5 text-[22px] font-extrabold tracking-[-0.02em]">
          <Blob className="h-[30px] w-[34px] -rotate-3" />
          Squish
        </Link>
        <button
          type="button"
          className="btn btn-ghost btn-sm ml-auto tab:hidden"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen(!open)}
        >
          Menu
        </button>
        <nav
          id="site-nav"
          aria-label="Main"
          className={`${open ? 'flex' : 'hidden'} basis-full flex-col gap-1 pt-3 tab:flex tab:flex-1 tab:basis-auto tab:flex-row tab:items-center tab:pt-0`}
        >
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={linkClass}
              aria-current={isCurrent(href) ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          <a href={CLI_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
            CLI
          </a>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm mt-2 tab:mt-0 tab:ml-auto"
          >
            Source on GitHub
          </a>
        </nav>
      </div>
    </header>
  );
}
