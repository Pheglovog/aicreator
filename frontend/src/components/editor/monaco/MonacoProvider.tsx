import { createContext, useContext, useEffect, useState, useRef, type ReactNode } from 'react';
import { aicreatorDarkTheme } from './theme';
import { registerSnippets } from './snippets';

const MonacoContext = createContext<any>(null);

export function useMonacoInstance() {
  return useContext(MonacoContext);
}

interface MonacoProviderProps {
  children: ReactNode;
}

export function MonacoProvider({ children }: MonacoProviderProps) {
  const [monaco, setMonaco] = useState<any>(null);
  const registered = useRef(false);

  useEffect(() => {
    import('monaco-editor').then((monaco: any) => {
      if (!registered.current) {
        monaco.editor.defineTheme('aicreator-dark', aicreatorDarkTheme);
        registerSnippets(monaco);
        registered.current = true;
      }
      monaco.editor.setTheme('aicreator-dark');
      setMonaco(monaco);
    });
  }, []);

  if (!monaco) return null;

  return (
    <MonacoContext.Provider value={monaco}>
      {children}
    </MonacoContext.Provider>
  );
}
