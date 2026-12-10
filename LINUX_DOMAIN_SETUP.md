# Host School App on Your MX Linux Laptop with a `.com` Domain

Your app is configured as **one single server** (`backend/src/index.js`) on port `5000` — serving both the built React frontend (`frontend/dist`) and `/api/*`.

> **MX Linux note**: MX Linux is Debian-based and boots with **SysVinit** by default (not `systemd`), so the commands below avoid `systemctl` and work natively on MX Linux.

---

## Step 1: Copy `school-app` to Your MX Linux Laptop

Copy the `school-app` folder to `/home/<your-user>/school-app` on your MX Linux laptop (via USB drive or `scp`).  
*(Tip: You do **not** need to copy `node_modules` — `start-linux.sh` installs fresh Linux packages automatically.)*

---

## Step 2: Install Node.js 22+ on MX Linux

Open **Terminal** on your MX Linux laptop and run:

```bash
sudo apt-get update
sudo apt-get install -y curl ca-certificates gnupg
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v   # Confirm v22+ (needed for built-in SQLite)
```

---

## Step 3: Build & Start the Server on MX Linux

```bash
cd ~/school-app
chmod +x start-linux.sh
./start-linux.sh
```

Wait until you see:
`🚀 Server running at http://localhost:5000`

### Keep It Running in the Background on MX Linux (PM2)
Open another Terminal tab on MX Linux:

```bash
sudo npm install -g pm2
cd ~/school-app/backend
NODE_ENV=production pm2 start src/index.js --name school-app
pm2 save
```

*(To auto-start on MX Linux boot without systemd, add `@reboot` to cron — see Step 5 below.)*

---

## Step 4: Connect Your `.com` Domain (`cloudflared` — Free, Works on Any Wi-Fi)

1. Point your `.com` domain (e.g. `yourschool.com`) to **Cloudflare** (Free plan).
2. Download & install `cloudflared` on MX Linux (64-bit):
   ```bash
   curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb -o cloudflared.deb
   sudo dpkg -i cloudflared.deb
   ```
3. Authenticate & create your tunnel:
   ```bash
   cloudflared tunnel login
   cloudflared tunnel create school-app
   cloudflared tunnel route dns school-app yourdomain.com
   cloudflared tunnel route dns school-app www.yourdomain.com
   ```
4. Create `~/.cloudflared/config.yml` (replace `<TUNNEL-UUID>` and `<USER>`):
   ```yaml
   tunnel: <TUNNEL-UUID>
   credentials-file: /home/<USER>/.cloudflared/<TUNNEL-UUID>.json

   ingress:
     - hostname: yourdomain.com
       service: http://localhost:5000
     - hostname: www.yourdomain.com
       service: http://localhost:5000
     - service: http_status:404
   ```
5. Run the tunnel under `pm2` too (works cleanly on MX Linux without `systemctl`):
   ```bash
   pm2 start cloudflared --name school-tunnel -- tunnel --config ~/.cloudflared/config.yml run
   pm2 save
   ```

---

## Step 5: Auto-Start on MX Linux Reboot (SysVinit-safe)

Run `crontab -e` on MX Linux and add this single line at the bottom:

```cron
@reboot sleep 10 && /usr/bin/pm2 resurrect
```

Now whenever your MX Linux laptop turns on, both **School App** and your **`.com` Cloudflare Tunnel** start automatically, and anyone anywhere can open `https://yourdomain.com`!

---

## Instant Free Test URL (Before Connecting a `.com` Domain)
If you want to test opening your MX Linux laptop from another computer right away:
```bash
cloudflared tunnel --url http://localhost:5000
```
