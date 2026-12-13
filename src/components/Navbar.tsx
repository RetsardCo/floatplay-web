import React from 'react';
import { Download, Github } from 'lucide-react';
import { RELEASE } from '../data/release';
import { CatMark } from './CatMark';

const NAV_LINKS = [
  { href: '#playground', label: 'Playground' },
  { href: '#captures', label: 'Captures' },
  { href: '#games', label: 'Games' },
  { href: '#footprint', label: 'Footprint' },
  { href: '#download', label: 'Download' },
];

export const Navbar: React.FC = () => {
  return (
    <header className="sticky top-4 z-40 mx-auto w-full max-w-6xl px-4">
      <nav
        aria-label="Primary navigation"
        className="fp-glass-pill mx-auto flex h-13 items-center justify-between gap-3 rounded-full px-3.5 sm:px-5 shadow-lg shadow-black/40"
      >
        <a
          href="#top"
          className="flex items-center gap-2.5 rounded-full py-1 pr-2 text-[#F0F3FA] transition-opacity hover:opacity-90"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1E2230] border border-[#333B52]">
            <CatMark size={20} />
          </span>
          <span className="font-display text-sm font-semibold tracking-tight text-[#F0F3FA]">
            FloatPlay
          </span>
          <span className="hidden lg:inline-flex items-center rounded-full bg-[#292F42] px-2 py-0.5 font-mono text-[11px] font-medium text-[#2CE5C5] border border-[#333B52]">
            {RELEASE.tag}
          </span>
        </a>

        <div className="hidden md:flex items-center gap-0.5">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-full px-2.5 lg:px-3 py-1.5 text-xs font-medium text-[#A8B4CD] transition-colors hover:bg-[#292F42] hover:text-[#F0F3FA]"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={RELEASE.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="FloatPlay source repository on GitHub"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#333B52] bg-[#1E2230] text-[#A8B4CD] transition-colors hover:border-[#2CE5C5]/60 hover:text-[#F0F3FA]"
          >
            <Github className="h-4 w-4" />
          </a>
          <a
            href={RELEASE.downloadUrl}
            download={RELEASE.fileName}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#2CE5C5] px-3.5 text-xs font-semibold text-[#0B151A] transition-colors hover:bg-[#52F0D4]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download</span>
            <span className="hidden lg:inline font-mono text-[11px] opacity-80">
              · {RELEASE.sizeLabel}
            </span>
          </a>
        </div>
      </nav>
    </header>
  );
};
