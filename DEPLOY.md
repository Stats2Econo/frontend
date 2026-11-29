# Deploying Stats2Econo on an Ubuntu VM

The app is a single Next.js (Node.js) server with PostgreSQL and a local uploads folder.
nginx sits in front and handles HTTPS.

```
browser ──HTTPS──▶ nginx :443 ──▶ Next.js 127.0.0.1:3000 ──▶ PostgreSQL (localhost)
                                         └──▶ /var/lib/stats2econo/storage (course files)
```

**Before you start:** you need a domain name whose DNS `A` record points at the VM's public IP.
Login cookies are `Secure` in production, so **sign-in only works over HTTPS**.

Files in [`deploy/`](deploy/):

| File | Purpose |
|---|---|
| `stats2econo.service` | systemd unit that runs the app and restarts it if it crashes |
| `nginx.conf` | nginx reverse proxy (50 MB uploads, correct headers for Server Actions) |
| `backup.sh` | nightly database + uploads backup, keeps 14 days |

Replace `yourdomain.com` everywhere below with your domain.

---

## 1. Install the software

```bash
sudo apt update && sudo apt upgrade -y

# Node.js 22 LTS (Next.js 16 needs Node >= 20.9)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs postgresql nginx git certbot python3-certbot-nginx

node -v   # should print v22.x
```

## 2. Create the database

```bash
sudo -u postgres psql -c "CREATE USER stats2econo WITH PASSWORD 'pick-a-strong-password';"
sudo -u postgres psql -c "CREATE DATABASE stats2econo OWNER stats2econo;"
```

PostgreSQL listens only on localhost by default. Leave it that way: never open port 5432.

## 3. Create the app user and folders

```bash
sudo useradd --system --create-home --shell /bin/bash stats2econo
sudo mkdir -p /var/www/stats2econo /var/lib/stats2econo/storage
sudo chown stats2econo: /var/www/stats2econo /var/lib/stats2econo/storage
```

## 4. Get the code, configure, build

```bash
sudo -iu stats2econo
git clone https://github.com/Stats2Econo/frontend.git /var/www/stats2econo
cd /var/www/stats2econo
cp .env.example .env.local
nano .env.local
```

Fill in `.env.local`:

```ini
DATABASE_URL=postgres://stats2econo:pick-a-strong-password@localhost:5432/stats2econo
APP_URL=https://yourdomain.com
GOOGLE_CLIENT_ID=xxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxxxxxx
STORAGE_DIR=/var/lib/stats2econo/storage
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_xxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxx
RAZORPAY_WEBHOOK_SECRET=a-long-random-string
```

Then:

```bash
chmod 600 .env.local
npm ci
npm run db:migrate
npm run db:seed        # optional: starter courses
npm run build
exit                   # back to your own user
```

> `NEXT_PUBLIC_*` values are baked in at build time. If you change one, run `npm run build` again.

## 5. Run the app as a service

```bash
sudo cp /var/www/stats2econo/deploy/stats2econo.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now stats2econo

systemctl status stats2econo          # should be "active (running)"
curl -I http://127.0.0.1:3000         # should return 200
journalctl -u stats2econo -f          # live logs (Ctrl+C to quit)
```

## 6. nginx and HTTPS

```bash
sudo cp /var/www/stats2econo/deploy/nginx.conf /etc/nginx/sites-available/stats2econo
sudo sed -i 's/yourdomain.com/YOUR-REAL-DOMAIN/g' /etc/nginx/sites-available/stats2econo
sudo ln -s /etc/nginx/sites-available/stats2econo /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

# Free HTTPS certificate from Let's Encrypt (auto-renews)
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Firewall: allow only SSH, HTTP and HTTPS.

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

Also allow ports **80** and **443** in your cloud provider's firewall / security group.

## 7. Connect Google and Razorpay

- **Google Cloud Console → APIs & Services → Credentials → your OAuth client (Web application)**
  - Authorized JavaScript origin: `https://yourdomain.com`
  - Authorized redirect URI: `https://yourdomain.com/auth/callback`
  - If the OAuth consent screen is in "Testing", only listed test users can sign in. Publish it for everyone.
- **Razorpay → Account & Settings → Webhooks → Add**
  - URL: `https://yourdomain.com/api/webhooks/razorpay`
  - Secret: the same value as `RAZORPAY_WEBHOOK_SECRET`
  - Events: `payment.captured`, `order.paid`, `payment.failed`

## 8. Make yourself an admin

Sign in on the website once with Google, then:

```bash
sudo -u postgres psql stats2econo -c "update profiles set role = 'admin' where email = 'you@example.com';"
```

Reload the site. **Admin** appears in your account menu.

## 9. Backups

```bash
sudo cp /var/www/stats2econo/deploy/backup.sh /usr/local/bin/stats2econo-backup
sudo chmod +x /usr/local/bin/stats2econo-backup
echo "30 2 * * * root /usr/local/bin/stats2econo-backup" | sudo tee /etc/cron.d/stats2econo-backup

sudo stats2econo-backup        # run once now to check it works
ls -lh /var/backups/stats2econo
```

This keeps 14 days of backups **on the same VM**. Also copy them somewhere else (cloud disk
snapshots, object storage, `rsync` to another machine) so losing the VM doesn't lose your data.

**Restore:**

```bash
gunzip -c db-YYYY-MM-DD.sql.gz | sudo -u postgres psql stats2econo
sudo tar xzf files-YYYY-MM-DD.tgz -C /var/lib/stats2econo
sudo chown -R stats2econo: /var/lib/stats2econo/storage
```

---

## Updating the site

```bash
sudo -iu stats2econo
cd /var/www/stats2econo
git pull
npm ci
npm run db:migrate
npm run build
exit
sudo systemctl restart stats2econo
```

## Troubleshooting

| Symptom | Check |
|---|---|
| `502 Bad Gateway` | The app isn't running: `systemctl status stats2econo`, `journalctl -u stats2econo -n 100` |
| Google says `redirect_uri_mismatch` | `APP_URL` in `.env.local` and the redirect URI in Google Console must match exactly (https, no trailing slash) |
| Sign-in loops back to the login page | The site is being served over `http://`. Make sure certbot ran and you're using `https://` |
| File upload fails with `413` | `client_max_body_size 50M;` is missing from the nginx site |
| Forms fail with "Invalid Server Actions request" | nginx must send `proxy_set_header Host $host;` |
| `DATABASE_URL is not set` | `.env.local` is missing from `/var/www/stats2econo` or unreadable by the `stats2econo` user |
| Payments succeed but course doesn't unlock | Check the Razorpay webhook URL/secret, and `journalctl -u stats2econo` for `razorpay webhook failed` |
