# Paperclip on steve-MS-7C02: npm package today, pinned fork tomorrow

Status: **plan only, nothing applied.** Written 2026-12-06 (America/Chicago) from read-only checks on
`steve-MS-7C02` and a read-only comparison of this fork against upstream. No service was restarted,
nothing was installed or edited, no `sudo`. `master` of this fork is untouched.

Fork: `CultureReset/paperclip` (public, fork of `paperclipai/paperclip`).

| Ref in the fork | SHA | What it is |
|---|---|---|
| `master` | `c4dd7aa09d80dc628cea73a6d81223db1a268a7d` | 8 custom commits on an old upstream base |
| `backup/master-before-pin-20261203` | `c4dd7aa09d80dc628cea73a6d81223db1a268a7d` | identical to `master` (safety copy) |
| `nextgent/pinned-v2026.1202.0` | `1ffe1fecb0d2dab06987d89069fe502842f75d9b` | exactly upstream tag `v2026.1202.0`, no custom commits |
| tag `v2026.1012.0` (upstream) | `bba6a45f0d364cfd962ac59b3bdf2426a8222adb` | what steve runs today |
| tag `v2026.1117.0` (upstream) | `c0f132898d2a2677312d8c72096187b27a3d9a38` | what the Docker app stack on steve runs |

## 1. Current run method (evidence from steve)

Paperclip on steve is the **published npm package `paperclipai` 2026.1012.0, installed by the
Paperclip managed installer**. It is not the fork and not a source checkout.

- Unit: **user** systemd unit `~/.config/systemd/user/paperclipai.service`, enabled, active since
  2026-12-01 16:07 CST. There is no system-level unit (`systemctl cat paperclipai.service` as system: "could not be found").
  - `ExecStart="/home/steve/.local/bin/paperclipai" run --instance "default"`
  - `Type=notify`, `Restart=always`, `KillMode=mixed` (so the embedded Postgres drains cleanly), `TimeoutStartSec=900`
  - `Environment=PAPERCLIP_HOME=/home/steve/.paperclip`, `PAPERCLIP_INSTANCE_ID=default`, `PAPERCLIP_SERVICE_MANAGED=1`
  - Drop-ins: `boot-order.conf` (waits for `llm.service`, `openclaw-gateway.service`, `gbrain-audit-gw.service`; `ExecStartPre` wait-for `127.0.0.1:4000` and `:18789`), `clean-stop.conf`, `timeout.conf`
- Process: `/home/steve/.nvm/versions/node/v24.22.0/bin/node /home/steve/.paperclip/cli/current/node_modules/paperclipai/dist/index.js run --instance default`
- The shim `~/.local/bin/paperclipai` is a "managed install shim v1" that pins Node v24.22.0.
- Install store: `~/.paperclip/cli/current -> installs/npm/2026.1012.0`; `cli/install.json`:
  `{"source":"npm","version":"2026.1012.0","channel":"pinned","installedAt":"2026-10-17T06:01:16.834Z","previous":[]}`.
  `previous` is empty, so there is no older payload to roll back to today.
- `~/.paperclip/cli/installs/npm/2026.1012.0/node_modules/paperclipai/package.json`: name `paperclipai`, version `2026.1012.0`; `@paperclipai/server` 2026.1012.0 and 15 other `@paperclipai/*` packages, all 2026.1012.0.
- Live `GET http://127.0.0.1:3100/api/health` -> `"version":"2026.1012.0"`, `"commit":"bba6a45f0d364cfd962ac59b3bdf2426a8222adb"`. That commit is exactly upstream tag `v2026.1012.0`.
- `npm ls -g` does not list paperclipai (the managed installer does not use the global npm tree).
  Global `@paperclipai/mcp-server` 2026.1012.0 (under the nvm Node 24 tree) is what the MCP wrappers use.
- Update checker (`cli/update-check.json`) last saw `latest: 2026.1117.0` on 2026-12-01. The npm `latest` dist-tag is now `2026.1202.0`.

Config and data (paths only; no secrets printed):

