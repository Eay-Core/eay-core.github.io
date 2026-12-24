import { AsciiMonogram } from '@/components/ascii/AsciiMonogram';
import { EAY_MARK_PATHS } from '@/components/EayMark';
import { CapabilitiesSection } from '@/components/sections/CapabilitiesSection';
import { CommunitySection, FooterSection } from '@/components/sections/CommunityFooter';
import { HeroSection } from '@/components/sections/HeroSection';
import { InstallSection } from '@/components/sections/InstallSection';
import { Navbar } from '@/components/sections/Navbar';
import { ProductsSection } from '@/components/sections/ProductsSection';
import { WhySection } from '@/components/sections/WhySection';
import { WorksWithSection } from '@/components/sections/WorksWithSection';

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="btn-primary sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-40"
      >
        Skip to content
      </a>
      <AsciiMonogram ribsPaths={EAY_MARK_PATHS.ribs} letterPaths={EAY_MARK_PATHS.letters} />
      <Navbar />
      <main id="main" className="relative z-10">
        <HeroSection />
        <ProductsSection />
        <WorksWithSection />
        <CapabilitiesSection />
        <WhySection />
        <InstallSection />
        <CommunitySection />
      </main>
      <FooterSection />
    </>
  );
}
