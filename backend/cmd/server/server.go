package main

import (
	"github.com/hsh/aicreator/backend/internal/config"
	"github.com/hsh/aicreator/backend/internal/db"
	"github.com/hsh/aicreator/backend/internal/service"
	"github.com/hsh/aicreator/backend/internal/ai"
	"github.com/hsh/aicreator/backend/api"
)

type Server struct {
	queries   *db.Queries
	cfg       *config.Config
	validator *service.ConnectionValidator
	generator *ai.Generator
}

// Compile-time check that Server implements the strict interface
var _ api.StrictServerInterface = (*Server)(nil)