| Item | Path |
|---|---|
| Instance root | `/home/steve/.paperclip/instances/default/` |
| Config | `.../default/config.json` (plus `.backup` and `.bak.20261102164459`) |
| Embedded Postgres data | `.../default/db` (PG 18, port 54329, 110 MB) |
| DB backups | `.../default/data/backups` (hourly, 30-day retention, 117 files; newest `paperclip-20261206-000719.sql.gz`) |
| Uploads/storage | `.../default/data/storage` (local_disk), `data/run-logs`, `data/workspace-operation-logs` |
| Secrets (do not copy into git) | `.../default/secrets/` (`master.key`, `decision-signing.key`; provider `local_encrypted`) |
| Company/workspace files | `.../default/companies/`, `.../default/workspaces/` |
| Server | `127.0.0.1:3100`, `local_trusted`, private, loopback; allowed hostnames include the tailnet name and `paperclip.voicecommandapi.com` |

`config.json` stores **absolute paths** (`embeddedPostgresDataDir`, backup dir, `logDir`, storage `baseDir`), so a copied instance needs those rewritten.

Things attached to it: `paperclip-approval-bridge.service` (user; `After=paperclipai.service`, calls `127.0.0.1:3100/api`),
`ghost-trail-ingest.service` (user, inactive), MCP wrappers (`paperclip-mcp-slim`, `@paperclipai/mcp-server`), and a local clone
`~/work/paperclip` (on `docs/command-center-sms-approval`, clean; **not** what runs).

Also on steve, separate from the above: a Docker `ghost-app-paperclip-server-1` running `ghcr.io/paperclipai/paperclip:2026.1117.0`
on `127.0.0.1:13100` with its own data under `/home/steve/ngstack/home/data/paperclip/home`. That is a different instance and is out of scope here.

Live database state: the newest backup has **304 rows in `drizzle.__drizzle_migrations`**, one company, and agents using
`hermes_local` (6), `codex_local` (1), `claude_local` (1), `openclaw_gateway` (1).

## 2. Version delta

Mapping: npm `2026.1012.0` = upstream tag `v2026.1012.0` = `bba6a45f0d36` (verified by the health `commit` field and by `git cat-file` on the fork's fetched upstream tags).

| Comparison | Result |
|---|---|
| steve (`v2026.1012.0`) -> pinned (`v2026.1202.0`) | **3,525 commits** forward; 12,679 files changed (+2.04M / -0.28M lines) |
| fork `master` vs steve | **master is 228 commits behind v2026.1012.0** (merge-base `01d9a121859a`, 2026-09-26) and 8 ahead |
| fork `master` vs pinned | 3,751 behind, 8 ahead |
| DB migrations (`packages/db/src/migrations/*.sql`) | `master`: 283 (last `0284_petite_genesis`). steve live DB: 304 (last `0305_chubby_vin_gonzales`). pinned: 498 (last `0499_numerous_whizzer`) -> 194 new migrations |
| Node | pinned requires `>=24.11.0`; steve's service already uses v24.22.0 (the interactive shell's v22.23.3 is irrelevant to the service) |
| Auth library | Better Auth 1.7.2 -> 1.7.16 (with an account migration) |
| Adapters present in both | claude_local, codex_local, gemini_local, grok_local, cursor_local/cloud, opencode_local, pi_local, kimi_local, hermes, openclaw_gateway, ... (same set; versions move) |

**Do not run fork `master` on steve.** It is older than what is running and has fewer migrations (283) than the live database
(304). That is a downgrade against a newer schema. The only sensible fork target is `nextgent/pinned-v2026.1202.0`
(or a branch derived from it).

In fork but not in npm 2026.1012.0: the 8 custom commits below (net 13 files). In npm 2026.1012.0 but not in the fork `master`: 228 upstream commits.
In pinned but not in 1012: 3,525 upstream commits (9,076 files added, 3,269 modified, 189 deleted, 145 renamed), including 194 migrations.

## 3. What the 8 custom commits do

