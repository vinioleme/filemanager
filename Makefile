# ─────────────────────────────────────────────
#  File Manager – Makefile
#  Requires: Docker ≥ 20.10 with the Compose plugin
#  Usage: make up | make down | make logs | make clean
# ─────────────────────────────────────────────

COMPOSE = docker compose

.PHONY: up down logs clean rebuild

## Start all services (build images if needed)
up:
	$(COMPOSE) up -d --build
	@echo ""
	@echo "✅  Aplicação disponível em:"
	@echo "    Frontend → http://localhost:5173"
	@echo "    Backend  → http://localhost:5000"

## Stop and remove containers (keeps volumes)
down:
	$(COMPOSE) down

## Follow logs of all services
logs:
	$(COMPOSE) logs -f

## Stop, remove containers AND volumes (reset completo)
clean:
	$(COMPOSE) down -v --remove-orphans

## Rebuild images from scratch
rebuild:
	$(COMPOSE) up -d --build --force-recreate
