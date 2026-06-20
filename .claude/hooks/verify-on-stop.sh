#!/usr/bin/env bash
# Stop hook: run `pnpm verify` when src/ has uncommitted changes; block stop on failure.
set -uo pipefail
INPUT="$(cat)"

# Avoid infinite loops: if we're already in a stop-hook-triggered continuation, allow stop.
if printf '%s' "$INPUT" | grep -q '"stop_hook_active":[[:space:]]*true'; then
  exit 0
fi

# Skip on non-code turns: only gate when src/ has uncommitted changes.
if [ -z "$(git status --porcelain -- src/ 2>/dev/null)" ]; then
  exit 0
fi

OUTPUT="$(pnpm verify 2>&1)"
if [ $? -eq 0 ]; then
  exit 0
fi

# Block the stop and feed the failure back to the agent.
REASON="$(printf '%s' "$OUTPUT" | tail -n 40 | python3 -c 'import json,sys; print(json.dumps("pnpm verify failed — fix before finishing:\n" + sys.stdin.read()))')"
printf '{"decision":"block","reason":%s}\n' "$REASON"
exit 0