Net effect of all 8: 13 files, +312/-10. None touches adapters, the runner, the CLI or the local-box path; they are cloud/SaaS demo changes.

| Commit | Date | What it does |
|---|---|---|
| `4e86d196c6` | 2026-10-01 | Adds a `plugin-cybercheck` package (14 files, +1,304) |
| `2432a487a2` | 2026-10-01 | Removes it again (net zero) |
| `034350699b` | 2026-10-01 | **Self-serve workspaces.** With `PAPERCLIP_SELF_SERVE_COMPANIES=true` on an authenticated deployment, a signed-in user with no organization gets "Create your workspace" and becomes its owner. Touches `server/src/services/self-serve.ts` (new), `routes/companies.ts`, `routes/health.ts` (`features.selfServeCompanies`), `ui/.../CloudAccessGate.tsx`, `doc/DEPLOYMENT-MODES.md`, plus a test. Off by default. |
| `a9b59ca45d` | 2026-10-01 | Merge of PR #2 (the three commits above) |
| `360f17936d` | 2026-10-16 | `ui/api/health.js` serverless `/api/health` for a Vercel UI deploy; makes the UI API base configurable (`ui/src/api/client.ts`) |
| `dc0a649e27` | 2026-10-16 | `DEPLOY-CLOUD.md` and `docker-compose.cloud.yml`: run the full server against an external Postgres |
| `070b67cffa` | 2026-11-11 | README section explaining the repo |
| `c4dd7aa09d` | 2026-11-29 | CI: lowercase the GHCR image name in `.github/workflows/docker.yml` |

Dry run (scratch branch, discarded): cherry-picking onto the pinned branch applies cleanly for the plugin add/remove, health, cloud
compose and README commits; **two conflict**: `034350699b` (`ui/src/components/CloudAccessGate.tsx`, changed upstream since) and
`c4dd7aa09d` (`.github/workflows/docker.yml`). Upstream `v2026.1202.0` also ships its own `self-serve-mcp-*` files, which are unrelated.

Recommendation: none of the 8 is needed for the Ghost box. Run the **unmodified pinned ref first** (Phase 1). Re-apply only
`034350699b` later on a separate branch if the hosted sign-up flow is still wanted. Skip the cloud/Vercel/CI commits.

Consequence to state plainly: running `nextgent/pinned-v2026.1202.0` is functionally upstream 2026.1202.0 (the current npm `latest`).
What the fork gives is provenance and control (build from a SHA we own, a place to carry patches), not new behavior.

## 4. Migration plan (plan only, needs Matt's OK at each live step)

steve's CLI is 2026.1012.0 and **already supports git installs and rollback** (`install --repo owner/name --ref <sha>` and
`update --rollback` exist in `cli/src/commands/install.ts` and `update.ts` at that tag, same as at 2026.1202.0). No new tooling is
needed. A git install downloads `codeload.github.com/CultureReset/paperclip/tar.gz/<sha>` (public repo, no token), runs
`pnpm install --frozen-lockfile` and `scripts/build-npm.sh`, and packs the payload under `~/.paperclip/cli/installs/git/<sha12>/`.
Git-ref installs execute that revision's build scripts, so only pin SHAs we reviewed.

Pin: `CultureReset/paperclip` @ `1ffe1fecb0d2dab06987d89069fe502842f75d9b` (branch `nextgent/pinned-v2026.1202.0`). Always install by full SHA, not by branch name.
Install-by-SHA marks the install "pinned" so `update` will not drift it.

### Phase 0. Preflight (read-only)
1. Service Node: `readlink /proc/$(systemctl --user show -p MainPID --value paperclipai)/exe` must be Node >= 24.11 (today v24.22.0).
2. `pnpm`/`corepack` and ~3 GB free for the build in `~/.paperclip/cli/installs/git/.tmp-*`; reachability of `codeload.github.com` and `registry.npmjs.org`.
3. Drain: no active heartbeat runs (UI or `paperclipai` run list), because the restart interrupts them. Stop approval traffic first if SMS approvals are pending.
4. Record the baseline: `cat ~/.paperclip/cli/install.json`, `curl -s 127.0.0.1:3100/api/health`.

