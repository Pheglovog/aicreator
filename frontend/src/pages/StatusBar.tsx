export function StatusBar() {
  return (
    <div className="flex h-7 w-full items-center justify-center bg-accent-primary">
      <span className="font-body text-xs font-normal text-surface-inverse">
        Press Ctrl+Shift+N to create a new project | Ctrl+O to open
      </span>
    </div>
  );
}
