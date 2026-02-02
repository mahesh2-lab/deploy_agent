// api/server.js
import Fastify from "fastify";
import deployRoute from "./routes/deploy.js";

const app = Fastify({ logger: true });

app.register(deployRoute);

app.listen({ port: 9000, host: "127.0.0.1" });
