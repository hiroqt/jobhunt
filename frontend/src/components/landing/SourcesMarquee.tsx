import React from "react";
import Image from "next/image";
import { Building03Icon as Building } from "hugeicons-react";
import { JOB_SOURCES } from "@/components/landing/data";
import { cn } from "@/lib/utils";

function SourceList({ copy }: { copy?: boolean }) {
  return (
    <ul className={cn("marquee-list flex shrink-0 items-center", copy && "marquee-copy")} aria-hidden={copy || undefined}>
      {JOB_SOURCES.map((s) => (
        <li key={s.id} className="mr-12 flex shrink-0 items-center gap-2.5">
          {s.logo ? (
            <Image
              src={s.logo}
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 rounded-[10px] bg-white object-contain ring-1 ring-border"
            />
          ) : (
            <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-white text-foreground ring-1 ring-border">
              <Building className="h-[18px] w-[18px]" />
            </span>
          )}
          <span className="whitespace-nowrap text-[15px] font-bold text-foreground">{s.name}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The job sources as an endless, slow marquee: two identical lists slide left
 * by exactly one list's width, so the loop has no seam. Hover stops it;
 * under reduced motion it becomes a still, wrapping list.
 */
export function SourcesStrip() {
  return (
    <section aria-labelledby="sources-title" className="px-4 pt-20 sm:px-6 sm:pt-24 lg:px-16">
      <div className="mx-auto max-w-[1240px] border-y border-border py-8">
        <h2 id="sources-title" className="text-center text-[15px] font-bold text-muted-foreground">
          One search covers 9 job sources
        </h2>
        <div className="marquee mt-5">
          <div className="marquee-track">
            <SourceList />
            <SourceList copy />
          </div>
        </div>
      </div>
    </section>
  );
}
