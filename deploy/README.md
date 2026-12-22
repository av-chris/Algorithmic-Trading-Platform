# Deploying the frontend to the Linux box

How it works:

1. You merge to `main`.
2. GitHub Actions (`.github/workflows/frontend.yml`) checks the code, builds the Docker
   image and publishes it to `ghcr.io`.
3. The box runs `deploy/update.sh` every few minutes, which pulls the new image and
   restarts the app.

## One-time setup

1. **After the first merge**, make the image public so the box can pull it without a login:
   GitHub profile → Packages → `algorithmic-trading-platform-frontend` → Package settings
   → Change visibility → Public. GitHub does not let you make it private again.

2. On the box, in your clone of the repo:

   ```sh
   git checkout main && git pull
   ./deploy/update.sh
   ```

   Your user must be able to run `docker` without `sudo`.

3. Schedule it: run `crontab -e` and add (with your own path):

   ```cron
   */5 * * * * /home/YOU/algorithmic-trading-platform/deploy/update.sh >> /home/YOU/deploy.log 2>&1
   ```

The box only pulls images. If `docker-compose.yml` or `update.sh` changes, run `git pull`.

The image is built for x86-64. If `uname -m` on the box says `aarch64` (a Raspberry Pi,
for example), the workflow needs to build for ARM instead.

## Roll back

Every published image is also tagged with its commit id. Comment out the cron line
(or it will move you back to `latest`), then:

```sh
FRONTEND_TAG=<full commit id> ./deploy/update.sh
```
