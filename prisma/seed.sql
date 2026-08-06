-- Vala AI module — idempotent seed matching src/lib/ai/seed.server.ts.
-- Apply after prisma/migrations/0001_init/migration.sql:
--   psql "$DATABASE_URL" -f prisma/migrations/0001_init/migration.sql
--   psql "$DATABASE_URL" -f prisma/seed.sql

INSERT INTO "ai_projects" ("id","title","url","status","stack","lastDeploy") VALUES
  ('prj-nexus-storefront','Nexus Storefront','https://nexus-storefront.softwarevala.app','active','React + PostgreSQL', NOW() - INTERVAL '5 hours'),
  ('prj-sapphire-crm','Sapphire CRM','https://sapphire-crm.softwarevala.app','active','React + Prisma', NOW() - INTERVAL '21 hours'),
  ('prj-reseller-portal','Reseller Portal','https://reseller.softwarevala.app','building','React + Node', NOW() - INTERVAL '2 hours'),
  ('prj-billing-engine','Billing Engine','https://billing.softwarevala.app','active','Node + PostgreSQL', NOW() - INTERVAL '48 hours'),
  ('prj-support-desk','Support Desk',NULL,'paused','React', NOW() - INTERVAL '190 hours')
ON CONFLICT ("id") DO UPDATE SET
  "title" = EXCLUDED."title", "url" = EXCLUDED."url", "status" = EXCLUDED."status",
  "stack" = EXCLUDED."stack", "lastDeploy" = EXCLUDED."lastDeploy";

INSERT INTO "ai_prompts" ("id","project_id","role","content","language","model","tokens","createdAt") VALUES
  ('pmt-1041','prj-nexus-storefront','user','Audit the checkout route for dead links and missing API handlers.','English','openai/gpt-5.6-sol',412, NOW() - INTERVAL '1 hour'),
  ('pmt-1040','prj-nexus-storefront','assistant','Checkout route scan complete. 2 unmapped handlers found in /api/orders, no dead links detected.','English','openai/gpt-5.6-sol',866, NOW() - INTERVAL '1 hour'),
  ('pmt-1039','prj-sapphire-crm','user','लीड स्कोरिंग नियम अपडेट करो और लॉग दिखाओ।','Hindi','openai/gpt-5.6-sol',198, NOW() - INTERVAL '6 hours'),
  ('pmt-1038','prj-billing-engine','user','Explain the retry policy applied to failed PayU settlements.','English','openai/gpt-5.6-sol',254, NOW() - INTERVAL '19 hours'),
  ('pmt-1037','prj-reseller-portal','user','Generate a rollback plan for build 4821 before deploy.','English','openai/gpt-5.6-sol',331, NOW() - INTERVAL '27 hours')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "ai_execution_logs" ("id","project_id","command","status","durationMs","createdAt") VALUES
  ('log-8841','prj-nexus-storefront','audit checkout route','success',1840, NOW() - INTERVAL '1 hour'),
  ('log-8840','prj-reseller-portal','generate rollback plan build 4821','warning',3120, NOW() - INTERVAL '3 hours'),
  ('log-8839','prj-sapphire-crm','update lead scoring rules','success',940, NOW() - INTERVAL '6 hours'),
  ('log-8838','prj-billing-engine','reconcile settlement batch 0912','error',5410, NOW() - INTERVAL '12 hours'),
  ('log-8837','prj-nexus-storefront','scan permission matrix','success',1220, NOW() - INTERVAL '20 hours'),
  ('log-8836','prj-billing-engine','verify invoice templates','success',760, NOW() - INTERVAL '30 hours')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "ai_models" ("id","name","provider","status","requests","latencyMs","load","updatedAt") VALUES
  ('mdl-1','openai/gpt-5.6-sol','OpenAI','active',4231,1200,78, NOW()),
  ('mdl-2','google/gemini-3-flash-preview','Google','active',3820,900,65, NOW()),
  ('mdl-3','openai/gpt-5-mini','OpenAI','active',2104,420,45, NOW()),
  ('mdl-4','openai/text-embedding-3-small','OpenAI','active',1904,610,52, NOW()),
  ('mdl-5','google/gemini-3-pro-image','Google','idle',892,2100,12, NOW())
ON CONFLICT ("name") DO UPDATE SET
  "provider" = EXCLUDED."provider", "status" = EXCLUDED."status", "requests" = EXCLUDED."requests",
  "latencyMs" = EXCLUDED."latencyMs", "load" = EXCLUDED."load", "updatedAt" = NOW();

INSERT INTO "ai_credit_accounts"
  ("id","owner_id","org_id","balance","today_usage","month_usage","runway_days","low_balance_threshold","updatedAt")
VALUES ('acct-primary',NULL,NULL,2450,156.4,4230.5,18,500, NOW())
ON CONFLICT ("id") DO UPDATE SET
  "balance" = EXCLUDED."balance", "today_usage" = EXCLUDED."today_usage",
  "month_usage" = EXCLUDED."month_usage", "runway_days" = EXCLUDED."runway_days",
  "low_balance_threshold" = EXCLUDED."low_balance_threshold", "updatedAt" = NOW();