### Phase 1. Rehearse off to the side (no effect on the live instance)
1. Restore the newest backup into a throwaway home so nothing live is touched:
   `export PAPERCLIP_HOME=/tmp/ph-rehearsal HOME=/tmp/ph-rehearsal-home` (so the shim lands in the temp home, not `~/.local/bin`).
2. `npx --registry https://registry.npmjs.org paperclipai@2026.1012.0 install --repo CultureReset/paperclip --ref 1ffe1fecb0d2dab06987d89069fe502842f75d9b --yes --no-onboard`
   (or the same command with the already-installed shim). Expect a payload under `$PAPERCLIP_HOME/cli/installs/git/1ffe1fecb0d2`.
3. Seed `$PAPERCLIP_HOME/instances/default/` from the live instance: copy `db/` only with the live service stopped, or restore
   `paperclip-*.sql.gz` into a fresh embedded Postgres. Rewrite the absolute paths in `config.json` and change `server.port` (e.g. 3199)
   and `embeddedPostgresPort` (e.g. 54339) so it cannot collide with 3100/54329.
4. Start it in the foreground (`paperclipai run --instance default`) and watch it apply the **194 pending migrations** (304 -> 498).
5. Verify (see Phase 5) against the rehearsal port. Record the migration time and any failure. This is the go/no-go gate.

### Phase 2. Cutover (live; needs explicit OK; a short outage)
1. Take a **fresh logical backup** and a cold copy: `paperclipai db:backup`, then note its filename. After the stop in step 3, also
   `cp -a ~/.paperclip/instances/default ~/.paperclip/instances/default.pre-fork-$(date +%Y%m%d)` (about 0.5 GB, includes the 110 MB DB and the secrets keys).
2. Install the pinned payload with the live shim: `paperclipai install --repo CultureReset/paperclip --ref 1ffe1fecb0d2dab06987d89069fe502842f75d9b --yes --no-onboard`.
   This flips `~/.paperclip/cli/current` to the git payload atomically and records the old npm payload in `install.json.previous`. It does not restart the service.
3. Restart in order: `systemctl --user restart paperclipai.service` (the `boot-order.conf` drop-in waits for LiteLLM `:4000` and the gateway `:18789`; allow up to the 900 s start timeout while migrations run), then `systemctl --user restart paperclip-approval-bridge.service`, then the MCP wrappers on next use.
4. Check the log for the 194 migrations completing, then run Phase 5.

### Phase 3. Unit change
Prefer **no unit-file change**. `ExecStart` calls the stable shim, and the shim follows `current`, so the same unit runs the fork. All
drop-ins stay. The only optional edits: (a) update the `Description=` to say "(fork pin 1ffe1fecb0d2)"; (b) if you ever want a
non-managed source checkout instead, change `ExecStart` to an absolute Node plus `.../cli/dist/index.js run --instance default` (not recommended; the managed install gives atomic flip and rollback).
`systemctl --user daemon-reload` is only needed if a unit file is edited.

### Phase 4. Data/config compatibility and migrations
- Same instance dir, same `PAPERCLIP_HOME`, same embedded Postgres 18 and same port: the fork pin reuses everything in place.
- Migrations are **forward-only** (304 -> 498). Rolling the code back does not reverse them (the CLI says so itself).
  The pre-cutover backup is the only way back for data written after the cutover.
- `config.json`: the schema is stable across this range, but the new release may add keys on first start; keep the `.backup` copy.
- Secrets (`local_encrypted`, `master.key`) are read from the same path; do not regenerate them.
- Better Auth 1.7.2 -> 1.7.16 runs an account migration on first boot (covered by the rehearsal).
- Workspaces: 2026.1012 -> 1202 added a versioned online workspace migration (`workspaces` storage). Existing workspaces under `.../workspaces/` and `companies/` must be checked after boot; the rehearsal should include them.
- `@paperclipai/mcp-server` (global, 2026.1012.0) and `~/.local/bin/paperclip-mcp-slim` talk to `/api`. They are the likeliest thing to break from API drift; test them in the rehearsal and update the global package to the matching version in a separate step.
- The approval bridge uses `PAPERCLIP_API=http://127.0.0.1:3100/api` and a fixed company id; verify its endpoints still answer.

