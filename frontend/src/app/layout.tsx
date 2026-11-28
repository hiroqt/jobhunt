import type { Metadata } from "next";
import { Figtree, M_PLUS_Rounded_1c, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { ThemeProvider } from "@/context/ThemeContext";
import { OnboardingProvider } from "@/context/OnboardingContext";
import { SetupWizard } from "@/components/onboarding/SetupWizard";
import { PaperDefs } from "@/components/brand/PaperDefs";
import { Analytics } from "@vercel/analytics/next";

const sansFont = Figtree({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const displayFont = M_PLUS_Rounded_1c({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["800"],
});

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "sakto ka — find jobs that fit you",
  description: "Find jobs, see exactly how well you fit each one, tailor your resume, and prepare for interviews. Free, no account needed.",
  icons: {
    icon: [
      { url: "/job_hunt.png", type: "image/png" },
    ],
    apple: [
      { url: "/job_hunt.png", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sansFont.variable} ${displayFont.variable} ${monoFont.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  var isDark = stored === 'dark' || ((!stored || stored === 'system') && prefersDark);
                  var root = document.documentElement;
                  if (isDark) {
                    root.classList.add('dark');
                    root.classList.remove('light');
                    root.style.colorScheme = 'dark';
                  } else {
                    root.classList.remove('dark');
                    root.classList.add('light');
                    root.style.colorScheme = 'light';
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="flex min-h-screen bg-background font-sans text-foreground antialiased">
        <PaperDefs />
        <ThemeProvider>
          <OnboardingProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-primary-foreground"
            >
              Skip to main content
            </a>
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
              <Header />
              <main
                id="main-content"
                tabIndex={-1}
                className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
              >
                {children}
              </main>
            </div>
            <SetupWizard />
          </OnboardingProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
