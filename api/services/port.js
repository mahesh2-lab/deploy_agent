// services/port.js
import net from "net";

export async function getAvailablePort(startPort = 3000, endPort = 9000) {
  for (let port = startPort; port <= endPort; port++) {
    const isAvailable = await checkPort(port);
    if (isAvailable) {
      console.log(`[port] Found available port: ${port}`);
      return port;
    }
  }
  throw new Error("No available ports found");
}

function checkPort(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}