### Adapters (customer product adapters)
These are the adapters Ghost customers get, all present in the pinned tag: `claude_local`, `codex_local`, `gemini_local`, `grok_local`.
- Stored agent `adapterType` values on steve (`claude_local`, `codex_local`, `hermes_local`, `openclaw_gateway`) all exist in 1202; no rename needed.
- Behavior change to test: local adapters default to the ACP engine (`engine` unset or `auto` means ACP) and fail with a setup error instead of silently falling back. If an agent must keep the old CLI path, set `engine: cli` explicitly. Check each existing agent's "Test environment" in the UI after cutover.
- `gemini_local` and `grok_local` are not used by any agent on steve today, so they are verified by the environment test only (CLI present, auth present), not by live runs.
- Adapter CLIs themselves (claude, codex, gemini, grok) are separate binaries outside Paperclip; the fork update does not change them.

### Phase 5. Verification
1. `curl -s 127.0.0.1:3100/api/health`: `status:"ok"`, `version` is 2026.1202-based, and `commit` / `serverInfo.git.fullSha` equals `1ffe1fecb0d2dab06987d89069fe502842f75d9b`.
2. `systemctl --user status paperclipai` active (running) with `Status: Listening on 127.0.0.1:3100`; `paperclipai.service` `MainPID` exe is Node >= 24.11.
3. `SELECT count(*) FROM drizzle.__drizzle_migrations` = 498 (or the migration list in the log ends at `0499_numerous_whizzer`).
4. UI loads; the one existing company, its 9 agents and issues are present; open a recent task and confirm history.
5. Run one trivial task on a `claude_local` agent and one on a `codex_local` agent; run "Test environment" for `gemini_local` and `grok_local`.
6. Approval flow: trigger a test approval and confirm `paperclip-approval-bridge` health on `127.0.0.1:7773` and the SMS YES/NO round trip.
7. `databaseBackup.status:"ok"` and a new hourly backup appears.
8. Compare against the Phase 1 rehearsal results; any difference is a stop-and-investigate.

### Phase 6. Rollback to npm
Two layers, use the lightest that works.
1. **Code only (no schema change needed)** is not available after migrations ran, so treat this as a full rollback:
   - `systemctl --user stop paperclipai.service`
   - `paperclipai update --rollback` (managed installs; flips `current` back to `installs/npm/2026.1012.0`). If the CLI itself is broken, do the same by hand: `ln -sfn installs/npm/2026.1012.0 ~/.paperclip/cli/current` from inside `~/.paperclip/cli/` and restore `install.json` from the Phase 0 copy.
   - Restore the data: move `~/.paperclip/instances/default` aside and restore `default.pre-fork-YYYYMMDD` (cold copy), or restore the SQL backup into the 2026.1012 schema.
   - `systemctl --user start paperclipai.service`, then `paperclip-approval-bridge.service`.
2. The old npm payload stays in `installs/npm/` because the installer keeps two previous payloads. Do not run `paperclipai uninstall` or prune it until the fork has run clean for a week.
Anything written between cutover and rollback is lost unless exported first; keep the cutover window short and announce it.

## 5. Open items and what was not verified
- The build of `1ffe1fecb0d2` on steve was **not** run (no installs allowed). Phase 1 is the first real build and migration test.
- Whether the 194 migrations apply cleanly against steve's real data is unknown until the rehearsal.
- Active runs at cutover time were not checked.
- The two cherry-pick conflicts above are only relevant if the custom commits are carried forward.
- This document does not touch the Docker `2026.1117.0` app-stack Paperclip.
- The pinned branch intentionally contains no custom code. A later `nextgent/*` branch can carry patches on top of it; always install by SHA.
