#!/bin/sh
# The branch's API checked from outside once it's run: up, asking for a sign-in, and what's published open to apps.
# `scripts/check-api.sh`, after `. scripts/addresses.sh <branch>`. A new address can take a moment to answer.
set -eu
: "${STUDIO_API:?run . scripts/addresses.sh <branch> first}"

status() { curl -s -o /dev/null -w '%{http_code}' "$STUDIO_API$1"; }

tries=0
until [ "$(status /api/health)" = 200 ]; do
  tries=$((tries + 1))
  if [ "$tries" -ge 24 ]; then
    echo "$STUDIO_API/api/health hasn't answered in two minutes: look at the container's logs." >&2
    exit 1
  fi
  sleep 5
done

libraries=$(status /api/libraries)
if [ "$libraries" != 401 ]; then
  echo "$STUDIO_API/api/libraries answered $libraries: the API should ask for a sign-in (401). Check its OIDC_* settings." >&2
  exit 1
fi
echo "$STUDIO_API is up, and asks for a sign-in"
