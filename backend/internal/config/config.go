package config

import "os"

type Config struct {
	Port           string
	DBPath         string
	GoogleAIKey    string
	DefaultModel   string
}

func Load() *Config {
	return &Config{
		Port:         getEnv("PORT", "8080"),
		DBPath:       getEnv("DB_PATH", "aicreator.db"),
		GoogleAIKey:  getEnv("GOOGLE_AI_KEY", ""),
		DefaultModel: getEnv("DEFAULT_MODEL", "googleai/gemini-2.5-flash"),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
