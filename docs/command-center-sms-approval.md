# Paperclip as the one command center, with SMS YES/NO approval

Status: design only. No code changes, nothing live touched.

## Short answer
Paperclip can be the one place every agent is started, watched and billed.
It cannot, by itself, stop one shell command inside a CLI and ask for a text.
Its approvals are task-level (hire an agent, budget override, board request, tool-gateway actions).
Its local adapters start each CLI with the CLI's own "skip permissions" flags on, so the CLI never asks anyone.
So command-level texts still need the same small gate hook in each CLI.
What Paperclip adds: it installs that hook for every agent it launches, in one place, so it cannot be forgotten.

## What the code does today (fork at c4dd7aa09; upstream newest is v2026.1202.0)
- Adapters exist: claude-local, codex-local, cursor-local, gemini-local, grok-local, opencode-local, pi-local, kimi-local, hermes, hermes-gateway, openclaw-gateway. No GitHub Copilot CLI adapter.
- claude-local adds `--dangerously-skip-permissions` when set (permissions.ts).
- codex-local adds `--dangerously-bypass-approvals-and-sandbox` by default (codex-args.ts).
- cursor-local adds `--yolo` automatically (execute.ts).
- Approval types are only: hire_agent, approve_ceo_strategy, budget_override_required, request_board_approval.
- Tool gateway (tool-gateway.ts, tool-action-review.ts) holds actions of Paperclip-connected tools (Slack, GitHub, Gmail...) for review. It does not see a CLI's own shell, file or edit calls.

## Design
1. Launch: every CLI is started by a Paperclip agent (adapter), never by hand.
2. Hook: the adapter points the CLI at the existing gate script
   (`approval-gateway/hooks/agent_gate.py <agent-id>`):
   - Claude Code: per-run `--settings` file with PreToolUse/PostToolUse; stop passing skip-permissions.
   - Codex: hooks file in the agent's CODEX_HOME (needs one-time trust); stop passing bypass.
   - Hermes / OpenClaw: their existing hook/plugin settings, written per agent.
   - Cursor agent, OpenCode: only if they offer a pre-tool hook (to verify); otherwise run with their built-in read-only/ask mode, or leave uncovered.
   - Copilot CLI: no adapter. Needs a new small adapter plus a hook check.
3. SMS: the hook calls `POST 127.0.0.1:7795/v1/approvals` and waits for YES. No new text system. Paperclip's existing `paperclip-approval-bridge` keeps routing task-level approvals to the same gateway.
4. Result text: PostToolUse calls `/v1/approvals/{id}/result` as now.

## Migration steps
1. Update the fork to upstream v2026.1202.0 (CultureReset/paperclip is behind it).
2. Test the fork on a spare port with a scratch data dir (not 3100, not ~/.paperclip).
3. Add a "gate hook" option to claude-local and codex-local that writes the hook config per run, and turns the bypass flags off when on.
4. Prove it on one throwaway agent: command -> text -> YES -> runs -> result text.
5. Repeat for Hermes, OpenClaw; verify Cursor/OpenCode hook support; add Copilot adapter if wanted.
6. Back up ~/.paperclip, switch the live install to the fork build, move agents over one at a time.
7. Remove the hand-installed hooks only after each CLI is covered through Paperclip.

## Still uncovered
- Any CLI started directly in a terminal (Paperclip never sees it). Backstops: keep the hooks in the CLIs' own global config too; the narrow `node-sudo` rule for root; a wrapper/alias; or OS-level limits.
- CLIs with no hook support (possibly cursor-agent, opencode, copilot): unverified.
- Anything run through the Grok Bot app.
- Fail-open risk: if the hook is missing, a bypass-flag CLI runs everything. Must fail closed.

## Risks
- Paperclip version jump (installed 2026.1012.0 vs 2026.1202.0, ~1,200 commits) incl. breaking changes: MCP endpoint always on, new task rules.
- Codex hook trust prompt; hooks have short timeouts (the gate must not wait for a human; current gate returns "pending", agent retries after YES).
