export default async function (fastify) {
  fastify.post("/apps/create", async (req) => {
    const { appName } = req.body;
    const path = `./apps/${appName}`;

    await run(`mkdir -p ${path}/frontend ${path}/backend`);
    return { status: "CREATED", appName };
  });
}
