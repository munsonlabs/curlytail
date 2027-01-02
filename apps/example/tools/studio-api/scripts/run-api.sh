#!/bin/sh
# The branch's API on the server: its image pulled and run as a container on the `studio` network, where Caddy finds it
# by name. `scripts/run-api.sh <image>`, after `. scripts/addresses.sh <branch>`. Secrets go over ssh's input, never as
# an argument a process list would show.
set -eu
IMAGE="$1"
: "${SERVER:?set SERVER, the server to ssh to}" "${API_CONTAINER:?run . scripts/addresses.sh <branch> first}"

# The API's settings, one a line, for `docker run --env-file`.
{
  for name in OIDC_ISSUER OIDC_AUDIENCE OIDC_ALLOW_EMAILS OIDC_ALLOW_DOMAINS OIDC_ROLE_CLAIM OIDC_ADMINS STUDIO_ORIGINS \
    STUDIO_FOLDER S3_ENDPOINT S3_BUCKET S3_REGION S3_ACCESS_KEY_ID S3_SECRET_ACCESS_KEY ANTHROPIC_API_KEY AI_DAILY_LIMIT; do
    eval "value=\${$name:-}"
    [ -n "$value" ] && printf '%s=%s\n' "$name" "$value"
  done
} | ssh "$SERVER" "
  set -eu
  umask 077
  cat > /tmp/$API_CONTAINER.env
  docker pull '$IMAGE'
  docker network create studio 2>/dev/null || true
  docker rm -f '$API_CONTAINER' 2>/dev/null || true
  docker run -d --name '$API_CONTAINER' --network studio --restart unless-stopped --env-file /tmp/$API_CONTAINER.env '$IMAGE'
  rm /tmp/$API_CONTAINER.env
"
echo "$API_CONTAINER runs $IMAGE, answering at $STUDIO_API"
