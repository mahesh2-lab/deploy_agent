// routes/deploy.js
import { cloneRepo } from "../services/git.js";
import { detectStack } from "../services/detect.js";
import { prepareDocker } from "../services/docker.js";
import { getAvailablePort } from "../services/port.js";

export default async function (fastify) {
  fastify.post("/deploy", async (req) => {
    const { githubUrl, appName } = req.body;

    const mainDomain = process.env.MAIN_DOMAIN || "hostmyidea.me";
    const domain = `${appName}.${mainDomain}`;
    const port = await getAvailablePort();

    console.log(`Starting deployment for ${appName}...`);
    console.log(`Domain: ${domain}, Port: ${port}`);

    const path = await cloneRepo(githubUrl, appName);
    console.log(`Repository cloned to ${path}`);

    const stack = detectStack(path);
    console.log(`Detected stack: ${stack}`);

    await prepareDocker(path, stack, domain, port);
    console.log(`Docker containers started with nginx reverse proxy`);

    return {
      status: "DEPLOYED",
      stack,
      domain,
      port,
      url: `https://${domain}`,
    };
  });
}
