#!/usr/bin/env bash
# SessionStart hook: inject a short architecture reminder (once per session).
cat <<'EOF'
{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"This repo uses FSD (client) + clean-architecture (server) via TanStack Start. Before editing anything in src/, load the `tanstack-fsd-architecture` skill. `todos` is the reference vertical — mirror it. Scaffold via `pnpm gen <feature|server-fn|route|table>` (never hand-create boilerplate). Run `pnpm verify` before claiming work complete."}}
EOF
