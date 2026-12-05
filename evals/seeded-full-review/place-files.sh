#!/usr/bin/env bash
# Builds a git repo: main holds files/base, branch feature/export adds files/feature.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
git init -q -b main .
cp -R "$here/files/base/." .
git add -A && git -c user.name=eval -c user.email=eval@example.invalid commit -q -m "base: orders service"
git switch -q -c feature/export
cp -R "$here/files/feature/." .
git add -A && git -c user.name=eval -c user.email=eval@example.invalid commit -q -m "Add CSV order export for enterprise customers"
