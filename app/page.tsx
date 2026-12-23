import { Navbar } from '@/components/Navbar';
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider';
import { RoofLabSection } from '@/components/RoofLabSection';
import { ServicesSection } from '@/components/ServicesSection';
import { EstimatorSection } from '@/components/EstimatorSection';
import { ShowcaseReviewsSection } from '@/components/ShowcaseReviewsSection';
import { InspectionTerminalSection } from '@/components/InspectionTerminalSection';
import { InspectionModal } from '@/components/InspectionModal';
import { Footer } from '@/components/Footer';

export default function HomePage() {
  return (
    <SmoothScrollProvider>
      <Navbar />

      <main>
        {/* 3-Act Scroll-Driven 3D Architectural Roof Lab */}
        <RoofLabSection />

        {/* Core Roofing Services Engineering Showcase */}
        <ServicesSection />

        {/* Interactive 3-Step Cost Estimator (Synced with 3D Roof Material) */}
        <EstimatorSection />

        {/* Before/After Project Showcase, 3D Review Deck & Kinetic Trust Section */}
        <ShowcaseReviewsSection />

        {/* Interactive Mission-Control Inspection Dispatch Terminal */}
        <InspectionTerminalSection />
      </main>

      <Footer />
      <InspectionModal />
    </SmoothScrollProvider>
  );
}
