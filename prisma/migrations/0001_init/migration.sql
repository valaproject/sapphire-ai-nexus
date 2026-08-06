-- Vala AI module — initial schema.
-- Mirrors prisma/schema.prisma one-for-one so it can be applied with
-- `prisma migrate deploy` or directly with `psql -f`.

CREATE TABLE "ai_projects" (
  "id"         TEXT PRIMARY KEY,
  "owner_id"   TEXT,
  "org_id"     TEXT,
  "title"      TEXT NOT NULL,
  "url"        TEXT,
  "status"     TEXT NOT NULL DEFAULT 'active',
  "stack"      TEXT,
  "lastDeploy" TIMESTAMP(3),
  "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "ai_projects_owner_id_idx" ON "ai_projects"("owner_id");
CREATE INDEX "ai_projects_org_id_idx" ON "ai_projects"("org_id");
CREATE INDEX "ai_projects_status_idx" ON "ai_projects"("status");
CREATE INDEX "ai_projects_title_idx" ON "ai_projects"("title");

CREATE TABLE "ai_prompts" (
  "id"         TEXT PRIMARY KEY,
  "project_id" TEXT REFERENCES "ai_projects"("id") ON DELETE SET NULL,
  "owner_id"   TEXT,
  "org_id"     TEXT,
  "role"       TEXT NOT NULL,
  "content"    TEXT NOT NULL,
  "language"   TEXT NOT NULL DEFAULT 'English',
  "model"      TEXT,
  "tokens"     INTEGER NOT NULL DEFAULT 0,
  "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "ai_prompts_project_id_createdAt_idx" ON "ai_prompts"("project_id", "createdAt");
CREATE INDEX "ai_prompts_owner_id_idx" ON "ai_prompts"("owner_id");
CREATE INDEX "ai_prompts_org_id_idx" ON "ai_prompts"("org_id");

CREATE TABLE "ai_execution_logs" (
  "id"         TEXT PRIMARY KEY,
  "project_id" TEXT REFERENCES "ai_projects"("id") ON DELETE SET NULL,
  "owner_id"   TEXT,
  "org_id"     TEXT,
  "command"    TEXT NOT NULL,
  "status"     TEXT NOT NULL,
  "durationMs" INTEGER NOT NULL DEFAULT 0,
  "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "ai_execution_logs_createdAt_idx" ON "ai_execution_logs"("createdAt");
CREATE INDEX "ai_execution_logs_owner_id_idx" ON "ai_execution_logs"("owner_id");
CREATE INDEX "ai_execution_logs_org_id_idx" ON "ai_execution_logs"("org_id");

CREATE TABLE "ai_models" (
  "id"        TEXT PRIMARY KEY,
  "name"      TEXT NOT NULL UNIQUE,
  "provider"  TEXT NOT NULL,
  "status"    TEXT NOT NULL DEFAULT 'active',
  "requests"  INTEGER NOT NULL DEFAULT 0,
  "latencyMs" INTEGER NOT NULL DEFAULT 0,
  "load"      INTEGER NOT NULL DEFAULT 0,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "ai_models_provider_idx" ON "ai_models"("provider");
CREATE INDEX "ai_models_status_idx" ON "ai_models"("status");

CREATE TABLE "ai_credit_accounts" (
  "id"                    TEXT PRIMARY KEY,
  "owner_id"              TEXT,
  "org_id"                TEXT,
  "balance"               DECIMAL(12,2) NOT NULL DEFAULT 0,
  "today_usage"           DECIMAL(12,2) NOT NULL DEFAULT 0,
  "month_usage"           DECIMAL(12,2) NOT NULL DEFAULT 0,
  "runway_days"           INTEGER NOT NULL DEFAULT 0,
  "low_balance_threshold" DECIMAL(12,2) NOT NULL DEFAULT 0,
  "updatedAt"             TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "ai_credit_accounts_owner_id_org_id_key" ON "ai_credit_accounts"("owner_id", "org_id");

CREATE TABLE "ai_credit_transactions" (
  "id"          TEXT PRIMARY KEY,
  "account_id"  TEXT REFERENCES "ai_credit_accounts"("id") ON DELETE CASCADE,
  "reference"   TEXT NOT NULL UNIQUE,
  "type"        TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "amount"      DECIMAL(12,2) NOT NULL,
  "balance"     DECIMAL(12,2) NOT NULL,
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "ai_credit_transactions_createdAt_idx" ON "ai_credit_transactions"("createdAt");

CREATE TABLE "ai_usage_breakdown" (
  "id"         TEXT PRIMARY KEY,
  "account_id" TEXT REFERENCES "ai_credit_accounts"("id") ON DELETE CASCADE,
  "service"    TEXT NOT NULL,
  "amount"     DECIMAL(12,2) NOT NULL,
  "percent"    INTEGER NOT NULL,
  "period"     TEXT NOT NULL
);
CREATE UNIQUE INDEX "ai_usage_breakdown_service_period_key" ON "ai_usage_breakdown"("service", "period");

CREATE TABLE "ai_settings" (
  "id"          TEXT PRIMARY KEY,
  "key"         TEXT NOT NULL UNIQUE,
  "label"       TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "enabled"     BOOLEAN NOT NULL DEFAULT false,
  "locked"      BOOLEAN NOT NULL DEFAULT false,
  "icon"        TEXT NOT NULL,
  "updatedAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "ai_issues" (
  "id"         TEXT PRIMARY KEY,
  "project_id" TEXT REFERENCES "ai_projects"("id") ON DELETE SET NULL,
  "owner_id"   TEXT,
  "org_id"     TEXT,
  "category"   TEXT NOT NULL,
  "label"      TEXT NOT NULL,
  "severity"   TEXT NOT NULL DEFAULT 'info',
  "count"      INTEGER NOT NULL DEFAULT 0,
  "detail"     TEXT,
  "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "ai_issues_owner_id_idx" ON "ai_issues"("owner_id");
CREATE INDEX "ai_issues_org_id_idx" ON "ai_issues"("org_id");

CREATE TABLE "ai_snapshots" (
  "id"         TEXT PRIMARY KEY,
  "project_id" TEXT REFERENCES "ai_projects"("id") ON DELETE SET NULL,
  "owner_id"   TEXT,
  "org_id"     TEXT,
  "label"      TEXT NOT NULL,
  "stable"     BOOLEAN NOT NULL DEFAULT true,
  "sizeKb"     INTEGER NOT NULL DEFAULT 0,
  "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "ai_snapshots_createdAt_idx" ON "ai_snapshots"("createdAt");
CREATE INDEX "ai_snapshots_owner_id_idx" ON "ai_snapshots"("owner_id");
CREATE INDEX "ai_snapshots_org_id_idx" ON "ai_snapshots"("org_id");

CREATE TABLE "ai_lock_state" (
  "id"        TEXT PRIMARY KEY DEFAULT 'singleton',
  "scope"     TEXT NOT NULL DEFAULT 'global',
  "locked"    BOOLEAN NOT NULL DEFAULT true,
  "reason"    TEXT,
  "changedBy" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "ai_lock_state_scope_key" ON "ai_lock_state"("scope");
