"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight01Icon as ArrowRight } from "hugeicons-react";
import { AppLogo } from "@/components/layout/AppLogo";
import { buttonVariants } from "@/components/ui/button";
import { TikTokIcon, GitHubIcon } from "@/components/layout/SocialIcons";
import { cn } from "@/lib/utils";

export function LandingNav() {
  return (
    <header className="relative z-20 px-4 sm:px-6 lg:px-16">
      <nav aria-label="Main" className="mx-auto flex h-20 max-w-[1312px] items-center gap-6 lg:gap-9">
        <Link href="/" className="flex items-center gap-2.5 rounded-xl" aria-label="sakto ka, home">
          <AppLogo size="md" className="[&_path:first-child]:stroke-foreground [&_path:first-child]:[stroke-width:2]" />
          <span className="font-display text-[1.6rem] leading-none text-foreground">sakto ka</span>
        </Link>
        <a href="#how" className="hidden text-[15px] font-bold text-foreground/80 hover:text-foreground md:inline">
          How it works
        </a>
        <a href="#features" className="hidden text-[15px] font-bold text-foreground/80 hover:text-foreground md:inline">
          What it does
        </a>
        <Link href="/app" className={cn(buttonVariants({ variant: "default" }), "ml-auto h-11 px-5 sm:px-6")}>
          Open the app
        </Link>
      </nav>
    </header>
  );
}

/**
 * Larpr-style offer bar: appears once the hero's paste form has scrolled away,
 * hides again at the closing band so the offer never shows twice.
 */
export function StickyOffer() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const offer = document.getElementById("hero-offer");
    const close = document.getElementById("closing-offer");
    let offerGone = false;
    let closeIn = false;
    const update = () => setShow(offerGone && !closeIn);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === offer) offerGone = !e.isIntersecting && e.boundingClientRect.top < 0;
        if (e.target === close) closeIn = e.isIntersecting;
      }
      update();
    });
    if (offer) io.observe(offer);
    if (close) io.observe(close);
    return () => io.disconnect();
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-x-3 bottom-3 z-40 flex justify-center transition-[opacity,transform] duration-300 ease-out-expo sm:bottom-5",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      )}
      aria-hidden={!show}
    >
      <div className="flex w-full max-w-xl items-center gap-3 rounded-full border border-border bg-card py-2 pl-5 pr-2 text-foreground shadow-lift sm:w-auto sm:gap-5">
        <p className="min-w-0 flex-1 truncate text-[14px] font-bold sm:text-[15px]">
          Free<span className="hidden sm:inline"> · no sign-up · your workspace stays private</span>
          <span className="sm:hidden">, no sign-up</span>
        </p>
        <Link
          href="/app"
          tabIndex={show ? 0 : -1}
          className={cn(buttonVariants({ variant: "next" }), "h-10 shrink-0 px-5")}
        >
          Start free <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

export function LandingFooter() {
  return (
    <footer className="px-4 pb-28 pt-12 sm:px-6 lg:px-16">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 border-t border-border pt-8 sm:flex-row sm:items-center">
        <Link href="/" className="flex items-center gap-2.5">
          <AppLogo size="sm" className="[&_path:first-child]:stroke-foreground [&_path:first-child]:[stroke-width:2]" />
          <span className="font-display text-xl leading-none text-foreground">sakto ka</span>
        </Link>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-bold text-muted-foreground">
          <Link href="/app" className="hover:text-foreground">Open the app</Link>
          <Link href="/help" className="hover:text-foreground">Help &amp; FAQ</Link>
          <a href="#how" className="hover:text-foreground">How it works</a>
        </nav>
        <p className="flex items-center gap-2 text-[14px] text-muted-foreground sm:ml-auto">
          Made by Arnel Baylon
          <a href="https://github.com/hiroqt" target="_blank" rel="noopener noreferrer" aria-label="GitHub: @hiroqt" className="grid h-8 w-8 place-items-center rounded-full hover:bg-accent hover:text-foreground">
            <GitHubIcon className="h-4 w-4" />
          </a>
          <a href="https://www.tiktok.com/@yheelllls" target="_blank" rel="noopener noreferrer" aria-label="TikTok: @yheelllls" className="grid h-8 w-8 place-items-center rounded-full hover:bg-accent hover:text-foreground">
            <TikTokIcon className="h-4 w-4" />
          </a>
        </p>
      </div>
      <p className="mx-auto mt-6 max-w-[1240px] text-[12.5px] text-muted-foreground">
        Job site names and logos belong to their owners. sakto ka isn&apos;t affiliated with them; it reads their public
        listings.
      </p>
    </footer>
  );
}
