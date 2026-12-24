#!/usr/bin/env bash
# Starts the site in GitHub Codespaces and prints its address.
set -euo pipefail
cd "$(dirname "$0")/.."

# Created once and then kept: the database remembers the password it was first started with.
if [ ! -f .env ]; then
  (
    umask 077
    printf 'JWT_SECRET=%s\nPOSTGRES_PASSWORD=%s\nCOOKIE_SECURE=true\n' \
      "$(openssl rand -hex 32)" "$(openssl rand -hex 16)" > .env
  )
fi

echo 'Waiting for Docker...'
for _ in $(seq 60); do
  docker info > /dev/null 2>&1 && break
  sleep 1
done

docker compose up --detach --build --wait

if [ -n "${CODESPACE_NAME:-}" ]; then
  domain="${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}"
  url="https://${CODESPACE_NAME}-8000.${domain}"
else
  url='http://localhost:8000'
fi
printf '\n  AeroBalance is running: %s\n\n' "$url"
