"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGroup, motion } from "motion/react";
import {
  Home03Icon as HomeIcon,
  Search01Icon as SearchIcon,
  Briefcase01Icon as Briefcase,
  File01Icon as FileText,
  Mail01Icon as Mail,
  Mortarboard01Icon as GraduationCap,
  UserCircleIcon as UserIcon,
  BotIcon as Bot,
  Cancel01Icon as X,
} from "hugeicons-react";
import { Job } from "@/types";
import { CoverLetterSidebar } from "@/components/jobs/CoverLetterSidebar";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { AppLogo } from "@/components/layout/AppLogo";
import { useOnboarding } from "@/context/OnboardingContext";
import { TikTokIcon, GitHubIcon } from "@/components/layout/SocialIcons";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

type Flavour = "home" | "find" | "apply" | "prepare" | "settings";

interface NavItem {
  name: string;
  href?: string;
  action?: "cover-letters";
  icon: React.ElementType;
}

const GROUPS: { label?: string; flavour: Flavour; items: NavItem[] }[] = [
  { flavour: "home", items: [{ name: "Home", href: "/app", icon: HomeIcon }] },
  {
    label: "Find",
    flavour: "find",
    items: [
      { name: "Search jobs", href: "/searches", icon: SearchIcon },
      { name: "Jobs", href: "/jobs", icon: Briefcase },
    ],
  },
  {
    label: "Apply",
    flavour: "apply",
    items: [
      { name: "Resume", href: "/resume", icon: FileText },
      { name: "Cover letters", action: "cover-letters", icon: Mail },
    ],
  },
  {
    label: "Prepare",
    flavour: "prepare",
    items: [{ name: "Interview prep", href: "/prep", icon: GraduationCap }],
  },
  {
    label: "Settings",
    flavour: "settings",
    items: [
      { name: "Profile", href: "/profile", icon: UserIcon },
      { name: "AI agents", href: "/mcp", icon: Bot },
    ],
  },
];

