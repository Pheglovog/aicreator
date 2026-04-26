import { useEffect, useRef, useCallback } from 'react';
import { LSPClient } from './LSPClient';

const LANG_SERVER_MAP: Record<string, string> = {
  go: 'go',
  typescript: 'typescript',
  python: 'python',
};

interface LSPProviderProps {
  language: string;
  moduleId: string;
  code: string;
  onDiagnostics?: (diagnostics: any[]) => void;
  children?: React.ReactNode;
}

export function LSPProvider({ language, moduleId, code, onDiagnostics }: LSPProviderProps) {
  const clientRef = useRef<LSPClient | null>(null);
  const prevCodeRef = useRef(code);
  const prevModuleRef = useRef(moduleId);

  const getUri = useCallback((modId: string, lang: string) => {
    const ext = lang === 'go' ? 'go' : lang === 'typescript' ? 'ts' : 'py';
    return `aicreator://module/${modId}/main.${ext}`;
  }, []);

  // Initialize LSP client when language changes
  useEffect(() => {
    const serverLang = LANG_SERVER_MAP[language];
    if (!serverLang) return;

    const client = new LSPClient(window.location.origin, serverLang);
    clientRef.current = client;

    // Set diagnostics handler
    client.onDiagnostics = (_uri: string, diagnostics: any[]) => {
      onDiagnostics?.(diagnostics);
    };

    client.connect().then(() => {
      // Send didOpen for current document
      const uri = getUri(moduleId, language);
      client.didOpen(uri, language, 1, code);
      prevCodeRef.current = code;
      prevModuleRef.current = moduleId;
    }).catch((err) => {
      console.warn(`LSP connect failed for ${language}:`, err);
    });

    return () => {
      const uri = getUri(prevModuleRef.current, language);
      client.didClose(uri);
      client.disconnect();
      clientRef.current = null;
    };
  }, [language]); // Only re-create when language changes

  // Send didOpen when module changes
  useEffect(() => {
    if (prevModuleRef.current !== moduleId && clientRef.current?.isReady) {
      const client = clientRef.current;
      // Close old document
      const oldUri = getUri(prevModuleRef.current, language);
      client.didClose(oldUri);
      // Open new document
      const newUri = getUri(moduleId, language);
      client.didOpen(newUri, language, 1, code);
      prevModuleRef.current = moduleId;
      prevCodeRef.current = code;
    }
  }, [moduleId, language, code, getUri]);

  // Send didChange when code changes
  useEffect(() => {
    if (prevCodeRef.current !== code && clientRef.current?.isReady && prevModuleRef.current === moduleId) {
      const client = clientRef.current;
      const uri = getUri(moduleId, language);
      client.didChange(uri, Date.now(), [{
        range: null, // null means full sync
        text: code,
      }]);
      prevCodeRef.current = code;
    }
  }, [code, moduleId, language, getUri]);

  return null; // This is a headless provider
}
