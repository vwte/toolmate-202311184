#!/bin/sh
# Checks that one commit subject follows Conventional Commits, e.g. "feat(f4): block overlapping bookings (#12)".
PATTERN='^(feat|fix|test|docs|chore|ci|refactor|build|perf|style|revert)(\([a-z0-9-]+\))?!?: .+'
case "$1" in
  Merge\ *|Revert\ *) exit 0 ;;
esac
if echo "$1" | grep -Eq "$PATTERN"; then
  exit 0
fi
echo "Commit message does not follow Conventional Commits: \"$1\""
echo "Use: type(scope): summary   types: feat fix test docs chore ci refactor build perf style revert"
exit 1
