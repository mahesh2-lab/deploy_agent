// services/detect.js
import fs from "fs";

export function detectStack(appPath) {
  const pkg = JSON.parse(
    fs.readFileSync(`${appPath}/package.json`, "utf-8")
  );

  const deps = { ...pkg.dependencies, ...pkg.devDependencies };

  if (deps.react && deps.vite) return "react-vite";
  if (deps.react && deps.next) return "nextjs";
  if (pkg.main || deps.express || deps.fastify) return "node-backend";

  throw new Error("Unsupported tech stack");
}
