/**
 * PM2 ecosystem — production deployment config.
 *
 * Server: omniroute (172.93.218.221), Ubuntu 24.04
 * Path:   /opt/tuvi-app/
 * Domain: https://iztro.solo.engineer (Caddy reverse_proxy → localhost:3000)
 * Bind:   127.0.0.1:3000 (loopback only — Caddy fronts)
 * Persist: systemd unit pm2-ubuntu.service (enabled) → pm2 resurrect on reboot
 *
 * Usage:
 *   pm2 start ecosystem.config.js
 *   pm2 save --force
 *   pm2 reload tuvi-app   # zero-downtime reload after rebuild
 */
module.exports = {
  apps: [
    {
      name: "tuvi-app",
      script: "./node_modules/.bin/next",
      args: "start -H 127.0.0.1 -p 3000",
      cwd: "/opt/tuvi-app",
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      max_restarts: 10,
      min_uptime: "30s",
      kill_timeout: 5000,
      env: {
        NODE_ENV: "production",
      },
      error_file: "/home/ubuntu/.pm2/logs/tuvi-app-error.log",
      out_file: "/home/ubuntu/.pm2/logs/tuvi-app-out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss",
      merge_logs: true,
    },
  ],
};
