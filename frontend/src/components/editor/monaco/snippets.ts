// Snippet definitions for Go, TypeScript, and Python
// Uses plain objects to avoid requiring monaco-editor types at import time

interface SnippetDef {
  label: string;
  detail: string;
  insertText: string;
}

const goSnippets: SnippetDef[] = [
  { label: 'func', detail: 'Go function', insertText: 'func ${1:name}(${2:params}) ${3:returnType} {\n\t$0\n}' },
  { label: 'funcr', detail: 'Go method with receiver', insertText: 'func (${1:receiver} ${2:type}) ${3:name}(${4:params}) ${5:returnType} {\n\t$0\n}' },
  { label: 'iferr', detail: 'if err != nil', insertText: 'if err != nil {\n\treturn $0\n}' },
  { label: 'struct', detail: 'Go struct', insertText: 'type ${1:Name} struct {\n\t$0\n}' },
  { label: 'interface', detail: 'Go interface', insertText: 'type ${1:Name} interface {\n\t$0\n}' },
  { label: 'goroutine', detail: 'Goroutine', insertText: 'go func($1) {\n\t$0\n}($2)' },
  { label: 'select', detail: 'Select statement', insertText: 'select {\ncase ${1:v} := <-${2:ch}:\n\t$0\ndefault:\n\n}' },
  { label: 'fori', detail: 'For loop with index', insertText: 'for ${1:i} := 0; ${1:i} < ${2:N}; ${1:i}++ {\n\t$0\n}' },
  { label: 'forr', detail: 'For range loop', insertText: 'for ${1:index}, ${2:value} := range ${3:collection} {\n\t$0\n}' },
  { label: 'main', detail: 'Main function', insertText: 'func main() {\n\t$0\n}' },
];

const tsSnippets: SnippetDef[] = [
  { label: 'function', detail: 'Function declaration', insertText: 'function ${1:name}(${2:params})${3:: ${4:returnType}} {\n\t$0\n}' },
  { label: 'afunc', detail: 'Async arrow function', insertText: 'const ${1:name} = async (${2:params})${3:: Promise<${4:void}>} => {\n\t$0\n}' },
  { label: 'interface', detail: 'TypeScript interface', insertText: 'interface ${1:Name} {\n\t$0\n}' },
  { label: 'type', detail: 'Type alias', insertText: 'type ${1:Name} = ${0}' },
  { label: 'async', detail: 'Async function', insertText: 'async function ${1:name}(${2:params}): Promise<${3:void}> {\n\t$0\n}' },
  { label: 'imp', detail: 'Import statement', insertText: "import { $2 } from '$1'" },
  { label: 'exp', detail: 'Export', insertText: 'export ${0}' },
  { label: 'expdef', detail: 'Export default function', insertText: 'export default function ${1:name}() {\n\t$0\n}' },
  { label: 'try', detail: 'Try-catch', insertText: 'try {\n\t$1\n} catch (${2:error}) {\n\t$0\n}' },
  { label: 'promise', detail: 'New Promise', insertText: 'new Promise<${1:void}>((resolve, reject) => {\n\t$0\n})' },
];

const pythonSnippets: SnippetDef[] = [
  { label: 'def', detail: 'Function definition', insertText: 'def ${1:name}(${2:params})${3:: ${4:return_type}}:\n\t$0' },
  { label: 'cls', detail: 'Class definition', insertText: 'class ${1:Name}:\n\tdef __init__(self${2:, params}):\n\t\t$0' },
  { label: 'if', detail: 'If statement', insertText: 'if ${1:condition}:\n\t$0' },
  { label: 'ife', detail: 'If-else statement', insertText: 'if ${1:condition}:\n\t$2\nelse:\n\t$0' },
  { label: 'for', detail: 'For loop', insertText: 'for ${1:item} in ${2:collection}:\n\t$0' },
  { label: 'try', detail: 'Try-except', insertText: 'try:\n\t$1\nexcept ${2:Exception} as e:\n\t$0' },
  { label: 'lc', detail: 'List comprehension', insertText: '[${1:expr} for ${2:item} in ${3:collection}]' },
  { label: 'dc', detail: 'Dict comprehension', insertText: '{${1:key}: ${2:value} for ${3:item} in ${4:collection}}' },
  { label: 'main', detail: 'Main guard', insertText: "if __name__ == '__main__':\n\t$0" },
  { label: 'async', detail: 'Async function', insertText: 'async def ${1:name}(${2:params}):\n\t$0' },
];

export function registerSnippets(monaco: any): void {
  const toCompletionItems = (snippets: SnippetDef[]) =>
    snippets.map(s => ({
      label: s.label,
      kind: monaco.languages.CompletionItemKind.Snippet,
      insertText: s.insertText,
      insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
      detail: s.detail,
      range: {} as any, // Monaco fills this automatically
    }));

  monaco.languages.registerCompletionItemProvider('go', {
    triggerCharacters: ['f', 'i', 's', 'g', 'm'],
    provideCompletionItems: () => ({ suggestions: toCompletionItems(goSnippets) }),
  });

  monaco.languages.registerCompletionItemProvider('typescript', {
    triggerCharacters: ['f', 'i', 't', 'a', 'e'],
    provideCompletionItems: () => ({ suggestions: toCompletionItems(tsSnippets) }),
  });

  monaco.languages.registerCompletionItemProvider('python', {
    triggerCharacters: ['d', 'c', 'i', 'f', 't', 'l', 'm', 'a'],
    provideCompletionItems: () => ({ suggestions: toCompletionItems(pythonSnippets) }),
  });
}
