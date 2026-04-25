package runtime

import (
	"context"
	"fmt"
	"os/exec"
)

// GoRunner executes Go modules.
type GoRunner struct{}

func NewGoRunner() *GoRunner { return &GoRunner{} }

func (r *GoRunner) Run(ctx context.Context, code string, input map[string]any) (*ExecutionResult, error) {
	base := &BaseRunner{
		Language: "go",
		GetCmd: func(sourceFile string) *exec.Cmd {
			return exec.Command("go", "run", sourceFile)
		},
		GetTemplate: goTemplate,
	}
	return base.Run(ctx, code, input)
}

func goTemplate(userCode string) string {
	return fmt.Sprintf(`package main

import (
	"encoding/json"
	"fmt"
	"os"
	"bufio"
)

%s

func main() {
	scanner := bufio.NewScanner(os.Stdin)
	if !scanner.Scan() {
		fmt.Println("{\"type\":\"result\",\"id\":\"\",\"success\":false,\"errorOutput\":\"no input\"}")
		return
	}
	var invoke struct {
		Type  string         `+"`"+`json:"type"`+"`"+`
		ID    string         `+"`"+`json:"id"`+"`"+`
		Input map[string]any `+"`"+`json:"input"`+"`"+`
	}
	if err := json.Unmarshal(scanner.Bytes(), &invoke); err != nil {
		fmt.Println("{\"type\":\"result\",\"id\":\"\",\"success\":false,\"errorOutput\":\"invalid input\"}")
		return
	}
	output, err := Process(invoke.Input)
	if err != nil {
		result, _ := json.Marshal(map[string]any{"type": "result", "id": invoke.ID, "success": false, "errorOutput": err.Error()})
		fmt.Println(string(result))
		return
	}
	result, _ := json.Marshal(map[string]any{"type": "result", "id": invoke.ID, "output": output, "success": true})
	fmt.Println(string(result))
}`, userCode)
}

// TypeScriptRunner executes TypeScript modules.
type TypeScriptRunner struct{}

func NewTypeScriptRunner() *TypeScriptRunner { return &TypeScriptRunner{} }

func (r *TypeScriptRunner) Run(ctx context.Context, code string, input map[string]any) (*ExecutionResult, error) {
	base := &BaseRunner{
		Language: "typescript",
		GetCmd: func(sourceFile string) *exec.Cmd {
			return exec.Command("npx", "tsx", sourceFile)
		},
		GetTemplate: tsTemplate,
	}
	return base.Run(ctx, code, input)
}

func tsTemplate(userCode string) string {
	return fmt.Sprintf(`import * as readline from 'readline';

%s

const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line: string) => {
  try {
    const invoke = JSON.parse(line);
    if (invoke.type === 'invoke') {
      Promise.resolve(Process(invoke.input))
        .then((output: any) => {
          console.log(JSON.stringify({ type: 'result', id: invoke.id, output, success: true }));
          rl.close();
        })
        .catch((err: any) => {
          console.log(JSON.stringify({ type: 'result', id: invoke.id, success: false, errorOutput: String(err) }));
          rl.close();
        });
    }
  } catch (err: any) {
    console.log(JSON.stringify({ type: 'result', id: '', success: false, errorOutput: String(err) }));
    rl.close();
  }
});
`, userCode)
}

// PythonRunner executes Python modules.
type PythonRunner struct{}

func NewPythonRunner() *PythonRunner { return &PythonRunner{} }

func (r *PythonRunner) Run(ctx context.Context, code string, input map[string]any) (*ExecutionResult, error) {
	base := &BaseRunner{
		Language: "python",
		GetCmd: func(sourceFile string) *exec.Cmd {
			return exec.Command("python3", sourceFile)
		},
		GetTemplate: pyTemplate,
	}
	return base.Run(ctx, code, input)
}

func pyTemplate(userCode string) string {
	return fmt.Sprintf(`import sys
import json

%s

def main():
    line = sys.stdin.readline().strip()
    if not line:
        print(json.dumps({"type": "result", "id": "", "success": False, "errorOutput": "no input"}))
        return
    try:
        invoke = json.loads(line)
        if invoke.get("type") == "invoke":
            result = process(invoke.get("input", {}))
            print(json.dumps({"type": "result", "id": invoke["id"], "output": result, "success": True}))
    except Exception as e:
        print(json.dumps({"type": "result", "id": invoke.get("id", ""), "success": False, "errorOutput": str(e)}))

if __name__ == "__main__":
    main()
`, userCode)
}

// GetRunner returns the appropriate runner for the given language.
func GetRunner(language string) (ModuleRunner, error) {
	switch language {
	case "go":
		return NewGoRunner(), nil
	case "typescript":
		return NewTypeScriptRunner(), nil
	case "python":
		return NewPythonRunner(), nil
	default:
		return nil, fmt.Errorf("unsupported language: %s", language)
	}
}