const TILE: Record<Flavour, { idle: string; active: string }> = {
  home: { idle: "text-mango", active: "bg-mango text-mango-ink" },
  find: { idle: "text-cala", active: "bg-cala text-[hsl(96_70%_12%)]" },
  apply: { idle: "text-mango", active: "bg-mango text-mango-ink" },
  prepare: { idle: "text-melon", active: "bg-melon text-[hsl(357_70%_14%)]" },
  settings: { idle: "text-rail-muted", active: "bg-rail-foreground text-rail" },
};

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { profile } = useOnboarding();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const [coverLetterOpen, setCoverLetterOpen] = useState(false);
  const [coverLetterJob, setCoverLetterJob] = useState<Job | null>(null);
  const [coverLetterUrl, setCoverLetterUrl] = useState<string>("");
  const [coverLetterTab, setCoverLetterTab] = useState<"link" | "job" | undefined>(undefined);

  useEffect(() => {
    const openStudio = (e: Event) => {
      // Each open starts from what the caller passed, so an old job never lingers.
      const detail = (e as CustomEvent).detail || {};
      setCoverLetterJob(detail.job ?? null);
      setCoverLetterUrl(detail.url ?? "");
      setCoverLetterTab(detail.tab);
      setCoverLetterOpen(true);
    };
    const openNav = () => setMobileOpen(true);
    window.addEventListener("open-cover-letter-studio", openStudio);
    window.addEventListener("open-mobile-nav", openNav);
    return () => {
      window.removeEventListener("open-cover-letter-studio", openStudio);
      window.removeEventListener("open-mobile-nav", openNav);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setPendingHref(null);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const name = profile?.full_name?.trim();
  const skills = profile?.skills.length ?? 0;

  // layoutRoot: the rail is sticky, so the active pill measures against the rail, not the scrolled page.
  const content = (
    <motion.div layoutRoot className="flex h-full flex-col bg-rail text-rail-foreground">
      <div className="flex items-center justify-between px-5 pb-4 pt-5">
        <Link href="/app" className="flex items-center gap-2.5 rounded-xl focus-visible:ring-offset-rail">
          <AppLogo size="md" />
          <span className="font-display text-[1.45rem] leading-none text-mango">sakto ka</span>
        </Link>
        {mobileOpen && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="grid h-9 w-9 place-items-center rounded-full text-rail-foreground hover:bg-rail-raised md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <motion.nav layoutScroll aria-label="Main" className="isolate flex-1 space-y-5 overflow-y-auto px-3 pb-4 pt-1">
        {GROUPS.map((group) => (
          <div key={group.flavour}>
            {group.label && (
              <p className="px-3 pb-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-rail-muted">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const matches = (path: string) =>
                  item.href ? (item.href === "/app" ? path === "/app" : path.startsWith(item.href)) : false;
                const current = matches(pathname);
                const active = matches(pendingHref ?? pathname);
                const Icon = item.icon;
                const inner = (
                  <>
                    {/* One raised pill that travels to the page you open, so the move between sections is visible. */}
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 rounded-xl bg-rail-raised"
                      />
                    )}
                    <span
                      className={cn(
                        "relative grid h-8 w-8 place-items-center rounded-[10px] transition-colors duration-200",
                        active ? TILE[group.flavour].active : cn("bg-rail-raised/0", TILE[group.flavour].idle)
                      )}
                    >
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <span className="relative">{item.name}</span>
                  </>
                );
                const cls = cn(
                  "relative flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-[15px] font-semibold transition-colors duration-200 focus-visible:ring-offset-rail",
                  active ? "text-white" : "text-rail-foreground/85 hover:bg-rail-raised/60 hover:text-white"
                );
                return (
                  <li key={item.name}>
                    {item.href ? (
                      <Link
                        href={item.href}
                        aria-current={current ? "page" : undefined}
                        className={cls}
                        onClick={(e) => {
                          // A plain click: show the move now rather than when the route commits.
                          if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) setPendingHref(item.href!);
                        }}
                      >
                        {inner}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className={cls}
                        onClick={() => {
                          setCoverLetterJob(null);
                          setCoverLetterUrl("");
                          setCoverLetterTab(undefined);
                          setCoverLetterOpen(true);
                          setMobileOpen(false);
                        }}
                      >
                        {inner}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </motion.nav>

      <div className="space-y-3 border-t border-rail-raised px-4 py-4">
        <Link
          href="/profile"
          className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-rail-raised focus-visible:ring-offset-rail"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-rail-raised font-display text-sm text-mango">
            {name ? name.charAt(0).toUpperCase() : "?"}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-white">{name || "Your profile"}</span>
            <span className="block truncate text-xs text-rail-muted">
              {skills ? `${skills} skills on file` : name ? "Add your skills" : "Not set up yet"}
            </span>
          </span>
        </Link>

        <div className="flex items-center justify-between px-2 text-xs font-semibold text-rail-muted">
          <span>Theme</span>
          <ThemeToggle tone="rail" />
        </div>

        <iframe
          src="https://appbuildersph.com/embed/apps/sakto-ka"
          title="Vote for sakto ka on App Builders PH"
          width="320"
          height="72"
          style={{ border: 0 }}
          className="w-full max-w-full rounded-lg"
          loading="lazy"
          scrolling="no"
        />

        <div className="flex items-center justify-between gap-2 px-2 text-xs text-rail-muted">
          <span>
            Made by{" "}
            <a
              href="https://github.com/hiroqt"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-rail-foreground underline-offset-2 hover:underline"
            >
              Arnel Baylon
            </a>
          </span>
          <span className="flex items-center gap-1">
            <a
              href="https://github.com/hiroqt"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub: @hiroqt"
              className="grid h-7 w-7 place-items-center rounded-full hover:bg-rail-raised hover:text-white"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://www.tiktok.com/@yheelllls"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok: @yheelllls"
              className="grid h-7 w-7 place-items-center rounded-full hover:bg-rail-raised hover:text-white"
            >
              <TikTokIcon className="h-3.5 w-3.5" />
            </a>
          </span>
        </div>
      </div>
    </motion.div>
  );

  return (
    <MotionProvider>
      <aside className="sticky top-0 z-30 hidden h-screen w-64 shrink-0 border-r border-rail-raised md:flex md:flex-col">
        <LayoutGroup id="rail">{content}</LayoutGroup>
      </aside>

      {mobileOpen && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[hsl(200_10%_9%/0.5)] animate-in fade-in duration-200"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto shadow-2xl animate-in slide-in-from-left duration-300">
            <LayoutGroup id="drawer">{content}</LayoutGroup>
          </div>
        </div>
      )}

      <CoverLetterSidebar
        isOpen={coverLetterOpen}
        onClose={() => setCoverLetterOpen(false)}
        initialJob={coverLetterJob}
        initialUrl={coverLetterUrl}
        initialTab={coverLetterTab}
      />
    </MotionProvider>
  );
};
