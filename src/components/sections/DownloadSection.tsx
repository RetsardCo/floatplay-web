import React, { useState } from 'react';
import { Check, Copy, Download, ExternalLink, ShieldCheck, Terminal } from 'lucide-react';
import { RELEASE } from '../../data/release';

export const DownloadSection: React.FC = () => {
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const verifyCmd = `Get-FileHash .\\${RELEASE.fileName} -Algorithm SHA256`;

  const copyText = async (text: string, which: 'hash' | 'cmd') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'hash') {
        setCopiedHash(true);
        window.setTimeout(() => setCopiedHash(false), 1800);
      } else {
        setCopiedCmd(true);
        window.setTimeout(() => setCopiedCmd(false), 1800);
      }
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section id="download" className="scroll-mt-20 mx-auto w-full max-w-6xl px-4 py-14 border-t border-[#262C3D]">
      <div className="rounded-3xl border border-[#333B52] bg-[#1E2230] p-6 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#333B52] bg-[#151822] px-3 py-1 font-mono text-xs text-[#2CE5C5]">
              <span>Release {RELEASE.tag}</span>
              <span className="text-[#8E9BB8]">·</span>
              <span>{RELEASE.platform}</span>
              <span className="text-[#8E9BB8]">·</span>
              <span>{RELEASE.sizeLabel}</span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-bold text-[#F0F3FA] sm:text-3xl">
              Download the standalone Windows binary
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A8B4CD]">
              No installer, no Electron runtime, and no network access required after download. Run{' '}
              <code className="rounded bg-[#151822] px-1.5 py-0.5 font-mono text-xs text-[#F0F3FA]">
                {RELEASE.fileName}
              </code>{' '}
              from any folder; Start with Windows is enabled by default so it boots hidden in the
              system tray (with persistent opt-out via the tray menu), and state saves automatically
              to{' '}
              <code className="rounded bg-[#151822] px-1.5 py-0.5 font-mono text-xs text-[#F0F3FA]">
                %APPDATA%\FloatPlay\state.bin
              </code>
              .
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={RELEASE.downloadUrl}
                download={RELEASE.fileName}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2CE5C5] px-6 text-sm font-semibold text-[#0B151A] shadow-lg shadow-[#2CE5C5]/15 transition-colors hover:bg-[#52F0D4]"
              >
                <Download className="h-4 w-4" />
                <span>Download {RELEASE.fileName}</span>
              </a>

              <a
                href={RELEASE.releaseDownloadUrl}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#333B52] bg-[#151822] px-5 text-sm font-medium text-[#F0F3FA] hover:border-[#2CE5C5]/60"
              >
                <span>GitHub Releases Mirror</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#A8B4CD]" />
              </a>

              <a
                href={RELEASE.releaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#333B52] bg-[#151822] px-4 text-sm font-medium text-[#A8B4CD] hover:border-[#2CE5C5]/60 hover:text-[#F0F3FA]"
              >
                <span>Release Notes</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#262C3D] bg-[#151822] p-3.5 text-xs leading-relaxed text-[#A8B4CD]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2CE5C5]" />
              <div>
                <span className="font-semibold text-[#F0F3FA]">Windows SmartScreen note:</span>{' '}
                Because the portable binary is unsigned, Windows may prompt &quot;More info -&gt;
                Run anyway&quot; on first launch. You can verify the SHA-256 checksum on the right
                or compile straight from{' '}
                <a
                  href={RELEASE.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[#2CE5C5] underline decoration-[#2CE5C5]/50 underline-offset-2 hover:text-[#52F0D4]"
                >
                  RetsardCo/floatplay
                </a>{' '}
                with <code className="font-mono text-[#F0F3FA]">cargo build --release</code>.
              </div>
            </div>
          </div>

          {/* Checksum & Build Terminal Card */}
          <div className="min-w-0 space-y-4 rounded-2xl border border-[#262C3D] bg-[#151822] p-5">
            <div className="flex items-center justify-between border-b border-[#262C3D] pb-3">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#F0F3FA]">
                <Terminal className="h-3.5 w-3.5 text-[#2CE5C5]" />
                Integrity Verification
              </span>
              <span className="font-mono text-[11px] text-[#8E9BB8]">
                {RELEASE.sizeBytes.toLocaleString()} bytes
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-[#A8B4CD]">
                <span>SHA-256 Checksum</span>
                <button
                  type="button"
                  onClick={() => copyText(RELEASE.sha256, 'hash')}
                  className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] text-[#2CE5C5] hover:bg-[#1E2230]"
                >
                  {copiedHash ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedHash ? 'Copied' : 'Copy Hash'}</span>
                </button>
              </div>
              <div className="mt-1.5 break-all rounded-lg border border-[#262C3D] bg-[#0D1017] p-2.5 font-mono text-[11px] text-[#F0F3FA]">
                {RELEASE.sha256}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-[#A8B4CD]">
                <span>PowerShell Check</span>
                <button
                  type="button"
                  onClick={() => copyText(verifyCmd, 'cmd')}
                  className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] text-[#2CE5C5] hover:bg-[#1E2230]"
                >
                  {copiedCmd ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedCmd ? 'Copied' : 'Copy Cmd'}</span>
                </button>
              </div>
              <pre className="mt-1.5 overflow-x-auto rounded-lg border border-[#262C3D] bg-[#0D1017] p-2.5 font-mono text-[11px] text-[#A8B4CD]">
                {verifyCmd}
              </pre>
            </div>

            <div>
              <div className="text-xs text-[#A8B4CD]">Build from Source</div>
              <pre className="mt-1.5 overflow-x-auto rounded-lg border border-[#262C3D] bg-[#0D1017] p-2.5 font-mono text-[11px] text-[#A8B4CD]">
{`git clone https://github.com/RetsardCo/floatplay.git
cd floatplay && cargo build --release`}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
