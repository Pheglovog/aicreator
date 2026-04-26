// LSPClient bridges Monaco Editor with LSP language servers via WebSocket.

import { LSPConnection } from './LSPConnection';

let messageId = 0;

function nextId(): number {
  return ++messageId;
}

export class LSPClient {
  private connection: LSPConnection | null = null;
  private pendingRequests = new Map<number, { resolve: (v: any) => void; reject: (e: any) => void }>();
  private language: string;
  private baseUrl: string;
  private _isReady = false;

  constructor(baseUrl: string, language: string) {
    this.baseUrl = baseUrl;
    this.language = language;
  }

  async connect(): Promise<void> {
    this.connection = new LSPConnection(this.baseUrl, this.language, (msg) => {
      this.handleMessage(msg);
    });
    await this.connection.connect();

    // Send initialize request
    const initResult = await this.sendRequest('initialize', {
      processId: null,
      rootUri: null,
      capabilities: {
        textDocument: {
          completion: { completionItem: { snippetSupport: true } },
          hover: { contentFormat: ['markdown', 'plaintext'] },
          signatureHelp: { signatureInformation: { parameterInformation: { labelOffsetSupport: true } } },
          publishDiagnostics: { relatedInformation: true },
          definition: { linkSupport: true },
          references: {},
          rename: { prepareSupport: true },
        },
      },
    });

    if (initResult) {
      this._isReady = true;
      // Send initialized notification
      this.sendNotification('initialized', {});
    }
  }

  disconnect(): void {
    if (this.connection) {
      this.connection.dispose();
      this.connection = null;
    }
    this.pendingRequests.clear();
    this._isReady = false;
  }

  get isConnected(): boolean {
    return this.connection?.connected ?? false;
  }

  get isReady(): boolean {
    return this._isReady;
  }

  // Document synchronization
  didOpen(uri: string, languageId: string, version: number, text: string): void {
    this.sendNotification('textDocument/didOpen', {
      textDocument: { uri, languageId, version, text },
    });
  }

  didChange(uri: string, version: number, changes: Array<{ range: any; text: string }>): void {
    this.sendNotification('textDocument/didChange', {
      textDocument: { uri, version },
      contentChanges: changes,
    });
  }

  didClose(uri: string): void {
    this.sendNotification('textDocument/didClose', {
      textDocument: { uri },
    });
  }

  // Language features
  async completion(uri: string, line: number, character: number): Promise<any> {
    return this.sendRequest('textDocument/completion', {
      textDocument: { uri },
      position: { line, character },
    });
  }

  async hover(uri: string, line: number, character: number): Promise<any> {
    return this.sendRequest('textDocument/hover', {
      textDocument: { uri },
      position: { line, character },
    });
  }

  async definition(uri: string, line: number, character: number): Promise<any> {
    return this.sendRequest('textDocument/definition', {
      textDocument: { uri },
      position: { line, character },
    });
  }

  async references(uri: string, line: number, character: number): Promise<any> {
    return this.sendRequest('textDocument/references', {
      textDocument: { uri },
      position: { line, character },
      context: { includeDeclaration: true },
    });
  }

  async rename(uri: string, line: number, character: number, newName: string): Promise<any> {
    return this.sendRequest('textDocument/rename', {
      textDocument: { uri },
      position: { line, character },
      newName,
    });
  }

  async signatureHelp(uri: string, line: number, character: number): Promise<any> {
    return this.sendRequest('textDocument/signatureHelp', {
      textDocument: { uri },
      position: { line, character },
    });
  }

  // Diagnostics callback
  onDiagnostics: ((uri: string, diagnostics: any[]) => void) | null = null;

  private sendRequest(method: string, params: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const id = nextId();
      this.pendingRequests.set(id, { resolve, reject });
      this.connection?.send({
        jsonrpc: '2.0',
        id,
        method,
        params,
      });
      // Timeout after 10s
      setTimeout(() => {
        if (this.pendingRequests.has(id)) {
          this.pendingRequests.delete(id);
          reject(new Error(`Request timeout: ${method}`));
        }
      }, 10000);
    });
  }

  private sendNotification(method: string, params: any): void {
    this.connection?.send({
      jsonrpc: '2.0',
      method,
      params,
    });
  }

  private handleMessage(msg: any): void {
    // Handle response
    if (msg.id != null && this.pendingRequests.has(msg.id)) {
      const pending = this.pendingRequests.get(msg.id)!;
      this.pendingRequests.delete(msg.id);
      if (msg.error) {
        pending.reject(msg.error);
      } else {
        pending.resolve(msg.result);
      }
      return;
    }

    // Handle notification
    if (msg.method === 'textDocument/publishDiagnostics' && msg.params) {
      this.onDiagnostics?.(msg.params.uri, msg.params.diagnostics);
    }

    // Handle window/logMessage
    if (msg.method === 'window/logMessage' && msg.params) {
      console.log(`[LSP ${this.language}]`, msg.params.message);
    }
  }
}
