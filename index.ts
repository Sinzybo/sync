import { watch, type WatchEventType, stat } from "fs";
import { getHash, getIP, readFile } from "./utils";
import { startServer } from "./server";
import { startClient } from "./client";

const ip = getIP();

const socket = ip ? startClient(ip) : startServer();

const path = ".";
const map = new Map<string, string>();

function shouldIgnore(filename: string) {
  return (
    filename.includes(".git") ||
    filename.includes("node_modules") ||
    filename.includes(".exe")
  );
}

async function onFileChange(
  event: WatchEventType,
  uglyFilename: string | null
) {
  if (uglyFilename == null) {
    console.log(`filename is null. event: ${event}`);
    return;
  }

  const filename = uglyFilename.replaceAll("\\", "/").replaceAll("//", "/");

  if (shouldIgnore(filename)) {
    return;
  }

  const filePath = `${path}/${filename}`;

  const existingHash = map.get(filePath);
  const newHash = await getHash(filePath);

  if (existingHash === newHash) {
    return;
  } else {
    map.set(filePath, newHash);
    console.log(newHash);

    socket.send({
      filename: filename,
      file: await readFile(filePath),
    });
  }
}

watch(path, { recursive: true }, onFileChange);
