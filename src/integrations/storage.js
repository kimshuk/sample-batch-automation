const fs = require("fs/promises");
const path = require("path");

function createLocalStorage() {
  return {
    async writeText(relativeOrAbsolutePath, contents) {
      const filePath = path.isAbsolute(relativeOrAbsolutePath)
        ? relativeOrAbsolutePath
        : path.join(process.cwd(), relativeOrAbsolutePath);
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, contents, "utf8");
      return filePath;
    },
  };
}

module.exports = { createLocalStorage };
