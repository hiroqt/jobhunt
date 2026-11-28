"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Add01Icon as Plus,
  Notification01Icon as Bell,
  HelpCircleIcon as Help,
  Menu01Icon as Menu,
  CheckListIcon as ChecklistIcon,
  MagicWand01Icon as Wand,
  BookOpen01Icon as Book,
  SecurityCheckIcon as Shield,
  Delete02Icon as Trash,
} from "hugeicons-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { JobCaptureModal } from "@/components/jobs/JobCaptureModal";
import { PrivacyNoticeModal } from "@/components/layout/PrivacyNoticeModal";
import { Mascot } from "@/components/brand/Mascot";
import { Notification } from "@/types";
import { getNotifications, markAllNotificationsRead, markNotificationRead, resetGuestSession } from "@/lib/api";
import { notifyWorkspaceChanged, type AddJobPrefill } from "@/lib/events";
import { parseServerDate } from "@/lib/dates";
import { useOnboarding } from "@/context/OnboardingContext";
import { cn } from "@/lib/utils";

const TITLES: Record<string, string> = {
  "/app": "Home",
  "/searches": "Search jobs",
  "/jobs": "Jobs",
  "/resume": "Resume",
  "/prep": "Interview prep",
  "/profile": "Profile",
  "/mcp": "AI agents",
  "/help": "Help",
};

function timeAgo(iso: string) {
  const at = parseServerDate(iso);
  if (!at) return "";
  const s = Math.max(0, (Date.now() - at.getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export const Header: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { openWizard, setChecklistHidden } = useOnboarding();
  const [addOpen, setAddOpen] = useState(false);
  const [addPrefill, setAddPrefill] = useState<AddJobPrefill | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);

  const title = TITLES[pathname] ?? TITLES["/" + pathname.split("/")[1]] ?? "sakto ka";

  async function loadNotifications() {
    try {
      const data = await getNotifications(10);
      setNotifications(data.notifications);
      setUnread(data.unread_count);
    } catch {
      // backend asleep; try again on the next tick
    }
  }

  useEffect(() => {
    loadNotifications();
    const t = setInterval(loadNotifications, 30000);
    const openAdd = (e: Event) => {
      const detail = (e as CustomEvent<AddJobPrefill | undefined>).detail;
      setAddPrefill(detail ?? null);
      setAddOpen(true);
    };
    window.addEventListener("open-add-job", openAdd);
    return () => {
      clearInterval(t);
      window.removeEventListener("open-add-job", openAdd);
    };
  }, []);

  async function openNotification(n: Notification) {
    if (!n.read) {
      markNotificationRead(n.id).catch(() => {});
      setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
      setUnread((u) => Math.max(0, u - 1));
    }
    if (n.data?.job_id) router.push("/jobs");
    else if (n.data?.search_id) router.push("/searches");
  }

  async function markAll() {
    await markAllNotificationsRead().catch(() => {});
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnread(0);
  }

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-3 backdrop-blur-md sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("open-mobile-nav"))}
          aria-label="Open menu"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-foreground hover:bg-accent md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <h1 className="min-w-0 truncate font-display text-xl text-foreground sm:text-[1.35rem]">{title}</h1>

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {/* Notifications */}
          <DropdownMenu onOpenChange={(o) => o && loadNotifications()}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} className="relative">
                <Bell className="h-5 w-5" />
                {unread > 0 && (
                  <span className="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-melon px-1 text-[10px] font-extrabold text-white ring-2 ring-background tabular">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[min(92vw,380px)] p-0">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <p className="font-display text-base">Notifications</p>
                {unread > 0 && (
                  <button type="button" onClick={markAll} className="text-xs font-bold text-muted-foreground hover:text-foreground">
                    Mark all as read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
                  <Mascot state="idle" size={64} />
                  <p className="text-sm font-bold text-foreground">All quiet for now</p>
                  <p className="text-xs text-muted-foreground">We'll tell you here when a search finds jobs or a follow-up is due.</p>
                </div>
              ) : (
                <div className="max-h-[60vh] overflow-y-auto p-1.5">
                  {notifications.map((n) => (
                    <DropdownMenuItem
                      key={n.id}
                      onSelect={() => openNotification(n)}
                      className="flex cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5"
                    >
                      <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-melon")} />
                      <span className="min-w-0">
                        <span className={cn("block text-sm", n.read ? "font-semibold text-muted-foreground" : "font-bold text-foreground")}>
                          {n.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground line-clamp-2">{n.message}</span>
                        <span className="mt-1 block text-[11px] text-muted-foreground/80">{timeAgo(n.created_at)}</span>
                      </span>
                    </DropdownMenuItem>
                  ))}
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Help & settings */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Help and settings">
                <Help className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuItem
                onSelect={() => {
                  setChecklistHidden(false);
                  router.push("/app");
                }}
                className="gap-3"
              >
                <ChecklistIcon className="h-4 w-4" /> Getting-started checklist
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={openWizard} className="gap-3">
                <Wand className="h-4 w-4" /> Run setup again
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="gap-3">
                <Link href="/help">
                  <Book className="h-4 w-4" /> Help &amp; FAQ
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setPrivacyOpen(true)} className="gap-3">
                <Shield className="h-4 w-4" /> Your data and privacy
              </DropdownMenuItem>
              <DropdownMenuSeparator className="my-1 h-px bg-border" />
              <DropdownMenuItem onSelect={() => setResetOpen(true)} className="gap-3 text-melon-ink focus:bg-melon-soft focus:text-melon-ink">
                <Trash className="h-4 w-4" /> Reset workspace
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button onClick={() => { setAddPrefill(null); setAddOpen(true); }} className="ml-1 px-4 sm:px-5" aria-label="Add a job by link or text">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add job</span>
          </Button>
        </div>
      </header>

      <JobCaptureModal isOpen={addOpen} initialUrl={addPrefill?.url} initialText={addPrefill?.text} onClose={() => { setAddOpen(false); setAddPrefill(null); }} onJobCreated={() => notifyWorkspaceChanged()} />
      <PrivacyNoticeModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />

      <Dialog open={resetOpen} onOpenChange={(o) => !resetting && setResetOpen(o)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Delete everything in this workspace?</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              This removes your profile, jobs, searches, applications and notes right away. You can't undo it.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setResetOpen(false)} disabled={resetting}>
              Keep my workspace
            </Button>
            <Button
              variant="destructive"
              disabled={resetting}
              onClick={async () => {
                setResetting(true);
                await resetGuestSession();
              }}
            >
              {resetting ? "Deleting…" : "Delete everything"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
