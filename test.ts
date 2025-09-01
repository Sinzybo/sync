import { stat } from "fs/promises";
import { readdir } from "fs/promises";
import { readFile } from "./utils";

const items = await readdir("./", { recursive: true });
const rightItems = items.filter((c) => {
  return !c.startsWith("node_modules") && !c.startsWith(".git");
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
await Bun.write("saba", JSON.stringify(itemFiles));
