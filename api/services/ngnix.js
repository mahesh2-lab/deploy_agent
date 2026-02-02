// services/nginx.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { run } from "./exec.js";
import os from "os";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function createSite(domain, port) {
  console.log("[nginx] Loading template");
  const templatePath = path.join(__dirname, "..", "templates", "nginx.conf");
  let tpl = fs.readFileSync(templatePath, "utf-8");

  console.log("[nginx] Replacing template variables");
  tpl = tpl.replace("{{DOMAIN}}", domain).replace("{{PORT}}", port);

  const sitesEnabledDir =
    process.env.NGINX_SITES_ENABLED_DIR || "/etc/nginx/sites-enabled";
  const reloadCmd =
    process.env.NGINX_RELOAD_CMD ||
    "sudo nginx -t && sudo systemctl reload nginx";

  console.log("[nginx] Ensuring sites-enabled directory");
  await run(`sudo mkdir -p ${sitesEnabledDir}`);

  const sitePath = path.join(sitesEnabledDir, domain);
  const tempPath = path.join(os.tmpdir(), `nginx-${domain}-${Date.now()}`);

  console.log("[nginx] Writing site config to temp file");
  fs.writeFileSync(tempPath, tpl);

  console.log("[nginx] Moving config to sites-enabled");
  await run(`sudo mv ${tempPath} ${sitePath}`);

  console.log("[nginx] Reloading nginx...");
  await run(reloadCmd);
}
