#!/bin/sh
# A branch's preview API taken down: its container, and its data in the bucket, from the server, the bucket's keys over
# ssh's input. `scripts/delete-preview.sh`, after `. scripts/addresses.sh <branch>`. It never touches what's live.
set -eu
: "${SERVER:?set SERVER, the server to ssh to}" "${S3_BUCKET:?set S3_BUCKET}" "${S3_ENDPOINT:?set S3_ENDPOINT}"
if [ -z "${STUDIO_FOLDER:-}" ]; then
  echo "That's what's live: only a branch's preview is deleted." >&2
  exit 1
fi

printf 'AWS_ACCESS_KEY_ID=%s\nAWS_SECRET_ACCESS_KEY=%s\nAWS_DEFAULT_REGION=%s\n' \
  "$S3_ACCESS_KEY_ID" "$S3_SECRET_ACCESS_KEY" "${S3_REGION:-auto}" | ssh "$SERVER" "
  set -eu
  umask 077
  cat > /tmp/prune-$STUDIO_FOLDER.env
  docker rm -f '$API_CONTAINER' 2>/dev/null || true
  docker run --rm --env-file /tmp/prune-$STUDIO_FOLDER.env amazon/aws-cli \
    s3 rm 's3://$S3_BUCKET/studios/$STUDIO_FOLDER/' --recursive --endpoint-url '$S3_ENDPOINT'
  rm /tmp/prune-$STUDIO_FOLDER.env
"
echo "Deleted $STUDIO_FOLDER's API and its data"
