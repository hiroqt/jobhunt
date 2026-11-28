"use client";

import React, { useState, useEffect } from "react";
import {
  Copy01Icon as Copy,
  Tick02Icon as Check,
  CommandLineIcon as Terminal,
  FlashIcon as Zap,
  ViewIcon as Eye,
  ViewOffSlashIcon as EyeOff,
  Key01Icon as Key,
  CheckmarkCircle01Icon as CheckCircle,
  BotIcon as Bot
} from "hugeicons-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { getGuestSessionId } from "@/lib/api";

/** Outline capsule that flips its label and icon once the text is on the clipboard. */
const CopyButton: React.FC<{
  copied: boolean;
  onClick: () => void;
  label: React.ReactNode;
  copiedLabel: React.ReactNode;
  className?: string;
}> = ({ copied, onClick, label, copiedLabel, className }) => (
  <Button size="sm" variant="outline" onClick={onClick} className={className ? `shrink-0 ${className}` : "shrink-0"}>
    {copied ? <Check className="h-4 w-4 text-cala-ink" /> : <Copy className="h-4 w-4" />}
    <span>{copied ? copiedLabel : label}</span>
  </Button>
);

const PACK = "paper rounded-pack p-5 sm:p-6";
const WELL = "rounded-xl bg-muted px-4 py-3.5 text-foreground";
const STEP_TITLE = "flex items-start gap-2.5 text-base font-extrabold leading-snug text-foreground";
const STEP_ICON = "mt-0.5 h-[18px] w-[18px] shrink-0 text-muted-foreground";
const STEP_TEXT = "mt-1 text-[15px] leading-relaxed text-muted-foreground";
const INLINE_CODE = "rounded-md bg-muted px-1.5 py-0.5 font-mono text-[13px] text-foreground break-all";

