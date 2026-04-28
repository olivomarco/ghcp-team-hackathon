#!/usr/bin/env bash

set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

mkdir -p "$repo_root/.github"
: > "$repo_root/.github/copilot-instructions.md"

rm -rf "$repo_root/.github/agents" "$repo_root/.github/skills"

workflows_dir="$repo_root/.github/workflows"
if [ -d "$workflows_dir" ]; then
    find "$workflows_dir" -mindepth 1 -maxdepth 1 -exec rm -rf {} +
else
    mkdir -p "$workflows_dir"
fi

if git -C "$repo_root" remote get-url origin >/dev/null 2>&1; then
    git -C "$repo_root" remote remove origin
fi

echo "Repository reset for a clean team-sprint start."