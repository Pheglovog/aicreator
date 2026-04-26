package dap

import (
	"encoding/json"
	"log"
)

// LineMapper maps between user code line numbers and actual (harness-wrapped) line numbers.
type LineMapper struct {
	// HeaderLines is the number of lines the harness adds before user code.
	HeaderLines int
}

// NewLineMapper creates a mapper for the given language.
func NewLineMapper(language string) *LineMapper {
	return &LineMapper{
		HeaderLines: getLineOffset(language),
	}
}

// UserToActual maps a user code line number to the actual line in the wrapped file.
// User code lines are 1-based. Returns the actual 1-based line number.
func (m *LineMapper) UserToActual(userLine int) int {
	return userLine + m.HeaderLines
}

// ActualToUser maps an actual line number back to the user code line number.
// Returns the 1-based user line, or 0 if the line is in the harness header.
func (m *LineMapper) ActualToUser(actualLine int) int {
	userLine := actualLine - m.HeaderLines
	if userLine < 1 {
		return 0 // In harness header, not user code
	}
	return userLine
}

// MapSetBreakpointsRequest intercepts setBreakpoints request and maps user lines to actual lines.
func MapSetBreakpointsRequest(body json.RawMessage, mapper *LineMapper) json.RawMessage {
	var req struct {
		Source struct {
			Path string `json:"path"`
		} `json:"source"`
		Breakpoints []struct {
			Line      int    `json:"line"`
			Column    int    `json:"column,omitempty"`
			Condition string `json:"condition,omitempty"`
			HitCount  int    `json:"hitCondition,omitempty"`
		} `json:"breakpoints"`
		SourceModified bool `json:"sourceModified,omitempty"`
	}

	if err := json.Unmarshal(body, &req); err != nil {
		log.Printf("DAP mapper: failed to unmarshal setBreakpoints: %v", err)
		return body
	}

	// Map each breakpoint line
	for i := range req.Breakpoints {
		req.Breakpoints[i].Line = mapper.UserToActual(req.Breakpoints[i].Line)
	}

	mapped, err := json.Marshal(req)
	if err != nil {
		return body
	}
	return mapped
}

// MapStackTraceResponse intercepts stackTrace response and maps actual lines back to user lines.
func MapStackTraceResponse(body json.RawMessage, mapper *LineMapper) json.RawMessage {
	var resp struct {
		StackFrames []struct {
			ID       int    `json:"id"`
			Name     string `json:"name"`
			Source   *struct {
				Name string `json:"name"`
				Path string `json:"path"`
			} `json:"source,omitempty"`
			Line      int `json:"line"`
			Column    int `json:"column"`
			EndLine   int `json:"endLine,omitempty"`
			EndColumn int `json:"endColumn,omitempty"`
		} `json:"stackFrames"`
		TotalFrames int `json:"totalFrames,omitempty"`
	}

	if err := json.Unmarshal(body, &resp); err != nil {
		return body
	}

	for i := range resp.StackFrames {
		userLine := mapper.ActualToUser(resp.StackFrames[i].Line)
		if userLine > 0 {
			resp.StackFrames[i].Line = userLine
		}
	}

	mapped, err := json.Marshal(resp)
	if err != nil {
		return body
	}
	return mapped
}
