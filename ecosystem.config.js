const repo = "git@github.com:0xtrou/iztro.git";
const productionPath = "/opt/tuvi-app";
const stagingPath = "/opt/tuvi-app-pm2-staging";

const commonApp = {
  script: "./node_modules/.bin/next",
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
  log_date_format: "YYYY-MM-DD HH:mm:ss",
  merge_logs: true,
};

module.exports = {
  apps: [
    {
      ...commonApp,
      name: "tuvi-app",
      args: "start -H 127.0.0.1 -p 3000",
      cwd: `${productionPath}/current`,
      error_file: "/home/ubuntu/.pm2/logs/tuvi-app-error.log",
      out_file: "/home/ubuntu/.pm2/logs/tuvi-app-out.log",
    },
    {
      ...commonApp,
      name: "tuvi-app-staging",
      args: "start -H 127.0.0.1 -p 3001",
      cwd: `${stagingPath}/current`,
      error_file: "/home/ubuntu/.pm2/logs/tuvi-app-staging-error.log",
      out_file: "/home/ubuntu/.pm2/logs/tuvi-app-staging-out.log",
    },
  ],
  deploy: {
    staging: {
      user: "ubuntu",
      host: "omniroute",
      ref: "origin/main",
      repo,
      path: stagingPath,
      "post-deploy":
        "ln -sfn ../shared/.env.local .env.local && npm ci && npm run build && pm2 startOrReload ecosystem.config.js --env production --only tuvi-app-staging && pm2 save --force",
    },
    production: {
      user: "ubuntu",
      host: "omniroute",
      ref: "origin/main",
      repo,
      path: productionPath,
      "post-deploy":
        "ln -sfn ../shared/.env.local .env.local && npm ci && npm run build && pm2 startOrReload ecosystem.config.js --env production --only tuvi-app && pm2 save --force",
    },
  },
};
