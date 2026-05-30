#!/usr/bin/env bash
# Stop 훅 — 작업이 끝날 때마다 결정적으로 같은 검증을 실행한다.
#   prettier --write → typecheck → lint → test  (추론 0, 입력 무관, 매번 동일)
# prettier만 자동 포맷(--write)으로 파일을 정리하고, 나머지 셋은 통과/실패 게이트.
# 강의 메시지: "결정적 + 매번 정확히 같은 동작 → Hook"
set -uo pipefail

# 훅은 stdin으로 JSON을 받는다. (Stop 훅은 페이로드를 거의 안 쓰므로 읽고 버린다)
cat >/dev/null

# CLAUDE_PROJECT_DIR은 훅 실행 시 주입된다. 없으면 현재 디렉터리.
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

# 1) prettier는 먼저 자동 포맷(--write). 포맷은 게이트가 아니라 정리 단계다.
# 2) 이어서 typecheck → lint → test를 &&-체인으로. 앞이 실패하면 거기서 멈추고
#    그 종료코드가 status에 담긴다. (lint는 검사만 — 자동수정 안 함)
out=$(npx prettier --write "**/*.{ts,tsx,md,json}" 2>&1 \
  && npm run typecheck 2>&1 \
  && npm run lint </dev/null 2>&1 \
  && npm test 2>&1)
status=$?

if [ "$status" -eq 0 ]; then
  # 성공: 통과 사실만 사용자에게 한 줄로 알린다.
  echo '{"systemMessage": "✅ verify 통과 — prettier · typecheck · lint · test"}'
else
  # 실패: 마지막 40줄만 추려 사용자에게 보여준다. (블록하지 않음 — 보고 전용)
  tail=$(printf '%s\n' "$out" | tail -40)
  jq -n --arg t "$tail" \
    '{systemMessage: ("❌ verify 실패 — typecheck/lint/test 중 하나가 깨졌습니다:\n" + $t)}'
fi
exit 0
