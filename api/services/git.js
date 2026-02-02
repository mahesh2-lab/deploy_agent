// services/git.js
import { run } from "./exec.js";
import fs from "fs";

export async function cloneRepo(repoUrl, appName) {
  console.log("[git] Resolving app path", { appName, repoUrl });
  const baseDir = process.env.PAAS_APPS_DIR || ".";
  const path = `${baseDir}/${appName}`;
  if (fs.existsSync(path)) {
    throw new Error("App already exists");
  }
  console.log("[git] Ensuring apps directory", { baseDir });
  await run(`sudo mkdir -p ${baseDir}`);
  console.log("[git] Cloning repository", { repoUrl, path });
  await run(`git clone ${repoUrl} ${path}`);
  return path;
}
