package dap

import (
	"encoding/json"
	"testing"
)

func TestLineMapper_UserToActual(t *testing.T) {
	tests := []struct {
		language   string
		userLine   int
		actualLine int
	}{
		{"go", 1, 8},
		{"go", 5, 12},
		{"typescript", 1, 3},
		{"typescript", 10, 12},
		{"python", 1, 3},
		{"python", 5, 7},
	}

	for _, tt := range tests {
		mapper := NewLineMapper(tt.language)
		result := mapper.UserToActual(tt.userLine)
		if result != tt.actualLine {
			t.Errorf("UserToActual(%s, %d) = %d, want %d", tt.language, tt.userLine, result, tt.actualLine)
		}
	}
}

func TestLineMapper_ActualToUser(t *testing.T) {
	tests := []struct {
		language  string
		actualLine int
		userLine   int
	}{
		{"go", 8, 1},
		{"go", 12, 5},
		{"go", 5, 0}, // In harness header
		{"typescript", 3, 1},
		{"typescript", 1, 0}, // In harness header
		{"python", 3, 1},
	}

	for _, tt := range tests {
		mapper := NewLineMapper(tt.language)
		result := mapper.ActualToUser(tt.actualLine)
		if result != tt.userLine {
			t.Errorf("ActualToUser(%s, %d) = %d, want %d", tt.language, tt.actualLine, result, tt.userLine)
		}
	}
}

func TestLineMapper_RoundTrip(t *testing.T) {
	for _, lang := range []string{"go", "typescript", "python"} {
		mapper := NewLineMapper(lang)
		for userLine := 1; userLine <= 50; userLine++ {
			actual := mapper.UserToActual(userLine)
			back := mapper.ActualToUser(actual)
			if back != userLine {
				t.Errorf("Round trip failed for %s: %d → %d → %d", lang, userLine, actual, back)
			}
		}
	}
}

func TestMapSetBreakpointsRequest(t *testing.T) {
	mapper := NewLineMapper("go")

	body := json.RawMessage(`{
		"source": {"path": "aicreator://module/test/main.go"},
		"breakpoints": [
			{"line": 1},
			{"line": 5},
			{"line": 10, "condition": "x > 0"}
		]
	}`)

	mapped := MapSetBreakpointsRequest(body, mapper)

	var req struct {
		Breakpoints []struct {
			Line      int    `json:"line"`
			Condition string `json:"condition,omitempty"`
		} `json:"breakpoints"`
	}
	if err := json.Unmarshal(mapped, &req); err != nil {
		t.Fatalf("unmarshal mapped request: %v", err)
	}

	if len(req.Breakpoints) != 3 {
		t.Fatalf("expected 3 breakpoints, got %d", len(req.Breakpoints))
	}

	// Line 1 → 8 (offset 7 for Go)
	if req.Breakpoints[0].Line != 8 {
		t.Errorf("breakpoint[0].line = %d, want 8", req.Breakpoints[0].Line)
	}
	// Line 5 → 12
	if req.Breakpoints[1].Line != 12 {
		t.Errorf("breakpoint[1].line = %d, want 12", req.Breakpoints[1].Line)
	}
	// Line 10 → 17, condition preserved
	if req.Breakpoints[2].Line != 17 {
		t.Errorf("breakpoint[2].line = %d, want 17", req.Breakpoints[2].Line)
	}
	if req.Breakpoints[2].Condition != "x > 0" {
		t.Errorf("condition not preserved: %s", req.Breakpoints[2].Condition)
	}
}

func TestMapStackTraceResponse(t *testing.T) {
	mapper := NewLineMapper("go")

	body := json.RawMessage(`{
		"stackFrames": [
			{"id": 1, "name": "Process", "line": 8, "column": 1},
			{"id": 2, "name": "main", "line": 30, "column": 5},
			{"id": 3, "name": "harness", "line": 3, "column": 1}
		],
		"totalFrames": 3
	}`)

	mapped := MapStackTraceResponse(body, mapper)

	var resp struct {
		StackFrames []struct {
			ID   int    `json:"id"`
			Name string `json:"name"`
			Line int    `json:"line"`
		} `json:"stackFrames"`
	}
	if err := json.Unmarshal(mapped, &resp); err != nil {
		t.Fatalf("unmarshal mapped response: %v", err)
	}

	// Line 8 → 1 (user code)
	if resp.StackFrames[0].Line != 1 {
		t.Errorf("frame[0].line = %d, want 1", resp.StackFrames[0].Line)
	}
	// Line 30 → 23
	if resp.StackFrames[1].Line != 23 {
		t.Errorf("frame[1].line = %d, want 23", resp.StackFrames[1].Line)
	}
	// Line 3 is in harness header (offset 7), stays unchanged
	if resp.StackFrames[2].Line != 3 {
		t.Errorf("frame[2].line = %d, want 3 (harness lines kept as-is)", resp.StackFrames[2].Line)
	}
}

func TestDebugSessionManager_CreateSession(t *testing.T) {
	mgr := NewDebugSessionManager()

	s1, err := mgr.CreateSession("module-1", "go")
	if err != nil {
		t.Fatalf("CreateSession: %v", err)
	}
	if s1.Language != "go" {
		t.Errorf("expected language go, got %s", s1.Language)
	}
	if s1.Port < 51000 {
		t.Errorf("port should be >= 51000, got %d", s1.Port)
	}

	// Creating session for same module returns existing
	s2, err := mgr.CreateSession("module-1", "go")
	if err != nil {
		t.Fatalf("CreateSession (same module): %v", err)
	}
	if s2.ID != s1.ID {
		t.Error("expected same session for same module")
	}

	// Different module gets new session
	s3, err := mgr.CreateSession("module-2", "python")
	if err != nil {
		t.Fatalf("CreateSession (different module): %v", err)
	}
	if s3.Port == s1.Port {
		t.Error("different sessions should have different ports")
	}

	// Cleanup
	mgr.StopAll()
}

func TestDebugSessionManager_StopSession(t *testing.T) {
	mgr := NewDebugSessionManager()

	s, _ := mgr.CreateSession("module-1", "go")
	mgr.StopSession(s.ID)

	_, ok := mgr.GetSession(s.ID)
	if ok {
		t.Error("session should be removed after stop")
	}
}
