import type { Metadata } from "next";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks, ScoreSection, BuiltBy, FinalBand } from "@/components/landing/Sections";
import { SourcesStrip } from "@/components/landing/SourcesMarquee";
import { Showcase } from "@/components/landing/Showcase";
import { LandingNav, LandingFooter, StickyOffer } from "@/components/landing/LandingChrome";

const TITLE = "sakto ka — Stop applying blind";
const DESCRIPTION =
  "See how well you fit any job before you apply. sakto ka scores every job against your resume, then helps you tailor it, write the cover letter and prepare. Free, no sign-up.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
    siteName: "sakto ka",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function LandingPage() {
  return (
    <div className="landing min-h-screen">
      <a
        href="#landing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <LandingNav />
      <main id="landing-main" tabIndex={-1} className="outline-none">
        <Hero />
        <SourcesStrip />
        <HowItWorks />
        <ScoreSection />
        <Showcase />
        <BuiltBy />
        <FinalBand />
      </main>
      <LandingFooter />
      <StickyOffer />
    </div>
  );
}
