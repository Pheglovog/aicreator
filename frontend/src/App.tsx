import { useProjectStore } from './stores/project-store';
import { WelcomePage } from './pages/WelcomePage';
import { ProjectShell } from './pages/ProjectShell';

export default function App() {
  const currentProject = useProjectStore((s) => s.currentProject);

  return (
    <div className="flex h-screen w-screen flex-col bg-surface-inverse overflow-hidden">
      {currentProject ? <ProjectShell /> : <WelcomePage />}
    </div>
  );
}
