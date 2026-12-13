import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { DesktopStage } from './components/FloatingWindow/DesktopStage';
import { GameTabId } from './components/FloatingWindow/FloatPlayWindow';
import { AppReelGallery } from './components/sections/AppReelGallery';
import { GamesShowcase } from './components/sections/GamesShowcase';
import { FootprintInspector } from './components/sections/FootprintInspector';
import { KeycapDeck } from './components/sections/KeycapDeck';
import { DownloadSection } from './components/sections/DownloadSection';
import { Footer } from './components/Footer';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<GameTabId>('runner');
  const [puzzleSceneTrigger, setPuzzleSceneTrigger] = useState<
    { index: number; nonce: number } | undefined
  >(undefined);
  const [chessModeTrigger, setChessModeTrigger] = useState<
    { mode: 'ai' | 'mate'; nonce: number } | undefined
  >(undefined);

  const launchGameInHero = (
    tab: GameTabId,
    opts?: { puzzleScene?: number; chessMode?: 'ai' | 'mate' },
  ) => {
    setActiveTab(tab);
    if (typeof opts?.puzzleScene === 'number') {
      const idx = opts.puzzleScene;
      setPuzzleSceneTrigger((prev) => ({ index: idx, nonce: (prev?.nonce ?? 0) + 1 }));
    }
    if (opts?.chessMode) {
      const mode = opts.chessMode;
      setChessModeTrigger((prev) => ({ mode, nonce: (prev?.nonce ?? 0) + 1 }));
    }
    const el = document.getElementById('playground');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div id="top" className="min-h-screen bg-[#0D1017] fp-grid-bg text-[#F0F3FA]">
      <Navbar />
      <main>
        <DesktopStage
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          puzzleSceneTrigger={puzzleSceneTrigger}
          chessModeTrigger={chessModeTrigger}
        />
        <AppReelGallery onLaunchGame={(tab) => launchGameInHero(tab)} />
        <GamesShowcase onLaunchGame={launchGameInHero} />
        <FootprintInspector />
        <KeycapDeck />
        <DownloadSection />
      </main>
      <Footer />
    </div>
  );
};

export default App;
