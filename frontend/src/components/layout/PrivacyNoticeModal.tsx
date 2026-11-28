"use client";

import React from "react";
import {
  UserBlock01Icon as NoAccount,
  Clock01Icon as Clock,
  Delete02Icon as Trash,
  AiChat01Icon as Ai,
  Analytics01Icon as Chart,
  LinkSquare01Icon as LinkOut,
} from "hugeicons-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface PrivacyNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Every line here must match what the code does. See PRODUCT.md, "Honest by default". */
const FACTS = [
  {
    icon: NoAccount,
    title: "No account needed",
    body: "You never sign up. Each browser tab gets its own private workspace that other visitors can't see.",
  },
  {
    icon: Clock,
    title: "Temporary by design",
    body: "Your workspace is kept on our server only while you use it. It's deleted automatically after 1 hour without activity, and once you close this tab you can't get back to it.",
  },
  {
    icon: Trash,
    title: "Wipe it anytime",
    body: "Help → Reset workspace deletes your profile, jobs, searches and notes right away.",
  },
  {
    icon: Ai,
    title: "AI features use the provider you pick",
    body: "When you use an AI feature, the text involved (like your resume or a job post) is sent to that provider, such as OpenRouter or Google Gemini, and their terms apply. The free offline engine doesn't send it anywhere else.",
  },
  {
    icon: Chart,
    title: "Basic visit analytics",
    body: "We use Vercel Analytics to count page visits. It doesn't receive your resume or job data.",
  },
  {
    icon: LinkOut,
    title: "Job links go to the employer",
    body: "Opening a job takes you to the employer's or job board's own site. We never ask for or store your passwords for other sites.",
  },
];

export const PrivacyNoticeModal: React.FC<PrivacyNoticeModalProps> = ({ isOpen, onClose }) => (
  <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle className="font-display text-2xl">Your data and privacy</DialogTitle>
        <DialogDescription className="text-sm">What happens to the things you add to sakto ka.</DialogDescription>
      </DialogHeader>
      <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        {FACTS.map((f) => (
          <li key={f.title} className="flex gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-secondary text-foreground">
              <f.icon className="h-[18px] w-[18px]" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-foreground">{f.title}</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex justify-end pt-1">
        <Button onClick={onClose}>Got it</Button>
      </div>
    </DialogContent>
  </Dialog>
);
