#!/usr/bin/env bash
# Stage, commit and push changes to origin in one repeatable step.
#
#   npm run push -- "Commit message"     stage, commit and push (asks for confirmation)
#   npm run push -- -m "Msg" -y          commit and push without confirmation
#   npm run push -- --dry-run            show pending changes and unpushed commits only
#   ./scripts/push.sh                    interactive prompt for message and confirmation
set -euo pipefail
cd "$(dirname "$0")/.."

die() { echo "push: $*" >&2; exit 1; }
usage() { sed -n '2,8s/^# \{0,1\}//p' "$0"; }

message="" yes=0 dry=0
while (($#)); do
  case "$1" in
    -m | --message) message="${2:-}"; [[ -n "$message" ]] || die "-m needs a commit message"; shift 2 ;;
    -y | --yes) yes=1; shift ;;
    --dry-run) dry=1; shift ;;
    -h | --help) usage; exit 0 ;;
    -*) die "unknown argument: $1 (npm run push -- --help)" ;;
    *) [[ -z "$message" ]] && message="$1" || message="$message $1"; shift ;;
  esac
done

git rev-parse --git-dir >/dev/null 2>&1 || die "not a git repository"
git remote get-url origin >/dev/null 2>&1 || die "no 'origin' remote"

branch="$(git branch --show-current)"
[[ -n "$branch" ]] || die "detached HEAD; checkout a branch first"

dirty="$(git status --porcelain)"
ahead="$(git rev-list --count "@{u}..HEAD" 2>/dev/null || echo 0)"

if [[ -z "$dirty" && "$ahead" -eq 0 ]]; then
  echo "✓ $branch is clean and up to date with origin"
  exit 0
fi

echo "Branch: $branch → origin"
if [[ -n "$dirty" ]]; then
  echo "Changes to commit:"
  git status --short | sed 's/^/  /'
fi
if [[ "$ahead" -gt 0 ]]; then
  echo "Unpushed commits ($ahead):"
  git log --oneline "@{u}..HEAD" | sed 's/^/  /'
fi

((dry)) && { echo "dry run: nothing changed"; exit 0; }

if [[ -n "$dirty" && -z "$message" ]]; then
  [[ -t 0 ]] || die "open changes: pass a commit message (e.g. npm run push -- -m \"message\" -y)"
  read -r -p "Commit message (empty = cancel): " message
  [[ -n "$message" ]] || die "cancelled"
fi

if ((!yes)); then
  [[ -t 0 ]] || die "not a terminal: pass -y to run without confirmation"
  read -r -p "Commit & push to origin/$branch? [y/N] " answer
  [[ "$answer" =~ ^[yYjJ] ]] || die "cancelled"
fi

if [[ -n "$dirty" ]]; then
  echo "→ commit"
  git add -A
  git commit -m "$message"
fi

echo "→ push"
git push -u origin "$branch"
echo "✓ pushed to origin/$branch"
