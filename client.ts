import { parse } from "path";
import { writeFileRecursively } from "./utils";

export function startClient(ip: string) {
  const client = new WebSocket(ip);

  client.onopen = (event) => {
    console.log("Server is connected");
  };

  client.onmessage = async (event) => {
    // { file: "const sex = 50", filename: "src/index.ts" }
    // TODO: write the files by the filename
    // make sure to create directory if it does not exist,
    // e.g. if we receive `{ file: "blabla", filename: "src/index.ts" } we first have to create src folder
    // and then  write `src/index.ts` with `await Bun.write(filename, file)

    const json = JSON.parse(event.data);

    await writeFileRecursively(json.filename, json.file);
  };

  return {
    send: (message: string | object) => {
      const data =
        typeof message === "object" ? JSON.stringify(message) : message;
      client.send(data);
    },
  };
}