export default function McpPage() {
  const [sessionId, setSessionId] = useState<string>("guest_default");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showSessionId, setShowSessionId] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSessionId(getGuestSessionId());
    }
  }, []);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  // Instant Prompt for Claude (recognized immediately in Claude Web & Desktop without errors)
  const claudePrompt = `You are my Sakto Ka Job Hunt Pipeline AI Assistant.
Your mission is to help me find remote and local jobs, evaluate if I qualify based on my skills, prepare for interviews, and organize my job applications.

How you help me:
1. Job Search & Fit: When I ask for jobs (e.g. "find remote software engineer jobs"), help me discover relevant opportunities and analyze my qualification score.
2. Qualification Scoring: Evaluate job requirements against my background:
   - 80%+ -> Strong Match (APPLY)
   - 60-79% -> Moderate Fit (REVIEW)
   - Below 60% -> Skill Gap (SKIP)
3. Interview & Prep: Help generate tailored technical questions, STAR behavioral frameworks, and follow-up emails.

Endpoints for live data:
- MCP SSE Endpoint: https://jobhunt-1e11.onrender.com/mcp/sse
- OpenAPI Specs: https://saktoka.click/openapi.json
- Authentication: None required (Public Guest Access)

Please confirm you are ready by introducing yourself as my Sakto Ka Job Assistant and ask what roles or skills I want to focus on!`;

  // 1-Line Terminal Auto-Setup for Claude Desktop
  const claudeTerminalCommand = `curl -s https://saktoka.click/setup-claude.sh | bash`;

  // Claude Desktop manual config JSON
  const claudeDesktopConfigJson = JSON.stringify(
    {
      mcpServers: {
        "sakto-ka": {
          "command": "npx",
          "args": ["-y", "mcp-remote", "https://jobhunt-1e11.onrender.com/mcp/sse"]
        }
      }
    },
    null,
    2
  );

  // Instant Prompt for ChatGPT & Codex
  const chatGptPrompt = `You are my Sakto Ka Job Hunt Pipeline AI Assistant.
Your mission is to help me discover jobs, evaluate qualification match scores, prepare for interviews, and manage my job search.

When I chat with you:
1. Job Search: Help me find remote or local opportunities matching my skills and experience.
2. Match Scoring: When I share job descriptions or links, score my match percentage (Apply / Review / Skip).
3. Interview Prep: Generate technical questions, STAR-method answers, and polite follow-up emails.

Live Endpoints:
- OpenAPI Action Schema: https://saktoka.click/openapi.json
- MCP SSE Stream: https://jobhunt-1e11.onrender.com/mcp/sse
- Authentication: None required (Public Guest Access)

Please confirm your readiness by introducing yourself as my Sakto Ka Job Assistant and ask me what kind of jobs I am looking for!`;

  // OpenAPI action URL for ChatGPT Custom GPT Actions
  const openApiSchemaUrl = "https://saktoka.click/openapi.json";

  // Cursor / AI Agent MCP snippet
  const agentMcpSnippet = JSON.stringify(
    {
      mcpServers: {
        "sakto-ka": {
          "url": "https://jobhunt-1e11.onrender.com/mcp/sse"
        }
      }
    },
    null,
    2
  );

  const samplePrompts = [
    {
      id: "search",
      title: "Find Remote Software Engineer Jobs",
      category: "Job Search",
      prompt:
        "Find me remote software engineer jobs with no minimum salary. Match them against my resume and show me the top 3 best fits.",
    },
    {
      id: "evaluate",
      title: "Check Fit for a Specific Job Link",
      category: "Match Check",
      prompt:
        "Here is a job posting: https://example.com/job-post. Review the requirements and tell me if I am qualified and what skills I might be missing.",
    },
    {
      id: "save",
      title: "Save an Opportunity to My Tracker",
      category: "Track Applications",
      prompt:
        "Save the top matching job to my sakto ka applications board so I can track it.",
    },
    {
      id: "prep",
      title: "Prepare for an Upcoming Interview",
      category: "Interview Help",
      prompt:
        "I have an interview coming up for a Software Engineer role at CloudScale AI. Give me likely technical questions and sample STAR-method answers.",
    },
    {
      id: "followup",
      title: "Write a Follow-Up Email",
      category: "Email Draft",
      prompt:
        "It's been 5 days since I submitted my application for the remote developer position. Draft a polite, friendly follow-up email for me.",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-12 pb-12">
      {/* Intro */}
      <header className="max-w-3xl space-y-3">
        <h2 className="text-balance font-display text-[1.75rem] leading-tight text-foreground sm:text-[2rem]">
          Chat with Your AI Assistant to <span>Find & Manage Jobs</span>
        </h2>
        <p className="text-[15px] leading-relaxed text-muted-foreground sm:text-base">
          Connect <span className="font-bold text-foreground">Claude</span> (Web & Desktop) or <span className="font-bold text-foreground">ChatGPT / Codex</span> to{" "}
          <span className="font-bold text-foreground">sakto ka</span>. Simply copy the setup prompt below to start searching for remote roles, scoring your qualifications, and preparing interview answers directly in conversation.
        </p>
      </header>

      {/* Main Connection Hub */}
      <section aria-labelledby="mcp-connect-title" className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="mcp-connect-title" className="font-display text-2xl text-foreground">Choose Your Assistant</h2>
            <p className="mt-1 text-[15px] text-muted-foreground">
              Copy the prompt or run the 1-click command for your platform.
            </p>
          </div>

          {/* Session ID Viewer */}
          <div className="paper-slip flex items-center gap-3 self-start py-2 pl-4 pr-2 sm:self-auto">
            <Key className="h-4 w-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <span className="block text-xs font-bold text-muted-foreground">Your Session ID</span>
              <span className="block break-all font-mono text-[13px] font-medium text-foreground">
                {showSessionId ? sessionId : `${sessionId.slice(0, 10)}••••••••`}
              </span>
            </div>
            <div className="ml-1 flex shrink-0 items-center gap-1">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setShowSessionId(!showSessionId)}
                className="h-9 w-9 text-muted-foreground hover:text-foreground"
                title={showSessionId ? "Hide Session ID" : "Show Session ID"}
                aria-label={showSessionId ? "Hide Session ID" : "Show Session ID"}
              >
                {showSessionId ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              <Button
                size="icon"
                variant="outline"
                onClick={() => handleCopy("session-id", sessionId)}
                className="h-9 w-9"
                title="Copy Session ID"
                aria-label="Copy Session ID"
              >
                {copiedKey === "session-id" ? <Check className="h-4 w-4 text-cala-ink" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>

        <Tabs defaultValue="claude" className="w-full">
          <TabsList className="grid w-full grid-cols-2 sm:inline-grid sm:w-auto">
            <TabsTrigger value="claude" className="px-3 text-[13px] sm:px-5 sm:text-sm">Claude (Web & Desktop)</TabsTrigger>
            <TabsTrigger value="chatgpt" className="px-3 text-[13px] sm:px-5 sm:text-sm">ChatGPT & Codex</TabsTrigger>
          </TabsList>

          {/* CLAUDE TAB */}
          <TabsContent value="claude" className="mt-6 space-y-5">
            {/* Option 1: Instant Prompt for Any Claude Chat */}
            <div className={`${PACK} space-y-4`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h3 className={STEP_TITLE}>
                    <Zap className={STEP_ICON} />
                    1. Copy & Paste Setup Prompt (Claude Web & Desktop)
                  </h3>
                  <p className={STEP_TEXT}>
                    Paste this directly into Claude. Claude will immediately introduce itself as your Sakto Ka assistant with zero setup errors.
                  </p>
                </div>
                <CopyButton
                  copied={copiedKey === "claude-prompt"}
                  onClick={() => handleCopy("claude-prompt", claudePrompt)}
                  label="Copy Prompt"
                  copiedLabel="Copied Prompt!"
                  className="self-start"
                />
              </div>
              <pre className={`${WELL} max-h-64 overflow-y-auto whitespace-pre-wrap break-words font-sans text-[13px] leading-relaxed`}>
                {claudePrompt}
              </pre>
            </div>

            {/* Option 2: 1-Click Terminal Setup for Claude Desktop */}
            <div className={`${PACK} space-y-4`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h3 className={STEP_TITLE}>
                    <Terminal className={STEP_ICON} />
                    2. Automatic 1-Click Setup for Claude Desktop (macOS / Linux)
                  </h3>
                  <p className={STEP_TEXT}>
                    Want Claude Desktop to run live searches natively? Run this single command in your Terminal:
                  </p>
                </div>
                <CopyButton
                  copied={copiedKey === "claude-terminal"}
                  onClick={() => handleCopy("claude-terminal", claudeTerminalCommand)}
                  label="Copy Command"
                  copiedLabel="Copied Command!"
                  className="self-start"
                />
              </div>
              <div className={`${WELL} overflow-x-auto font-mono text-[13px]`}>
                <code className="whitespace-nowrap">{claudeTerminalCommand}</code>
              </div>
              <p className="text-[13px] leading-relaxed text-muted-foreground">
                This command automatically configures <code className={INLINE_CODE}>claude_desktop_config.json</code>. Restart Claude Desktop after running.
              </p>

              {/* Option 3: Manual JSON Config */}
              <div className="space-y-3 border-t border-border pt-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-bold text-foreground">
                    Or manual Claude Desktop config (<code className={INLINE_CODE}>claude_desktop_config.json</code>):
                  </p>
                  <CopyButton
                    copied={copiedKey === "claude-desktop-json"}
                    onClick={() => handleCopy("claude-desktop-json", claudeDesktopConfigJson)}
                    label="Copy JSON"
                    copiedLabel="Copied!"
                    className="self-start sm:self-auto"
                  />
                </div>
                <pre className={`${WELL} overflow-x-auto font-mono text-[13px] leading-relaxed`}>
                  {claudeDesktopConfigJson}
                </pre>
              </div>
            </div>

            {/* Install Permanently in Claude Web */}
            <div className="paper-slip paper-cala p-5">
              <h4 className={STEP_TITLE}>
                <Bot className={STEP_ICON} />
                Install Permanently in Claude Web (Projects)
              </h4>
              <p className="mt-1.5 text-[15px] leading-relaxed text-secondary-foreground/80">
                To keep Sakto Ka permanently in your Claude Web sidebar like an installed plugin: go to{" "}
                <span className="font-bold text-foreground">claude.ai ➔ Projects ➔ Create Project</span> ("Sakto Ka"), and paste the setup prompt above into{" "}
                <span className="font-bold text-foreground">Project Instructions</span>. Every chat created inside that project will automatically act as your Job Search Assistant without pasting prompts again!
              </p>
            </div>
          </TabsContent>

          {/* CHATGPT & CODEX TAB */}
          <TabsContent value="chatgpt" className="mt-6 space-y-5">
            {/* Option 1: Instant Prompt for ChatGPT Chat */}
            <div className={`${PACK} space-y-4`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h3 className={STEP_TITLE}>
                    <Zap className={STEP_ICON} />
                    1. Copy & Paste Setup Prompt (ChatGPT & Codex)
                  </h3>
                  <p className={STEP_TEXT}>
                    Paste this into any ChatGPT or Codex chat window. The AI recognizes it immediately with zero errors.
                  </p>
                </div>
                <CopyButton
                  copied={copiedKey === "chatgpt-prompt"}
                  onClick={() => handleCopy("chatgpt-prompt", chatGptPrompt)}
                  label="Copy Prompt"
                  copiedLabel="Copied Prompt!"
                  className="self-start"
                />
              </div>
              <pre className={`${WELL} max-h-64 overflow-y-auto whitespace-pre-wrap break-words font-sans text-[13px] leading-relaxed`}>
                {chatGptPrompt}
              </pre>
            </div>

            {/* Option 2: ChatGPT Custom GPT / Action Connection */}
            <div className={`${PACK} space-y-4`}>
              <div>
                <h3 className={STEP_TITLE}>
                  <CheckCircle className={STEP_ICON} />
                  2. Add to ChatGPT Custom GPT (1-Click Action)
                </h3>
                <p className={STEP_TEXT}>
                  To give ChatGPT live tool-calling abilities to search jobs and score resumes:
                </p>
              </div>
              <ol className="list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-muted-foreground marker:font-bold marker:text-foreground">
                <li>In ChatGPT, open <span className="font-bold text-foreground">Explore GPTs ➔ Create a GPT</span>.</li>
                <li>Click <span className="font-bold text-foreground">Configure ➔ Create new action</span>.</li>
                <li>Click <span className="font-bold text-foreground">Import from URL</span> and paste the OpenAPI schema URL below:</li>
                <li>Set Authentication to <span className="font-bold text-foreground">None</span> (Public Guest Session, no API key required).</li>
              </ol>

              <div className={`${WELL} flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between`}>
                <span className="min-w-0 break-all font-mono text-[13px]">{openApiSchemaUrl}</span>
                <CopyButton
                  copied={copiedKey === "openapi-url"}
                  onClick={() => handleCopy("openapi-url", openApiSchemaUrl)}
                  label="Copy Schema URL"
                  copiedLabel="Copy Schema URL"
                  className="self-start sm:self-auto"
                />
              </div>
            </div>

            {/* Option 3: Cursor, Windsurf & AI Coding Agents */}
            <div className={`${PACK} space-y-3`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-bold text-foreground">
                  For Cursor, Windsurf, Claude Code, or Codex Agent config:
                </p>
                <CopyButton
                  copied={copiedKey === "agent-mcp"}
                  onClick={() => handleCopy("agent-mcp", agentMcpSnippet)}
                  label="Copy Config"
                  copiedLabel="Copied!"
                  className="self-start sm:self-auto"
                />
              </div>
              <pre className={`${WELL} overflow-x-auto font-mono text-[13px] leading-relaxed`}>
                {agentMcpSnippet}
              </pre>
            </div>

            {/* Install Permanently in ChatGPT Web */}
            <div className="paper-slip paper-cala p-5">
              <h4 className={STEP_TITLE}>
                <Bot className={STEP_ICON} />
                Install Permanently in ChatGPT Web (Custom GPT)
              </h4>
              <p className="mt-1.5 text-[15px] leading-relaxed text-secondary-foreground/80">
                Once you import the action above (<code className={INLINE_CODE}>https://saktoka.click/openapi.json</code>) and save your Custom GPT, it permanently appears in your ChatGPT left sidebar like an installed app. You can also share the link so anyone can click and use it with zero setup!
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* Prompts to Try After Connecting */}
      <section aria-labelledby="mcp-examples-title" className="space-y-5">
        <div>
          <h2 id="mcp-examples-title" className="font-display text-2xl text-foreground">Example Prompts to Try in Chat</h2>
          <p className="mt-1 text-[15px] text-muted-foreground">
            Once you paste the setup prompt, try asking your assistant any of these questions:
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {samplePrompts.map((p) => (
            <li key={p.id} className={`${PACK} flex flex-col gap-3`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-[15px] font-extrabold leading-snug text-foreground">{p.title}</h3>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-muted-foreground">
                  {p.category}
                </span>
              </div>
              <p className="flex-1 text-[15px] leading-relaxed text-muted-foreground">
                "{p.prompt}"
              </p>
              <CopyButton
                copied={copiedKey === p.id}
                onClick={() => handleCopy(p.id, p.prompt)}
                label="Copy Prompt"
                copiedLabel="Copied to Clipboard"
                className="self-start"
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
