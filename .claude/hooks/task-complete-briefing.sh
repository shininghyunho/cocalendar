#!/bin/bash
# PostToolUse hook for TaskUpdate
# Injects a briefing reminder when a task is marked as completed

input=$(cat)
status=$(echo "$input" | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    print(d.get('tool_input', {}).get('status', ''))
except:
    print('')
" 2>/dev/null)

if [ "$status" = "completed" ]; then
    cat <<'EOF'

⏸ STEP COMPLETED — Brief the user before proceeding to the next step.

Required format:
## [Step N] 완료

**한 일**: [1~2줄 요약]
**핵심 발견**: [bullet, 없으면 생략]
**다음 단계**: [다음 Step 설명 + 예상 산출물]

계속 진행할까요? 수정할 사항이 있으면 말씀해주세요.
EOF
fi
