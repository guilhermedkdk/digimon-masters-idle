#!/usr/bin/env bash
# Dumps the database to Cloudflare R2 and drops dumps older than 7 days, the window the privacy
# page promises for deleted accounts. Cron runs it daily (docs/DEPLOY.md).
set -euo pipefail
cd "$(dirname "$0")"
set -a
# shellcheck source=/dev/null
. ./.env
set +a

export RCLONE_CONFIG_R2_TYPE=s3
export RCLONE_CONFIG_R2_PROVIDER=Cloudflare
export RCLONE_CONFIG_R2_ACCESS_KEY_ID="$R2_ACCESS_KEY_ID"
export RCLONE_CONFIG_R2_SECRET_ACCESS_KEY="$R2_SECRET_ACCESS_KEY"
export RCLONE_CONFIG_R2_ENDPOINT="https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com"
# A token limited to one bucket cannot list buckets.
export RCLONE_CONFIG_R2_NO_CHECK_BUCKET=true

# Names only: the values come from this shell, not from the command line other users can read.
rclone() {
  docker run --rm -i \
    -e RCLONE_CONFIG_R2_TYPE -e RCLONE_CONFIG_R2_PROVIDER \
    -e RCLONE_CONFIG_R2_ACCESS_KEY_ID -e RCLONE_CONFIG_R2_SECRET_ACCESS_KEY \
    -e RCLONE_CONFIG_R2_ENDPOINT -e RCLONE_CONFIG_R2_NO_CHECK_BUCKET \
    rclone/rclone "$@"
}

name="dmi-$(date -u +%Y-%m-%dT%H%M%SZ).dump"
docker compose -f compose.yml exec -T postgres \
  pg_dump -U "${POSTGRES_USER:-dmi}" -d "${POSTGRES_DB:-dmi}" --format=custom \
  | rclone rcat "r2:${R2_BUCKET}/${name}"
rclone delete --min-age 7d "r2:${R2_BUCKET}"
echo "$(date -u +%FT%TZ) saved ${name}"
