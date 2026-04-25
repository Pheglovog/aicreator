export function WelcomePage() {
  return (
    <div className="flex flex-col w-[1440px] h-[900px] bg-surface-inverse">
      {/* Top Navigation */}
      <nav className="flex h-10 items-center justify-between bg-surface-sidebar px-6">
        <div className="flex items-center gap-6">
          <span className="font-body text-[13px] text-foreground-secondary">File</span>
          <span className="font-body text-[13px] text-foreground-secondary">Edit</span>
          <span className="font-body text-[13px] text-foreground-secondary">View</span>
          <span className="font-body text-[13px] text-foreground-secondary">Help</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[18px] text-foreground-secondary">&#9881;</span>
          <span className="text-[18px] text-foreground-secondary">&#128100;</span>
        </div>
      </nav>

      {/* Welcome Area */}
      <div className="flex flex-col items-center py-[60px] px-20 pb-10">
        <h1 className="font-heading text-[64px] font-bold text-foreground-inverse text-center leading-tight">
          Welcome
        </h1>
        <p className="mt-2 font-body text-xl text-foreground-secondary text-center">
          Create or open a project to get started
        </p>
      </div>

      {/* Start Area */}
      <div className="flex flex-col items-center gap-4 px-20 py-10">
        {/* New Project Button */}
        <button className="flex h-16 w-[300px] items-center justify-center gap-3 rounded bg-accent-primary text-surface-inverse transition-opacity hover:opacity-90">
          <span className="font-body text-lg font-semibold">New Project</span>
          <span className="font-data text-[28px] font-light">＋</span>
        </button>

        {/* Open Project Button */}
        <button className="flex h-14 w-[300px] items-center justify-center gap-3 rounded bg-surface-sidebar border border-border-primary text-foreground-secondary transition-colors hover:bg-[#222]">
          <span className="font-body text-base">Open Project</span>
        </button>
      </div>

      {/* Recent Area */}
      <div className="flex flex-col gap-6 px-20 py-10 pb-15">
        <h2 className="font-heading text-2xl font-semibold text-foreground-inverse">
          Recent Projects
        </h2>
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex h-[72px] items-center justify-between rounded bg-surface-sidebar border border-border-primary px-6"
            >
              <div className="flex items-center gap-3">
                <div className="h-5 w-5 rounded bg-accent-primary" />
                <span className="font-data text-[15px] font-semibold text-foreground-inverse">
                  project-{i}
                </span>
              </div>
              <span className="text-xs text-foreground-secondary">2 hours ago</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
