#!/usr/bin/env bash
# Run once on the Ubuntu host as: sudo bash deploy/bootstrap-server.sh
set -euo pipefail

APP_DIR=/var/www/mentorbees

if [[ "$(id -u)" -ne 0 ]]; then
  echo "Run with sudo: sudo bash deploy/bootstrap-server.sh" >&2
  exit 1
fi

usermod -aG docker deploy || true

install -m 644 "$APP_DIR/deploy/mentorbees.service" /etc/systemd/system/mentorbees.service
install -m 644 "$APP_DIR/deploy/nginx-mentorbees.com.conf" /etc/nginx/sites-available/mentorbees.com
ln -sfn /etc/nginx/sites-available/mentorbees.com /etc/nginx/sites-enabled/mentorbees.com

nginx -t
systemctl daemon-reload
systemctl enable mentorbees
systemctl reload nginx

echo "Bootstrap OK."
echo "Next (as deploy): start postgres, build app, start service, then certbot."
