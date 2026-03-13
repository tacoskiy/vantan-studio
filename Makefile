SHELL := /bin/zsh

COMPOSE := docker compose
APP_SERVICE := app
MIGRATION_NAME ?= init

.PHONY: install up down restart logs ps app-shell db-shell prisma-generate migrate seed dev lint typecheck build

install:
	npm install

up:
	$(COMPOSE) up -d mysql

down:
	$(COMPOSE) down

restart:
	$(COMPOSE) restart

logs:
	$(COMPOSE) logs -f

ps:
	$(COMPOSE) ps

app-shell:
	$(COMPOSE) exec $(APP_SERVICE) /bin/bash

db-shell:
	$(COMPOSE) exec mysql mysql -uroot -ppassword vantan_studio

prisma-generate:
	$(COMPOSE) run --rm --no-deps -e DATABASE_URL=mysql://root:password@mysql:3306/vantan_studio $(APP_SERVICE) npx prisma generate

migrate:
	$(COMPOSE) run --rm --no-deps -e DATABASE_URL=mysql://root:password@mysql:3306/vantan_studio $(APP_SERVICE) npx prisma migrate dev --name $(MIGRATION_NAME)

seed:
	$(COMPOSE) run --rm --no-deps -e DATABASE_URL=mysql://root:password@mysql:3306/vantan_studio $(APP_SERVICE) npx prisma db seed

dev:
	$(COMPOSE) up app

lint:
	$(COMPOSE) run --rm --no-deps $(APP_SERVICE) npm run lint

typecheck:
	$(COMPOSE) run --rm --no-deps $(APP_SERVICE) npm run typecheck

build:
	$(COMPOSE) run --rm --no-deps $(APP_SERVICE) npm run build
