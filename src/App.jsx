import React, { useState } from 'react';
import { ShopProvider } from './store/shopStore';
import OpeningCurtain from './sections/OpeningCurtain';
import FloatingMenu from './components/FloatingMenu';
import HeroSection from './sections/HeroSection';
import SixMoodsSection from './sections/SixMoodsSection';
import TryTheLookSection from './sections/TryTheLookSection';
import TheMuseSection from './sections/TheMuseSection';
import ForeverSareeSection from './sections/ForeverSareeSection';
import TheRackSection from './sections/TheRackSection';
import SilkInMotionSection from './sections/SilkInMotionSection';
import BridalSection from './sections/BridalSection';
import LoomSection from './sections/LoomSection';
import FooterSection from './sections/FooterSection';
import JellyRibbon from './components/JellyRibbon';
import ShopDrawers from './components/ShopDrawers';

export default function App() {
  const [introDone, setIntroDone] = useState(false);

  return (
    <ShopProvider>
      <div className="aruvi-app">
        {!introDone && <OpeningCurtain onDone={() => setIntroDone(true)} />}
        <FloatingMenu />
        <main>
          <HeroSection />
          <SixMoodsSection />
          <TryTheLookSection />
          <TheMuseSection />
          <ForeverSareeSection />
          <TheRackSection />
          <SilkInMotionSection />
          <BridalSection />
          <LoomSection />
          <FooterSection />
        </main>
        <JellyRibbon />
        <ShopDrawers />
      </div>
    </ShopProvider>
  );
}
