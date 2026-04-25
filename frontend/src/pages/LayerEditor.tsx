export function LayerEditor() {
  return (
    <div className="flex h-[900px] w-[1440px] flex-col gap-4 bg-surface-inverse p-6">
      <div className="flex flex-1 gap-4 overflow-hidden">
        {/* Left Sidebar - Layers Panel */}
        <aside className="flex h-full w-[200px] flex-col bg-surface-sidebar rounded-lg overflow-hidden">
          {/* Header */}
          <div className="flex h-10 items-center justify-center border-b border-border-primary">
            <span className="text-xs font-semibold tracking-wide text-foreground-secondary">LAYERS</span>
          </div>

          {/* Layers List */}
          <div className="flex flex-col gap-0.5 px-2 py-2">
            {[
              { name: '1. Controller', color: '#1E3A5F' },
              { name: '2. Domain', color: '#1E4A3D' },
              { name: '3. Infrastructure', color: '#3D2A4A' },
              { name: '4. Use Case', color: '#4A3520' },
            ].map((layer) => (
              <button
                key={layer.name}
                className="flex h-9 items-center gap-2 rounded px-3 text-left text-[13px] font-medium text-foreground-inverse hover:bg-white/5"
              >
                <div className="h-4 w-1 rounded-sm" style={{ backgroundColor: layer.color }} />
                {layer.name}
              </button>
            ))}
          </div>

          {/* Divider */}
          <div className="mx-4 h-px bg-border-primary opacity-20" />

          {/* Templates Header */}
          <div className="flex h-10 items-center justify-center">
            <span className="text-xs font-semibold tracking-wide text-foreground-secondary">TEMPLATES</span>
          </div>

          {/* Templates List */}
          <div className="flex flex-col gap-0.5 px-2 pb-2">
            {['Web App Arch', 'Microservice', 'Event Driven', 'Serverless'].map((t) => (
              <button
                key={t}
                className="flex h-8 items-center px-3 text-left text-[13px] text-foreground-secondary hover:bg-white/5 rounded"
              >
                {t}
              </button>
            ))}
          </div>
        </aside>

        {/* Center Canvas Area */}
        <main className="flex flex-1 flex-col gap-2 rounded-lg bg-surface-layer-bg p-6">
          {/* Canvas Title */}
          <div className="flex items-center gap-3 pb-2">
            <h1 className="font-heading text-2xl font-bold tracking-widest text-foreground-inverse">LAYER EDITOR</h1>
          </div>

          {/* Canvas Workspace - Module Cards Grid */}
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto">
            {/* Row 1 */}
            <div className="flex gap-4">
              {['auth-handler', 'user-service', 'data-repo'].map((name, i) => (
                <ModuleCard key={name} name={name} layer={['Controller', 'Domain', 'Infrastructure'][i]} />
              ))}
            </div>
            {/* Row 2 */}
            <div className="flex gap-4">
              {['api-gateway', 'cache-layer'].map((name, i) => (
                <ModuleCard key={name} name={name} layer={['Use Case', 'Shared'][i]} />
              ))}
            </div>

            {/* Module Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button className="flex h-10 items-center justify-center gap-2 rounded-lg bg-layer-usecase px-5 text-sm font-semibold text-foreground-inverse">
                + Add Module
              </button>
              <button className="flex h-10 items-center justify-center gap-2 rounded-lg border border-border-primary bg-surface-sidebar px-5 text-sm font-semibold text-foreground-inverse">
                Delete Module
              </button>
            </div>
          </div>
        </main>

        {/* Right Sidebar - AI Agent Chat */}
        <aside className="flex h-full w-[320px] flex-col bg-surface-sidebar rounded-lg overflow-hidden">
          {/* Chat Header */}
          <div className="flex h-14 items-center gap-3 border-b border-border-primary px-4 py-4">
            <div className="h-8 w-8 rounded-full bg-accent-primary" />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-foreground-inverse">AI Assistant</span>
              <span className="text-xs text-foreground-secondary">Online</span>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pt-5">
            {/* Welcome message */}
            <div className="rounded-xl border border-border-primary bg-surface-sidebar p-4">
              <p className="text-sm font-semibold text-foreground-inverse">Hello! I'm your AI design assistant</p>
              <p className="mt-2 text-xs leading-relaxed text-foreground-secondary">
                I can help you create and edit layers. Try asking me to add shapes, text, or reorganize your design.
              </p>
            </div>

            {/* User message */}
            <div className="flex justify-end">
              <div className="rounded-xl bg-accent-primary px-4 py-3">
                <p className="text-[13px] leading-relaxed text-surface-inverse">Create a new button component</p>
              </div>
            </div>

            {/* Agent response */}
            <div className="rounded-xl border border-border-primary bg-surface-primary px-4 py-3">
              <p className="text-[13px] leading-relaxed text-black">I'll help you create a button component. What style would you like?</p>
            </div>
          </div>

          {/* Input Area */}
          <div className="flex flex-col gap-3 border-t border-border-primary p-4 pb-4">
            {/* Quick actions */}
            <div className="flex gap-2">
              {[
                { icon: '&#10024;', label: 'Generate' },
                { icon: '&#128221;', label: 'Explain' },
              ].map((a) => (
                <button
                  key={a.label}
                  className="flex items-center gap-1.5 rounded-md border border-border-primary bg-surface-primary px-3 py-1.5 text-xs text-black"
                >
                  <span>{a.icon}</span>
                  {a.label}
                </button>
              ))}
            </div>
            {/* Input row */}
            <div className="flex items-center gap-2">
              <div className="flex flex-1 items-center rounded-lg border border-border-primary bg-surface-primary px-3 py-2">
                <span className="text-[13px] text-black">Ask AI to help with layers...</span>
              </div>
              <button className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-primary text-lg text-surface-inverse">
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

function ModuleCard({ name, layer }: { name: string; layer: string }) {
  return (
    <div className="flex w-[270px] flex-col gap-3 rounded-xl border border-border-primary bg-surface-primary p-5">
      {/* Card Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-md bg-accent-primary/20 flex items-center justify-center text-xs text-accent-primary">&#128196;</div>
          <span className="font-data text-sm font-medium text-black">{name}</span>
        </div>
        <span className="rounded-full bg-surface-sidebar px-2 py-0.5 text-[10px] font-medium text-foreground-secondary">{layer}</span>
      </div>
      {/* Card Description */}
      <p className="text-xs leading-relaxed text-gray-500">
        Handles {layer.toLowerCase()} responsibilities for the clean architecture module system.
      </p>
      {/* Card Footer */}
      <div className="mt-auto flex items-center justify-between pt-1">
        <span className="text-[10px] text-gray-400">Go &middot; 245 lines</span>
        <div className="flex gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span className="text-[10px] text-emerald-500">Healthy</span>
        </div>
      </div>
    </div>
  );
}
