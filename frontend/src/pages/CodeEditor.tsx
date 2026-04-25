export function CodeEditor() {
  return (
    <div className="flex h-[900px] w-[1440px] flex-col bg-surface-inverse">
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Explorer */}
        <aside className="flex w-[180px] flex-col bg-surface-sidebar py-2">
          {/* Explorer Header */}
          <div className="flex h-12 items-center justify-between px-4 py-3">
            <span className="font-caption text-[10px] font-semibold uppercase tracking-widest text-foreground-secondary">
              EXPLORER
            </span>
            <span className="text-[10px] text-foreground-secondary">&#8801;</span>
          </div>

          {/* Files Section */}
          <div className="flex flex-col gap-0.5 px-2 pt-2 pb-2">
            {/* src folder */}
            <div className="flex h-8 items-center gap-1.5 rounded border border-blue-500 px-3" style={{ background: 'linear-gradient(180deg, rgba(30,58,95,0.6), rgba(13,33,56,0.6))' }}>
              <span className="text-xs">&#128193;</span>
              <span className="font-caption text-[10px] font-semibold tracking-wide text-blue-100">PROJECT FILES</span>
              <span className="text-[10px] text-foreground-secondary">&#9660;</span>
              <span className="text-[9px] text-foreground-secondary/60">5</span>
            </div>

            {/* App.tsx (selected) */}
            <div className="flex h-7 items-center gap-2 rounded border border-accent-primary bg-surface-sidebar px-3 pl-3">
              <span className="h-3.5 w-3.5 rounded-sm bg-blue-500" />
              <span className="font-data text-[11px] text-foreground-inverse">App.tsx</span>
            </div>

            {/* index.tsx */}
            <ExplorerFile name="index.tsx" color="#10B981" />
            {/* styles.css */}
            <ExplorerFile name="styles.css" color="#F59E0B" />

            {/* components folder */}
            <div className="flex h-8 items-center gap-1.5 rounded border border-amber-500 px-3" style={{ background: 'linear-gradient(180deg, rgba(146,64,14,0.5), rgba(120,53,15,0.5))' }}>
              <span className="font-caption text-[10px] font-semibold tracking-wide text-amber-100">COMPONENTS</span>
              <span className="text-xs">&#128220;</span>
              <span className="text-[9px] text-foreground-secondary/60">2</span>
              <span className="text-[8px] text-amber-400/60">&#9654;</span>
            </div>

            {/* Nested files */}
            <ExplorerFile name="Button.tsx" color="#8B5CF6" indent />
            <ExplorerFile name="Header.tsx" color="#EC4899" indent />
          </div>
        </aside>

        {/* Center Editor Area */}
        <main className="flex flex-1 flex-col bg-surface-layer-bg">
          {/* Editor Title */}
          <div className="flex items-center gap-3 border-b border-border-primary px-5 py-4 pb-2">
            <h1 className="font-heading text-2xl font-bold tracking-widest text-foreground-inverse">CODE EDITOR</h1>
            <span className="flex items-center gap-1.5 rounded-full border border-blue-500/40 px-3.5 py-1.5" style={{ background: 'linear-gradient(180deg, rgba(59,130,246,0.25), rgba(59,130,246,0.12))' }}>
              <span>&#9883;</span>
              <span className="font-caption text-xs font-semibold tracking-wide text-white">React TSX</span>
            </span>
            <div className="h-0.5 flex-1" style={{ background: 'linear-gradient(90deg, #3B82F6, transparent)' }} />
          </div>

          {/* Tabs Bar */}
          <div className="flex h-10">
            <div className="flex h-10 w-[120px] items-center gap-2 bg-surface-sidebar px-3 pl-4">
              <span>&#9883;</span>
              <span className="text-sm font-medium text-foreground-inverse">App.tsx</span>
              <span className="ml-auto text-base font-light text-foreground-secondary">&times;</span>
            </div>
            <div className="flex h-10 w-[120px] items-center gap-2 bg-surface-layer-bg px-3 pl-4">
              <span>&#9883;</span>
              <span className="text-sm font-medium text-foreground-secondary">index.tsx</span>
              <span className="ml-auto text-base font-light text-foreground-secondary">&times;</span>
            </div>
          </div>

          {/* Editor Area */}
          <div className="flex flex-1 overflow-hidden">
            {/* Line Numbers */}
            <div className="flex w-14 flex-col items-end gap-0 bg-surface-sidebar py-4 pr-2">
              {Array.from({ length: 20 }, (_, i) => (
                <span key={i} className="font-data text-[13px] text-foreground-secondary">{i + 1}</span>
              ))}
            </div>
            {/* Code Content */}
            <div className="flex-1 overflow-auto bg-surface-layer-bg p-4 pl-2 font-data text-[13px] leading-relaxed">
              <CodeLine text="import React, { useState } from 'react';" />
              <CodeLine text="import './styles.css';" />
              <CodeLine text="" />
              <CodeLine text="function App() {" highlight />
              <CodeLine text="  const [count, setCount] = useState(0);" />
              <CodeLine text="" />
              <CodeLine text="  return (" highlight />
              <CodeLine text='    &lt;div className="app"&gt;' />
              <CodeLine text="      &lt;h1&gt;Hello World&lt;/h1&gt;" />
              <CodeLine text="    &lt;/div&gt;" />
              <CodeLine text="  );" />
              <CodeLine text="}" />
              <CodeLine text="" />
              <CodeLine text="export default App;" />
            </div>
          </div>
        </main>

        {/* Right Sidebar - Code Agent Chat */}
        <aside className="flex w-[320px] flex-col bg-surface-sidebar">
          {/* Chat Header */}
          <div className="flex h-14 items-center gap-3 px-5 py-4">
            <div className="h-8 w-8 rounded-full shadow-[0_2px_12px_rgba(59,130,246,0.25)]" style={{ background: 'radial-gradient(circle, #3B82F6, #1D4ED8)' }} />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-foreground-inverse">Code Agent</span>
              <span className="text-xs font-medium text-emerald-500">&#9679; Online</span>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-5">
            {/* Welcome message */}
            <ChatBubble variant="agent" text={"Hi! I'm your Code Agent. I can help you with:\n\u2022 Writing and refactoring code\n\u2022 Debugging issues\n\u2022 Explaining code\n\u2022 Generating documentation\n\u2022 Writing tests"} />

            {/* User message */}
            <div className="flex justify-end">
              <ChatBubble variant="user" text="Help me refactor this function to be more efficient" time="2:34 PM" />
            </div>

            {/* Agent response */}
            <ChatBubble variant="agent" text="I'll help you refactor that function! Let me analyze the current implementation and suggest improvements." time="2:35 PM" />
          </div>

          {/* Input Area */}
          <div className="flex flex-col gap-3 px-4 pb-4">
            {/* Quick actions */}
            <div className="flex gap-2">
              {['Explain', 'Fix', 'Test'].map((label) => (
                <QuickAction key={label} label={label} icon={label === 'Explain' ? '&#128161;' : label === 'Fix' ? '&#128295;' : '&#9989;'} />
              ))}
            </div>
            {/* Input row */}
            <div className="flex items-center gap-2">
              <div className="flex h-10 flex-1 items-center rounded-lg border border-border-primary bg-black px-3">
                <span className="text-[13px] text-white/60">Ask me anything about your code...</span>
              </div>
              <button className="flex h-10 w-10 items-center justify-center rounded-lg text-lg font-semibold text-white" style={{ background: 'linear-gradient(180deg, #3B82F6, #2563EB)' }}>
                &uarr;
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ---- Sub Components ---- */

function ExplorerFile({ name, color, indent }: { name: string; color: string; indent?: boolean }) {
  return (
    <div className={`flex h-7 cursor-pointer items-center gap-2 rounded px-3 hover:bg-white/5 ${indent ? 'pl-6' : ''}`}>
      {indent && <span className="font-data text-[10px] text-foreground-secondary/50">&#9492;</span>}
      <span className="h-3.5 w-3.5 rounded-sm" style={{ backgroundColor: color }} />
      <span className="font-data text-[11px] text-foreground-secondary">{name}</span>
    </div>
  );
}

function CodeLine({ text, highlight }: { text: string; highlight?: boolean }) {
  return (
    <div className={highlight ? 'text-foreground-inverse' : 'text-foreground-secondary'}>
      {text || '\u00A0'}
    </div>
  );
}

function ChatBubble({ variant, text, time }: { variant: 'user' | 'agent'; text: string; time?: string }) {
  const isUser = variant === 'user';
  return (
    <div className={isUser ? '' : 'max-w-[260px]'}>
      <div
        className={`rounded-xl p-3 ${isUser ? 'bg-gradient-to-b from-blue-500 to-blue-600 text-white' : 'border border-border-primary bg-black'}`}
      >
        <p className="whitespace-pre-wrap text-[13px] leading-relaxed" style={{ color: isUser ? '#fff' : undefined }}>
          {text}
        </p>
      </div>
      {time && <p className="mt-1 text-right text-[10px] text-white/50">{time}</p>}
      {!isUser && time && <p className="mt-1 text-[10px] text-foreground-secondary/60">{time}</p>}
    </div>
  );
}

function QuickAction({ label, icon }: { label: string; icon: string }) {
  return (
    <button className="flex items-center gap-1.5 rounded-full border border-border-primary bg-black px-3 py-2 text-xs font-medium text-foreground-secondary transition-colors hover:bg-white/5">
      <span>{icon}</span>
      {label}
    </button>
  );
}
