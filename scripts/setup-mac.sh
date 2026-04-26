#!/bin/bash
# AICreator Mac Environment Setup Script
# Installs all required language servers and debug adapters for VSCode fusion features.

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

check_tool() {
  if command -v "$1" &> /dev/null; then
    echo -e "${GREEN}✓${NC} $1 ($(command -v "$1"))"
    return 0
  else
    echo -e "${RED}✗${NC} $1 not found"
    return 1
  fi
}

echo "=== AICreator Mac Environment Setup ==="
echo ""

# Check base prerequisites
echo "--- Base Prerequisites ---"
MISSING_BASE=0

for tool in go node python3 npm; do
  if ! check_tool "$tool"; then
    MISSING_BASE=1
  fi
done

if [ "$MISSING_BASE" -eq 1 ]; then
  echo ""
  echo -e "${RED}Missing base prerequisites. Please install them first:${NC}"
  echo "  Go:     https://go.dev/dl/"
  echo "  Node:   https://nodejs.org/"
  echo "  Python: https://www.python.org/"
  exit 1
fi

echo ""

# --- Language Servers ---
echo "--- Language Servers (LSP) ---"

# gopls (Go)
if check_tool gopls; then
  echo "  Version: $(gopls version 2>/dev/null | head -1 || echo 'unknown')"
else
  echo -e "${YELLOW}Installing gopls...${NC}"
  go install golang.org/x/tools/gopls@latest
  echo -e "${GREEN}✓ gopls installed${NC}"
fi

echo ""

# typescript-language-server
if check_tool typescript-language-server; then
  echo "  Version: $(typescript-language-server --version 2>/dev/null | head -1 || echo 'unknown')"
else
  echo -e "${YELLOW}Installing typescript-language-server...${NC}"
  npm install -g typescript-language-server typescript
  echo -e "${GREEN}✓ typescript-language-server installed${NC}"
fi

echo ""

# pylsp (Python)
if check_tool pylsp; then
  echo "  Version: $(pylsp --version 2>/dev/null | head -1 || echo 'unknown')"
else
  echo -e "${YELLOW}Installing python-lsp-server...${NC}"
  pip3 install python-lsp-server
  echo -e "${GREEN}✓ pylsp installed${NC}"
fi

echo ""

# --- Debug Adapters ---
echo "--- Debug Adapters (DAP) ---"

# delve (Go debugger)
if check_tool dlv; then
  echo "  Version: $(dlv version 2>/dev/null | head -1 || echo 'unknown')"
else
  echo -e "${YELLOW}Installing delve...${NC}"
  go install github.com/go-delve/delve/cmd/dlv@latest
  echo -e "${GREEN}✓ delve installed${NC}"
fi

echo ""

# debugpy (Python debugger)
if python3 -c "import debugpy" 2>/dev/null; then
  echo -e "${GREEN}✓${NC} debugpy ($(python3 -c "import debugpy; print(debugpy.__version__)" 2>/dev/null || echo 'installed'))"
else
  echo -e "${YELLOW}Installing debugpy...${NC}"
  pip3 install debugpy
  echo -e "${GREEN}✓ debugpy installed${NC}"
fi

echo ""

# Node.js inspector is built-in, no installation needed
echo -e "${GREEN}✓${NC} node --inspect (built-in)"

echo ""
echo "=== Setup Complete ==="
echo ""
echo "Installed tools:"
echo "  LSP: gopls, typescript-language-server, pylsp"
echo "  DAP: delve, debugpy, node --inspect"
echo ""
echo "To verify, restart AICreator and open a module in the editor."
