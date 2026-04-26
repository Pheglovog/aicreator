package lsp

import (
	"fmt"
	"os"
	"path/filepath"
)

// EnsureWorkspace initializes the workspace directory and generates language-specific
// config files needed by language servers (go.mod, tsconfig.json, etc.).
func EnsureWorkspace(language string) error {
	dir := getWorkspaceDir()
	if err := os.MkdirAll(dir, 0755); err != nil {
		return fmt.Errorf("create workspace dir: %w", err)
	}

	switch language {
	case "go":
		return ensureGoWorkspace(dir)
	case "typescript":
		return ensureTSWorkspace(dir)
	case "python":
		// Python doesn't need project-level config files
		return nil
	}
	return nil
}

func ensureGoWorkspace(dir string) error {
	goModPath := filepath.Join(dir, "go.mod")
	if _, err := os.Stat(goModPath); err == nil {
		// go.mod already exists
		return nil
	}

	content := `module aicreator-workspace

go 1.22
`
	if err := os.WriteFile(goModPath, []byte(content), 0644); err != nil {
		return fmt.Errorf("write go.mod: %w", err)
	}
	return nil
}

func ensureTSWorkspace(dir string) error {
	tsconfigPath := filepath.Join(dir, "tsconfig.json")
	if _, err := os.Stat(tsconfigPath); err == nil {
		// tsconfig.json already exists
		return nil
	}

	content := `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "lib": ["ES2022"]
  },
  "include": ["**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
`
	if err := os.WriteFile(tsconfigPath, []byte(content), 0644); err != nil {
		return fmt.Errorf("write tsconfig.json: %w", err)
	}
	return nil
}
