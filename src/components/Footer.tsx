import React from 'react';
import { RELEASE } from '../data/release';
import { CatMark } from './CatMark';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#262C3D] bg-[#0D1017] py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <CatMark size={20} />
          <span className="font-display text-sm font-semibold text-[#F0F3FA]">
            FloatPlay {RELEASE.tag}
          </span>
          <span className="text-xs text-[#8E9BB8]">· Pure-Rust offline desktop mini-games</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#A8B4CD]">
          <span>
            Source licensed under{' '}
            <a
              href={`${RELEASE.repoUrl}/blob/main/LICENSE`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F0F3FA] underline decoration-[#333B52] underline-offset-2 hover:text-[#2CE5C5]"
            >
              {RELEASE.license}
            </a>
          </span>
          <span>
            Inter subsets under{' '}
            <a
              href={`${RELEASE.repoUrl}/blob/main/NOTICE`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F0F3FA] underline decoration-[#333B52] underline-offset-2 hover:text-[#2CE5C5]"
            >
              {RELEASE.fontLicense}
            </a>
          </span>
          <a
            href={RELEASE.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[#2CE5C5] hover:text-[#52F0D4]"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
};
