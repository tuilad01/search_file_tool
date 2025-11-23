#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const readLine = require("readline");
readLine.emitKeypressEvents(process.stdin);
process.stdin.setRawMode(true);

let files = [];
let input = "";

async function main() {
  let total = 0;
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
  process.stdin.on("keypress", (_, key) => {
    if (key.name === "return") {
      process.exit();
    }

    if (key.name === "backspace") {
      input = input.slice(0, -1);
    } else if (key.sequence && key.sequence.length === 1) {
      input += key.sequence;
    }
    searchFile(input);
  });
}

(async () => {
  await main();
})();

function searchFile(name) {
  const result = [];
  if (name) {
    for (const file of files) {
      if (file.includes(name)) {
        result.push(file);
      }
    }
  }
  render(result, input);
}

function render(files, input) {
  console.clear();
  console.log("Found total", files.length);
  console.log("\x1b[33m", files.join("\n"), "\x1b[0m");
  console.log(input);
}
