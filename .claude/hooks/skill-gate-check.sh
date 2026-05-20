#!/bin/bash
# PreToolUse hook for Edit/Write
# Reminds Claude to verify the brainstorming skill was invoked before any code change.

input=$(cat)
tool=$(echo "$input" | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    print(d.get('tool_name', ''))
except:
    print('')
" 2>/dev/null)

file_path=$(echo "$input" | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    inp = d.get('tool_input', {})
    print(inp.get('file_path', inp.get('path', '')))
except:
    print('')
" 2>/dev/null)

# Skip doc-only files (md, txt) and memory files
if echo "$file_path" | grep -qE '\.(md|txt)$'; then
    exit 0
fi

cat <<'EOF'

⚠ SKILL GATE — Before writing code, confirm all of the following:
  1. `brainstorming` skill was invoked for this task
  2. `writing-plans` skill produced an implementation plan
  3. `test-driven-development` skill was invoked before implementation

If any of the above was skipped, STOP and invoke the missing skill now.
Tooling, config, and infra changes are NOT exempt from this gate.
EOF
