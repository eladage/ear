#!/bin/bash
# What launchd runs: the live build slot of the service's checkout (deploy.sh picks it)
cd "$(dirname "$0")/../.." || exit 1
NEXT_DIST_DIR="$(cat .next-current)"
export NEXT_DIST_DIR
exec node_modules/.bin/next start -p 3004
