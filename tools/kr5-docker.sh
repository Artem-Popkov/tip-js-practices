#!/bin/sh
set -eu
PATH="/Applications/Docker.app/Contents/Resources/bin:$PATH"
export PATH
TIP_KR5_ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$TIP_KR5_ROOT/practice-14"
exec docker compose "$@"
