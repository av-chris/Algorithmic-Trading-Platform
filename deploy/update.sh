#!/bin/sh
# Runs on the Linux box: fetch the newest image and restart the app if it changed.
# The box pulls, so GitHub never needs a way into your home network.
set -eu # stop at the first error

cd "$(dirname "$0")/.." # the repo root, where docker-compose.yml is

docker compose pull --quiet frontend
# Recreates the container only if the image or the compose settings changed.
# --no-build: the server should run what CI tested, never build its own.
docker compose up -d --no-build frontend
