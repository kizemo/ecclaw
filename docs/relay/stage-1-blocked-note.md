# Stage 1 blocked note (chain relay-chain-20261203-132012, link relay-01of04)

- Time: 2026-12-03, shortly after 13:20 start.
- Reason: quota-guard reports MiniMax Token Plan block at 100% (block ends 15:00). Per house rule (>=95%: stop immediately) and human checkpoint "paid, quota, account or permission decisions", stage 1 forensics was not expanded. No 429 was taken, no half-written state left.
- Ledger state at stop: status=blocked, current_stage=1, max_stages=4, stages/sessions/notes empty except this block record; no product code, no suites, no plan doc modified.
- Restart recipe (human, next quota block):
  1. Archive/move live docs/relay.json (its presence makes start-relay exit 3; see memory ecclaw_relay_ledger_archive_trap).
  2. pwsh -NoProfile -ExecutionPolicy Bypass -File "F:\soft\00selfmade\ecclaw\docs\relay\start-relay.ps1" -Target "C20 = C19 reading-protocol in-repo carrier (#11+#12)" -PlanDoc "docs\plan-relay-next17.md" -MaxStages 4
  3. C20 scope reminder: in-repo durable carrier for C19 log-reading protocol (direction C: readable log carrier, do NOT change summary format; direction B: document the correct PS-captures-Node-output recipe in one durable doc). Zero changes to product code, suites, summary format, differ.
