import { useState } from 'react';
import { WelcomePage } from './pages/WelcomePage';
import { MainProjectView } from './pages/MainProjectView';
import { CodeEditor } from './pages/CodeEditor';
import { LayerEditor } from './pages/LayerEditor';
import { ModuleEditor } from './pages/ModuleEditor';
import { StatusBar } from './pages/StatusBar';

type Page = 'welcome' | 'project' | 'code-editor' | 'layer-editor' | 'module-editor';

const PAGES: { key: Page; label: string }[] = [
  { key: 'welcome', label: 'Welcome' },
  { key: 'project', label: 'Project View' },
  { key: 'code-editor', label: 'Code Editor' },
  { key: 'layer-editor', label: 'Layer Editor' },
  { key: 'module-editor', label: 'Module Editor' },
];

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('welcome');

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#0D0D0D] overflow-auto">
      {/* Page Navigation */}
      <nav className="fixed top-4 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-xl bg-surface-sidebar/90 p-1 shadow-lg backdrop-blur-sm border border-border-primary">
        {PAGES.map((p) => (
          <button
            key={p.key}
            onClick={() => setCurrentPage(p.key)}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition-all ${
              currentPage === p.key
                ? 'bg-accent-primary text-surface-inverse'
                : 'text-foreground-secondary hover:text-foreground-inverse hover:bg-white/5'
            }`}
          >
            {p.label}
          </button>
        ))}
      </nav>

      {/* Current Page */}
      <main className="mt-14">
        {currentPage === 'welcome' && <WelcomePage />}
        {currentPage === 'project' && <MainProjectView />}
        {currentPage === 'code-editor' && <CodeEditor />}
        {currentPage === 'layer-editor' && <LayerEditor />}
        {currentPage === 'module-editor' && <ModuleEditor />}
      </main>

      {/* Status Bar (only on welcome page for now, or always visible) */}
      {currentPage === 'welcome' && <StatusBar />}
    </div>
  );
}
