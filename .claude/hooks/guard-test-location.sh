#!/usr/bin/env bash
# PreToolUse 훅 — 절대규칙 #3 ("테스트는 tests/ 아래에만") 결정적 강제.
#   Write/Edit 대상이 app/ 또는 lib/ 아래의 *.test.ts(x)면 차단(deny)한다.
#   결정적 + 매번 같은 동작 → Hook (강의 메시지). 추론 없음, file_path만 본다.
set -uo pipefail

# PreToolUse 훅은 stdin으로 { tool_name, tool_input: { file_path, ... }, ... } JSON을 받는다.
input=$(cat)
fp=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')

# app/ 또는 lib/ 아래의 *.test.ts / *.test.tsx 이면 차단.
if printf '%s' "$fp" | grep -Eq '(^|/)(app|lib)/.*\.test\.tsx?$'; then
  jq -n --arg r "테스트는 tests/ 아래에만 작성하세요 — 절대규칙 #3 (.claude/rules/test-location.md)" \
    '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:$r}}'
  exit 0
fi

# 그 외에는 통과 (출력 없음 → 훅이 결정을 내리지 않음).
exit 0
