import { useMemo } from 'react';
import { useEditorStore } from '../stores/editor-store';
import { FileTree } from '../components/editor/FileTree';

export function CodeEditor() {
  const nodes = useEditorStore((s) => s.nodes);
  const enterCodeView = useEditorStore((s) => s.enterCodeView);
  const openTabs = useEditorStore((s) => s.openTabs);
  const activeTab = useEditorStore((s) => s.activeTab);
  const setActiveTab = useEditorStore((s) => s.setActiveTab);
  const closeTab = useEditorStore((s) => s.closeTab);
  const exitView = useEditorStore((s) => s.exitView);

  const activeModule = useMemo(() => {
    if (!activeTab) return null;
    const node = nodes.find((n) => n.id === activeTab);
    return node ? (node.data as any) : null;
  }, [nodes, activeTab]);

  const code = activeModule?.implementationCode || '';
  const language = activeModule?.language || 'go';
  const moduleName = activeModule?.name || '';

  const handleTabClose = (moduleId: string) => {
    closeTab(moduleId);
    // If no tabs left, go back to overview
    const remaining = openTabs.filter((id) => id !== moduleId);
    if (remaining.length === 0) {
      exitView();
    }
  };

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      {/* Top-right: Back to Home button */}
      <button
        onClick={exitView}
        className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-border-primary bg-surface-sidebar text-xs text-foreground-secondary transition-colors hover:bg-white/5 hover:text-foreground-inverse"
        title="返回主页"
      >
        🏠
      </button>

      {/* Left Sidebar - File Tree */}
      <FileTree onFileClick={enterCodeView} activeModuleId={activeTab} />

      {/* Center - Code Area */}
      <main className="flex flex-1 flex-col bg-surface-layer-bg">
        {/* Title Bar */}
        <div className="flex items-center gap-3 border-b border-border-primary px-5 py-3">
          <h1 className="font-heading text-sm font-semibold tracking-wide text-foreground-inverse">CODE EDITOR</h1>
          {moduleName && (
            <span className="rounded-full bg-accent-primary/20 px-2 py-0.5 text-xs text-accent-primary">
              {language}
            </span>
          )}
        </div>

        {/* Tabs Bar */}
        {openTabs.length > 0 && (
          <div className="flex h-9 border-b border-border-primary bg-surface-sidebar overflow-x-auto">
            {openTabs.map((tabId) => {
              const tabNode = nodes.find((n) => n.id === tabId);
              const tabName = tabNode ? (tabNode.data as any).name : tabId;
              const isActive = tabId === activeTab;
              return (
                <div
                  key={tabId}
                  className={`flex h-full min-w-[140px] items-center gap-2 px-3 cursor-pointer border-r border-border-primary ${
                    isActive ? 'bg-surface-layer-bg text-foreground-inverse' : 'text-foreground-secondary hover:bg-white/5'
                  }`}
                  onClick={() => setActiveTab(tabId)}
                >
                  <span className="text-xs truncate">{tabName}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTabClose(tabId);
                    }}
                    className="ml-auto flex h-4 w-4 items-center justify-center rounded text-[10px] text-foreground-secondary hover:bg-white/10"
                  >
                    &times;
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Code Content */}
        <div className="flex flex-1 overflow-auto">
          {code ? (
            <pre className="flex-1 p-4 pl-6 font-data text-[13px] leading-relaxed text-foreground-secondary whitespace-pre overflow-x-auto">
              {code}
            </pre>
          ) : (
            <div className="flex flex-1 items-center justify-center">
              <div className="flex flex-col items-center gap-2 text-foreground-secondary">
                <span className="text-3xl opacity-30">{'{'}</span>
                <p className="text-sm">此模块暂无代码</p>
                <p className="text-xs text-foreground-secondary/50">可通过 AI 生成代码</p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Right Sidebar - AI Agent Chat */}
      <aside className="flex w-[320px] flex-col bg-surface-sidebar">
        <div className="flex h-12 items-center gap-3 border-b border-border-primary px-4">
          <div className="h-7 w-7 rounded-full bg-accent-primary/20 flex items-center justify-center">
            <span className="text-xs text-accent-primary">AI</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-foreground-inverse">Code Agent</span>
            <span className="text-[10px] text-emerald-500">Online</span>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
          <div className="rounded-xl border border-border-primary bg-surface-inverse p-3">
            <p className="text-xs text-foreground-secondary">在此输入需求，AI 将帮助您生成、修改或解释代码。</p>
          </div>
        </div>
        <div className="border-t border-border-primary p-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 flex-1 items-center rounded-lg border border-border-primary bg-surface-inverse px-3">
              <span className="text-[12px] text-white/40">Ask about your code...</span>
            </div>
            <button className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-primary text-sm font-semibold text-surface-inverse">
              &uarr;
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
