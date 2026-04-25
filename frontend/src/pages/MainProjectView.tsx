export function MainProjectView() {
  return (
    <div className="flex flex-col w-[1440px] h-[900px] bg-surface-inverse">
      {/* Header */}
      <header className="flex h-12 items-center justify-between bg-surface-sidebar border-b border-border-primary px-5 shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 rounded bg-accent-primary" />
          <span className="font-data text-[15px] font-semibold text-foreground-inverse">
            clean-arch-project
          </span>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Explorer */}
        <aside className="flex w-[180px] flex-col bg-surface-sidebar">
          {/* Sidebar Header */}
          <div className="flex h-12 items-center justify-between px-4 py-3">
            <span className="font-caption text-[10px] font-semibold uppercase tracking-widest text-foreground-secondary">
              EXPLORER
            </span>
            <span className="text-[10px] text-foreground-secondary">&#8801;</span>
          </div>

          {/* Files Section */}
          <div className="flex flex-col gap-0.5 px-2 pt-2 pb-2">
            <SidebarSectionHeader icon="&#9660;" label="FILES" color="#60A5FA" />
            {['constitution', 'src/', 'internal/', 'api/', 'pkg/', 'go.mod'].map((item) => (
              <SidebarItem key={item} icon={item.endsWith('/') ? '&#128193;' : '&#128196;'} label={item} />
            ))}
          </div>

          {/* Constitution Section */}
          <div className="flex flex-col gap-0.5 px-2 pt-2 pb-2">
            <SidebarSectionHeader icon="&#9654;" label="CONSTITUTION" color="#A78BFA" />
            <SidebarItem icon="&#128202;" label="goals.md" />
            <SidebarItem icon="&#128202;" label="constraints.md" />
          </div>

          {/* Skills Section */}
          <div className="flex flex-col gap-0.5 px-2 pt-2 pb-2">
            <SidebarSectionHeader icon="&#9654;" label="SKILLS" color="#34D399" />
            <SidebarItem icon="&#9881;" label="code-reviewer" />
            <SidebarItem icon="&#9881;" label="test-engineer" />
          </div>

          {/* Dependencies Section */}
          <div className="flex flex-col gap-0.5 px-2 pt-2 pb-2">
            <SidebarSectionHeader icon="&#9654;" label="DEPENDENCIES" color="#FBBF24" />
            <SidebarItem icon="&#128736;" label="upstream (2)" />
            <SidebarItem icon="&#128737;" label="downstream (3)" />
          </div>
        </aside>

        {/* Center Area - Layer Editor */}
        <main className="relative flex flex-1 flex-col gap-6 p-6 bg-gradient-to-b from-surface-layer-bg to-[#0f1419] overflow-hidden">
          {/* Center Title */}
          <div className="flex items-center gap-3 pb-2">
            <span className="font-heading text-xl font-semibold text-foreground-inverse">Layer Architecture</span>
            <span className="rounded-full bg-accent-primary/20 px-2 py-0.5 text-xs text-accent-primary">4 layers</span>
          </div>

          {/* Layer Cards */}
          <div className="flex flex-col gap-6">
            {/* Layer 1 - Controller */}
            <LayerCard
              title="Controller Layer"
              description="HTTP handlers, routing, request validation"
              modules={["user_handler.go", "auth_middleware.go", "router.go"]}
              gradientFrom="#1E3A5F"
              gradientTo="#152a45"
            />
            {/* Layer 2 - Domain / Usecase */}
            <LayerCard
              title="Domain / Usecase Layer"
              description="Business logic, use cases, domain entities"
              modules={["user_usecase.go", "auth_service.go", "entity.go"]}
              gradientFrom="#1E4A3D"
              gradientTo="#143828"
            />
            {/* Layer 3 - Infra */}
            <LayerCard
              title="Infrastructure Layer"
              description="DB access, external APIs, messaging"
              modules={["user_repo.go", "cache.go", "mq_publisher.go"]}
              gradientFrom="#4A3520"
              gradientTo="#3D2A4A"
            />
            {/* Layer 4 - Shared Kernel */}
            <LayerCard
              title="Shared Kernel"
              description="Common utilities, types, constants"
              modules={["errors.go", "types.go", "logger.go"]}
              gradientFrom="#3D2A4A"
              gradientTo="#2d1f38"
            />
          </div>

          {/* Decorative Elements */}
          <DecorativeElements />
        </main>

        {/* Right Sidebar - Properties Panel */}
        <aside className="flex w-[320px] flex-col bg-surface-sidebar">
          {/* Right Header */}
          <div className="flex h-9 items-center justify-between border-b border-white/8 px-4 py-3">
            <span className="text-sm font-medium text-foreground-inverse">Properties</span>
            <span className="text-xs text-foreground-secondary">&#10005;</span>
          </div>
          {/* Selected Section */}
          <div className="flex flex-1 flex-col gap-4 p-4 overflow-y-auto">
            <div className="rounded-lg bg-surface-layer-bg p-4">
              <p className="text-sm text-foreground-secondary">Select a layer or module to view details</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ---- Sub Components ---- */

function SidebarSectionHeader({ icon, label, color }: { icon: string; label: string; color: string }) {
  return (
    <div className="flex items-center gap-1.5 px-2 py-1">
      <span className="text-[8px]" style={{ color }}>{icon}</span>
      <span className="font-data text-[11px] font-semibold uppercase tracking-wide text-foreground-inverse">{label}</span>
    </div>
  );
}

function SidebarItem({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="flex h-9 cursor-pointer items-center gap-2 rounded px-2 text-[13px] text-foreground-secondary hover:bg-white/5">
      <span className="text-xs">{icon}</span>
      <span>{label}</span>
    </div>
  );
}

function LayerCard({
  title,
  description,
  modules,
  gradientFrom,
  gradientTo,
}: {
  title: string;
  description: string;
  modules: string[];
  gradientFrom: string;
  gradientTo: string;
}) {
  return (
    <div
      className="flex h-[180px] gap-3 rounded-lg border border-white/10 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.2)]"
      style={{ background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})` }}
    >
      <div className="flex flex-1 flex-col justify-center gap-2">
        <h3 className="font-heading text-base font-semibold text-white">{title}</h3>
        <p className="text-xs text-white/60">{description}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {modules.map((m) => (
            <span key={m} className="rounded bg-white/10 px-2 py-0.5 font-data text-[11px] text-white/80">
              {m}
            </span>
          ))}
        </div>
      </div>
      <div className="flex w-[120px] flex-col items-end justify-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-sm text-white/60">{modules.length}</div>
        <span className="text-[10px] text-white/40">modules</span>
      </div>
    </div>
  );
}

function DecorativeElements() {
  return (
    <>
      {/* Glow effect */}
      <div className="absolute left-[318px] top-[15px] h-[33px] w-[85px] rounded-full bg-emerald-500 opacity-60 blur-md" />
      {/* Pattern dots */}
      {[{ x: 50, y: 100 }, { x: 900, y: 150 }, { x: 120, y: 850 }, { x: 880, y: 800 }].map((p, i) => (
        <div key={i} className="absolute h-0.5 w-0.5 rounded-full bg-white/10" style={{ left: p.x, top: p.y }} />
      ))}
      {/* Top highlight line */}
      <div className="absolute left-0 top-0 h-px w-[940px] bg-gradient-to-b from-white/20 to-transparent" />
      {/* Corner accents */}
      <div className="absolute left-0 top-0 h-10 w-10 rounded-lg border-2 border-l-emerald-500 border-t-emerald-500 border-r-transparent border-b-transparent" />
      <div className="absolute right-[40px] top-0 h-10 w-10 rounded-lg border-2 border-r-emerald-500 border-t-emerald-500 border-l-transparent border-b-transparent" />
      {/* Gradient overlay */}
      <div className="absolute left-[20px] top-0 h-[900px] w-[600px] rounded-full bg-emerald-500/[0.03]" style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.03) 0%, transparent 70%)' }} />
      {/* Connector line */}
      <div className="absolute left-[375px] top-[60px] h-[50px] w-px bg-gradient-to-b from-emerald-500/40 to-transparent opacity-40" />
      {/* Plus signs */}
      <span className="absolute right-[10px] top-[100px] font-inter text-base font-extralight text-white/10">+</span>
      <span className="absolute left-[30px] top-[750px] font-inter text-base font-extralight text-white/10">+</span>
    </>
  );
}
