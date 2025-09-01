import { file, type ServerWebSocket } from "bun";
import { readdir, stat } from "fs/promises";
import { readFile, writeFileRecursively } from "./utils";
const folder = ".";

function onClose(ws: ServerWebSocket) {
  ws.unsubscribe("global");
}

export function startServer() {
  const server = Bun.serve({
    port: 4000,
    hostname: "0.0.0.0",
    fetch(request, server) {
      if (server.upgrade(request)) {
        return;
      }
    },
    websocket: {
      open: onOpen,
      message: onMessage,
      close: onClose,
    },
  });

  async function onOpen(ws: ServerWebSocket) {
    ws.subscribe("global");

    const items = await readdir(folder, { recursive: true });
    const rightItems = items.filter((c) => {
      return (
        !c.startsWith("node_modules") &&
        !c.startsWith(".git") &&
        !c.includes(".exe")
      );
    });

    const itemFiles = (
      await Promise.all(
        rightItems.map(async (fileOrFolder) => {
          const stats = await stat(fileOrFolder);

          if (stats.isDirectory()) {
            return null;
          }

          return { file: await readFile(fileOrFolder), filename: fileOrFolder };
        })
      )
    ).filter((c) => c !== null);

    itemFiles.map((itemFile) =>
      server.publish(
        "global",
        JSON.stringify({
          filename: itemFile.filename,
          file: itemFile.file,
        })
      )
    );
  }

  async function onMessage(
    ws: ServerWebSocket,
    message: string | Buffer<ArrayBufferLike>
  ) {
    if (typeof message !== "string") {
      return;
    }
    const json = JSON.parse(message);

    await writeFileRecursively(json.filename, json.file);
  }

  return {
    send: (message: string | object) => {
      const data =
        typeof message === "object" ? JSON.stringify(message) : message;

      server.publish("global", data);
    },
  };
}
