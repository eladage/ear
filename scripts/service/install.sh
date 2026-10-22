#!/bin/bash
# Keep the app running with launchd, so the hub (~/dev/hub) and the phone can reach it whenever the
# Mac is on: a production build served on port 3004, started at login and restarted if it exits.
# Development runs separately on 3104 (`npm run dev`). Copied from eat (~/dev/eat).
#
#   scripts/service/install.sh              # set up (or repair) the service, and deploy main
#   scripts/service/install.sh --uninstall
#
# Once installed it keeps itself current: git hooks (.githooks) run scripts/service/deploy.sh
# whenever main moves, which builds main in the service's own checkout and switches over only if
# the build works. So there's no need to run this again after changing code.
set -euo pipefail

label="com.ear.app"
port=3004
plist="$HOME/Library/LaunchAgents/$label.plist"
repo="$(cd "$(dirname "$0")/../.." && pwd)"
prod="${EAR_PROD_DIR:-$HOME/dev/.ear-prod}"

if [[ "${1:-}" == "--uninstall" ]]; then
  launchctl bootout "gui/$(id -u)/$label" 2>/dev/null || true
  rm -f "$plist"
  echo "Removed $label."
  exit 0
fi

if lsof -nP -iTCP:$port -sTCP:LISTEN 2>/dev/null | grep -v "^COMMAND" | grep -q . && ! launchctl print "gui/$(id -u)/$label" >/dev/null 2>&1; then
  echo "✗ Something else is on port $port (an old \`npm run dev\`?). Stop it and run this again." >&2
  exit 1
fi

cd "$repo"
mkdir -p data
# Deploy whenever main moves
git config core.hooksPath .githooks
echo "→ deploying main (log: data/deploy.log)"
scripts/service/deploy.sh --wait 2>&1 | tee -a data/deploy.log
[[ -s "$prod/.next-current" ]] || { echo "✗ the deploy didn't produce a build; see data/deploy.log" >&2; exit 1; }

# launchd starts with a bare PATH: carry over where node lives
path="$(dirname "$(command -v node)"):/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

cat > "$plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$label</string>
  <key>ProgramArguments</key>
  <array>
    <string>/bin/bash</string>
    <string>$prod/scripts/service/start.sh</string>
  </array>
  <key>WorkingDirectory</key><string>$prod</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>$path</string>
  </dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>30</integer>
  <key>StandardOutPath</key><string>$repo/data/service.log</string>
  <key>StandardErrorPath</key><string>$repo/data/service.log</string>
</dict>
</plist>
PLIST

launchctl bootout "gui/$(id -u)/$label" 2>/dev/null || true
# bootout returns before the old service is gone; bootstrapping too soon fails with "5: Input/output error"
for _ in $(seq 1 10); do launchctl print "gui/$(id -u)/$label" >/dev/null 2>&1 || break; sleep 1; done
launchctl bootstrap "gui/$(id -u)" "$plist"

for _ in $(seq 1 30); do
  # -s: the first tries fail while the server is still starting
  if curl -fs -o /dev/null "http://127.0.0.1:$port/ear"; then
    echo "✓ $label is serving http://localhost:$port/ear. Logs: data/service.log"
    exit 0
  fi
  sleep 1
done
echo "✗ $label didn't come up on $port; see data/service.log" >&2
exit 1
