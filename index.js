#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

async function main() {
  let total = 0;
  let files = [];
  const args = process.argv.slice(2);
  const argsMap = new Map();
  // parsing arguments
  for (let index = 0; index < args.length; index++) {
    if (args[index].startsWith("--")) {
      argsMap.set(args[index].slice(2), args[index + 1]);
      index++;
    } else {
      argsMap.set(args[index].slice(2), args[index]);
    }
  }
  const CURRENT_DIRECTORY = process.cwd();
  const CAHCED_FILE = path.join(CURRENT_DIRECTORY, "search_file_cache.json");
  if (fs.existsSync(CAHCED_FILE)) {
    const start = new Date();
    const cached = fs.readFileSync(CAHCED_FILE, "utf-8");
    if (cached) {
      files = JSON.parse(cached);
    }

    const end = new Date();
    console.log(end.getTime() - start.getTime(), "elapsed");
  } else {
    const start = new Date();
    const directories = [CURRENT_DIRECTORY];
    while (directories.length > 0) {
      const directory = directories.pop();
      // console.log(directory, "directory");
      try {
        const entries = fs.readdirSync(directory, { withFileTypes: true });
        for (const entry of entries) {
          if (entry.isFile()) {
            total++;
            files.push(path.join(directory, entry.name));
            //   console.log("Found file:", path.join(directoryPath, entry.name));
          } else if (
            entry.isDirectory() &&
            entry.name !== "node_modules" &&
            !entry.name.startsWith(".")
          ) {
            const directoryPath = path.join(directory, entry.name);
            directories.push(directoryPath);
          }
        }
      } catch (error) {
        console.error("Error reading directory: ", error);
      }
    }
    const end = new Date();
    console.log(end.getTime() - start.getTime(), "elapsed");
    fs.writeFileSync(CAHCED_FILE, JSON.stringify(files));
  }

  console.log(files.length, "files.length");

  if (argsMap.has("file")) {
      const result = [];
      for (const file of files) {
        if (file.includes(argsMap.get("file"))) {
          result.push(file);
        }
      }
      console.log("found files", result);
      console.log("total", result.length);

  }
}

(async () => {
  await main();
})();
