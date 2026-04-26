package lsp

import (
	"fmt"
	"io"
	"os"
	"os/exec"
)

// buildCommand creates the exec.Cmd for the given language server.
func buildCommand(language string) (cmd *exec.Cmd, stdin io.WriteCloser, stdout io.ReadCloser, err error) {
	switch language {
	case "go":
		cmd = exec.Command("gopls", "serve")
	case "typescript":
		cmd = exec.Command("typescript-language-server", "--stdio")
	case "python":
		cmd = exec.Command("pylsp")
	default:
		return nil, nil, nil, fmt.Errorf("unsupported language: %s", language)
	}

	// Set working directory to the workspace
	workspace := getWorkspaceDir()
	cmd.Dir = workspace

	// Inherit environment
	cmd.Env = append(os.Environ(),
		fmt.Sprintf("GOPATH=%s/.go", workspace),
	)

	stdinPipe, err := cmd.StdinPipe()
	if err != nil {
		return nil, nil, nil, fmt.Errorf("create stdin pipe: %w", err)
	}

	stdoutPipe, err := cmd.StdoutPipe()
	if err != nil {
		stdinPipe.Close()
		return nil, nil, nil, fmt.Errorf("create stdout pipe: %w", err)
	}

	return cmd, stdinPipe, stdoutPipe, nil
}

// getWorkspaceDir returns the workspace directory path.
func getWorkspaceDir() string {
	home, _ := os.UserHomeDir()
	return fmt.Sprintf("%s/.aicreator-workspace", home)
}

// CheckLanguageServerInstalled checks if the LS binary is available.
func CheckLanguageServerInstalled(language string) (string, error) {
	var binName string
	switch language {
	case "go":
		binName = "gopls"
	case "typescript":
		binName = "typescript-language-server"
	case "python":
		binName = "pylsp"
	default:
		return "", fmt.Errorf("unsupported language: %s", language)
	}

	path, err := exec.LookPath(binName)
	if err != nil {
		return "", fmt.Errorf("%s not found in PATH (install: %s)", binName, getInstallHint(language))
	}
	return path, nil
}

func getInstallHint(language string) string {
	switch language {
	case "go":
		return "go install golang.org/x/tools/gopls@latest"
	case "typescript":
		return "npm install -g typescript-language-server typescript"
	case "python":
		return "pip install python-lsp-server"
	default:
		return ""
	}
}
