#!/bin/bash
# Put main live on the service, without anyone running anything: the git hooks in .githooks run
# this whenever main moves (a commit or merge on main), and install.sh runs it on first install.
#
# The service runs from its own checkout of main ($EAR_PROD_DIR, default ~/dev/.ear-prod), so
# work in progress here never reaches it. Each deploy builds main's latest commit there into
# whichever build slot (.next-a / .next-b) isn't live, then switches the service to it. A failed
# build or a server that doesn't come up leaves the last good build serving, with a macOS
# notification saying so. Output goes to data/deploy.log. Copied from eat (~/dev/eat).
#
#   scripts/service/deploy.sh               # deploy now, in the foreground
#   scripts/service/deploy.sh --wait        # …after any deploy already running (install.sh)
set -uo pipefail
# The post-commit hook runs this with git's GIT_INDEX_FILE (a relative .git/index) still set, which
# breaks every git command in the service's checkout, where .git is a file
unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE

label="com.ear.app"
port=3004
repo="$(cd "$(dirname "$0")/../.." && pwd)"
prod="${EAR_PROD_DIR:-$HOME/dev/.ear-prod}"
lock="$repo/data/.deploy.lock"
pending="$repo/data/.deploy.pending"
mkdir -p "$repo/data"

say() { echo "[$(date '+%F %T')] $*"; }
notify() { osascript -e "display notification \"$1\" with title \"ear\"" >/dev/null 2>&1 || true; }
fail() {
  say "✗ $1"
  notify "Deploy failed: $1. Still serving the last build; see data/deploy.log"
  exit 1
}

# One at a time. A deploy asked for while one runs makes that one go round again when it's done;
# with --wait, it waits its turn instead
if [[ "${1:-}" == "--wait" ]]; then
  for _ in $(seq 1 600); do [[ -d "$lock" ]] || break; sleep 1; done
fi
if ! mkdir "$lock" 2>/dev/null; then
  # A lock older than an hour is from a deploy that died
  if [[ -n "$(find "$lock" -maxdepth 0 -mmin +60 2>/dev/null)" ]]; then rmdir "$lock" && mkdir "$lock" || exit 0; else touch "$pending" && exit 0; fi
fi
trap 'rmdir "$lock" 2>/dev/null' EXIT

healthy() {
  for _ in $(seq 1 30); do
    curl -fs -o /dev/null "http://127.0.0.1:$port/ear" && return 0
    sleep 1
  done
  return 1
}

while :; do
  rm -f "$pending"

  if [[ ! -d "$prod" ]]; then
    say "→ creating the service's checkout at $prod"
    git -C "$repo" worktree add --quiet --detach "$prod" main || fail "couldn't create $prod"
  fi
  # main itself is checked out here, so the service's checkout follows it detached
  git -C "$prod" checkout --quiet --detach --force main || fail "couldn't check out main"
  git -C "$prod" clean -fdxq -e node_modules -e '/.next-*' || true
  sha="$(git -C "$prod" log -1 --format='%h %s')"
  say "→ deploying $sha"
  cd "$prod" || fail "no $prod"

  # Its own dependencies (Turbopack won't follow a symlink out of the project), reinstalled only
  # when the lockfile changes
  deps="$(shasum package-lock.json | cut -d' ' -f1)"
  if [[ "$(cat node_modules/.ear-lock-hash 2>/dev/null)" != "$deps" ]]; then
    say "→ installing dependencies"
    npm ci --no-audit --no-fund --loglevel=error || fail "npm ci failed"
    echo "$deps" > node_modules/.ear-lock-hash
  fi

  live="$(cat .next-current 2>/dev/null || echo none)"
  next=".next-a"
  [[ "$live" == ".next-a" ]] && next=".next-b"
  rm -rf "$next"
  say "→ building into $next"
  NEXT_DIST_DIR="$next" npx --no-install next build >/dev/null 2>"$repo/data/deploy-build.err" ||
    { cat "$repo/data/deploy-build.err"; fail "the build of ${sha%% *} failed"; }

  echo "$next" > .next-current
  if launchctl print "gui/$(id -u)/$label" >/dev/null 2>&1; then
    launchctl kickstart -k "gui/$(id -u)/$label"
    if ! healthy; then
      # Back to the build that worked
      echo "$live" > .next-current
      [[ "$live" != "none" ]] && launchctl kickstart -k "gui/$(id -u)/$label"
      fail "${sha%% *} built but didn't come up on $port"
    fi
    say "✓ live: $sha"
  else
    say "✓ built $sha (the service isn't installed: scripts/service/install.sh)"
  fi

  [[ -e "$pending" ]] || break
  say "→ main moved during the deploy; going again"
done