INSERT INTO "ai_usage_breakdown" ("id","account_id","service","amount","percent","period") VALUES
  ('usg-1','acct-primary','Command Center Chat',1245,45,'month'),
  ('usg-2','acct-primary','Image Generation',567,20,'month'),
  ('usg-3','acct-primary','Embeddings',432,16,'month'),
  ('usg-4','acct-primary','Audio Services',298,11,'month'),
  ('usg-5','acct-primary','Other',218,8,'month')
ON CONFLICT ("service","period") DO UPDATE SET
  "amount" = EXCLUDED."amount", "percent" = EXCLUDED."percent";

INSERT INTO "ai_credit_transactions" ("id","account_id","reference","type","description","amount","balance","createdAt") VALUES
  ('txn-001','acct-primary','TXN-2451','usage','Command Center API calls',-45.2,2450, NOW() - INTERVAL '2 hours'),
  ('txn-002','acct-primary','TXN-2450','usage','Image generation',-12.5,2495.2, NOW() - INTERVAL '4 hours'),
  ('txn-003','acct-primary','TXN-2449','topup','Credit top-up',500,2507.7, NOW() - INTERVAL '26 hours'),
  ('txn-004','acct-primary','TXN-2448','usage','Embeddings API',-8.3,2007.7, NOW() - INTERVAL '50 hours'),
  ('txn-005','acct-primary','TXN-2447','refund','Failed request refund',2.5,2016, NOW() - INTERVAL '74 hours'),
  ('txn-006','acct-primary','TXN-2446','usage','Audio transcription',-23.8,2013.5, NOW() - INTERVAL '98 hours'),
  ('txn-007','acct-primary','TXN-2445','usage','Content moderation',-5.2,2037.3, NOW() - INTERVAL '122 hours')
ON CONFLICT ("reference") DO NOTHING;

INSERT INTO "ai_settings" ("id","key","label","description","enabled","locked","icon","updatedAt") VALUES
  ('set-1','ai-auto-fix','AI Auto-Fix','Automatically fix detected bugs',true,false,'bot', NOW()),
  ('set-2','ai-testing','AI Auto-Testing','Run tests automatically after builds',true,false,'bot', NOW()),
  ('set-3','security-scan','Security Scanning','Scan for vulnerabilities before deploy',true,true,'shield', NOW()),
  ('set-4','notifications','Build Notifications','Get notified on build status changes',true,false,'bell', NOW()),
  ('set-5','code-preview','Source Code View','Allow viewing source code',false,true,'eye', NOW()),
  ('set-6','download','Code Download','Allow downloading source code',false,true,'lock', NOW()),
  ('set-7','domain-lock','Domain Lock','Enforce domain restrictions on demos',true,true,'globe', NOW()),
  ('set-8','license-check','License Enforcement','Validate licenses before deployment',true,true,'key', NOW())
ON CONFLICT ("key") DO UPDATE SET
  "label" = EXCLUDED."label", "description" = EXCLUDED."description",
  "locked" = EXCLUDED."locked", "icon" = EXCLUDED."icon", "updatedAt" = NOW();

INSERT INTO "ai_issues" ("id","project_id","category","label","severity","count","detail") VALUES
  ('iss-1',NULL,'broken-buttons','Broken Buttons','info',0,'All interactive controls resolved to a handler.'),
  ('iss-2',NULL,'dead-routes','Dead Routes','info',0,'Every registered route resolves to a component.'),
  ('iss-3','prj-nexus-storefront','missing-apis','Missing APIs','warning',2,'2 unmapped handlers detected in /api/orders.'),
  ('iss-4',NULL,'permission-issues','Permission Issues','info',0,'Permission matrix consistent across modules.'),
  ('iss-5','prj-billing-engine','failed-executions','Failed Executions (24h)','critical',1,'Settlement batch 0912 reconciliation failed.')
ON CONFLICT ("id") DO UPDATE SET
  "severity" = EXCLUDED."severity", "count" = EXCLUDED."count", "detail" = EXCLUDED."detail";

INSERT INTO "ai_snapshots" ("id","project_id","label","stable","sizeKb","createdAt") VALUES
  ('snap-4823','prj-nexus-storefront','Build 4823 — checkout audit applied',true,18420, NOW() - INTERVAL '1 hour'),
  ('snap-4822','prj-sapphire-crm','Build 4822 — lead scoring rules',true,15230, NOW() - INTERVAL '6 hours'),
  ('snap-4821','prj-reseller-portal','Build 4821 — reseller payout screens',false,16780, NOW() - INTERVAL '27 hours'),
  ('snap-4820','prj-billing-engine','Build 4820 — invoice template refresh',true,14110, NOW() - INTERVAL '49 hours')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "ai_lock_state" ("id","scope","locked","reason","changedBy","updatedAt")
VALUES ('singleton','global',true,'Write operations require an approved change request.','system', NOW() - INTERVAL '3 hours')
ON CONFLICT ("scope") DO UPDATE SET
  "locked" = EXCLUDED."locked", "reason" = EXCLUDED."reason",
  "changedBy" = EXCLUDED."changedBy", "updatedAt" = NOW();
