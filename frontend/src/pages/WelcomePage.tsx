import { useEffect, useState } from 'react';
import { useProjectStore } from '../stores/project-store';
import { useEditorStore } from '../stores/editor-store';

const LANG_COLORS: Record<string, string> = {
  go: '#00ADD8',
  typescript: '#3178C6',
  python: '#FFD43B',
};

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function WelcomePage() {
  const { projects, loading, loadProjects, selectProject, createProject } =
    useProjectStore();
  const loadProject = useEditorStore((s) => s.loadProject);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLang, setNewLang] = useState<'go' | 'typescript' | 'python'>('go');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleOpenProject = async (project: (typeof projects)[number]) => {
    try {
      await selectProject(project);
      await loadProject(project.id);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const handleCreateProject = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    setError('');
    try {
      const project = await createProject(newName.trim(), '', newLang);
      await selectProject(project);
      await loadProject(project.id);
    } catch (e: any) {
      setError(e.message || 'Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-surface-inverse">
      {/* Welcome Area */}
      <div className="flex flex-col items-center pb-8">
        <h1 className="font-heading text-5xl font-bold text-foreground-inverse">
          Welcome
        </h1>
        <p className="mt-2 font-body text-lg text-foreground-secondary">
          Create or open a project to get started
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col items-center gap-3 pb-10">
        <button
          onClick={() => setShowNewDialog(true)}
          className="flex h-14 w-[280px] items-center justify-center gap-2 rounded-lg bg-accent-primary text-surface-inverse transition-opacity hover:opacity-90"
        >
          <span className="font-body text-base font-semibold">New Project</span>
          <span className="font-data text-2xl font-light">+</span>
        </button>
      </div>

      {/* Recent Projects */}
      <div className="w-full max-w-[600px] px-6">
        <h2 className="mb-4 font-heading text-xl font-semibold text-foreground-inverse">
          Recent Projects
        </h2>

        {loading && (
          <div className="flex items-center justify-center py-10">
            <span className="text-sm text-foreground-secondary">Loading...</span>
          </div>
        )}

        {!loading && projects.length === 0 && (
          <div className="rounded-lg border border-border-primary bg-surface-sidebar p-8 text-center">
            <p className="text-sm text-foreground-secondary">
              No projects yet. Click "New Project" to create your first one.
            </p>
          </div>
        )}

        {!loading && projects.length > 0 && (
          <div className="flex flex-col gap-2">
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => handleOpenProject(project)}
                className="flex h-14 items-center justify-between rounded-lg border border-border-primary bg-surface-sidebar px-5 transition-colors hover:bg-[#222]"
              >
                <div className="flex items-center gap-3">
                  <div className="h-4 w-4 rounded bg-accent-primary" />
                  <span className="font-data text-sm font-semibold text-foreground-inverse">
                    {project.name}
                  </span>
                  <span
                    className="rounded px-1.5 py-0.5 font-data text-[10px] font-medium text-white"
                    style={{
                      backgroundColor: LANG_COLORS[project.defaultLanguage] || '#666',
                    }}
                  >
                    {project.defaultLanguage.toUpperCase()}
                  </span>
                </div>
                <span className="text-xs text-foreground-secondary">
                  {relativeTime(project.updatedAt)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* New Project Dialog */}
      {showNewDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="w-[400px] rounded-xl border border-border-primary bg-surface-sidebar p-6 shadow-2xl">
            <h3 className="mb-4 font-heading text-lg font-semibold text-foreground-inverse">
              New Project
            </h3>

            <div className="flex flex-col gap-4">
              <div>
                <label className="mb-1 block text-xs text-foreground-secondary">
                  Project Name
                </label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="my-project"
                  className="w-full rounded-lg border border-border-primary bg-surface-inverse px-3 py-2 text-sm text-foreground-inverse placeholder:text-foreground-secondary/50 focus:border-accent-primary focus:outline-none"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-foreground-secondary">
                  Language
                </label>
                <div className="flex gap-2">
                  {(['go', 'typescript', 'python'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setNewLang(lang)}
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        newLang === lang
                          ? 'border-accent-primary bg-accent-primary/10 text-accent-primary'
                          : 'border-border-primary text-foreground-secondary hover:bg-white/5'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-sm"
                        style={{ backgroundColor: LANG_COLORS[lang] }}
                      />
                      {lang.charAt(0).toUpperCase() + lang.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <p className="text-xs text-red-400">{error}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => {
                    setShowNewDialog(false);
                    setError('');
                    setNewName('');
                  }}
                  className="rounded-lg border border-border-primary px-4 py-2 text-xs text-foreground-secondary hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateProject}
                  disabled={creating || !newName.trim()}
                  className="rounded-lg bg-accent-primary px-4 py-2 text-xs font-semibold text-surface-inverse transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
