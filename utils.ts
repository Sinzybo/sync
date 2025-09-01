import { stat } from "fs/promises";
import { mkdir } from "fs/promises";

export async function getHash(path: string) {
  const file = await readFile(path);

  const hasher = new Bun.CryptoHasher("md5");
  hasher.update(file);

  const hash = hasher.digest("hex");

  return hash;
}

export function send(hash: string) {
  console.log(`sending hash: ${hash}`);
}

export async function readFile(path: string): Promise<string> {
  const stats = await stat(path);
  if (stats.isDirectory()) {
    return "";
  }

  return Bun.file(path).text();
}

export function getIP() {
  const lastArg = process.argv.at(-1);

  const splitLastArg = lastArg?.split("=");

  const ip = splitLastArg?.[1];

  return ip;
}

// src/components/ui/blablabla/index.ts
export async function writeFileRecursively(filename: string, file: string) {
  const makeFolders = filename.split("/");
  makeFolders.pop();
  const str = makeFolders.join("/");

  if (str) {
    await mkdir(str, { recursive: true });
  }

  const stats = await stat(filename);

  if (stats.isDirectory()) {
    return;
  }

  await Bun.write(filename, file);
}
