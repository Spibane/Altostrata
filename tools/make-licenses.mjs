// MIT and the OFL both require their notice to travel with the code or font, and
// minifying strips it. Runs in the build so it cannot fall behind the lockfile.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const { packages } = JSON.parse(readFileSync("package-lock.json", "utf8"));
const sections = [];

for (const [dir, info] of Object.entries(packages)) {
  if (!dir || info.dev) continue;
  const file = readdirSync(dir).find((name) => /^licen[sc]e(\.|$)/i.test(name));
  if (!file) throw new Error(`No licence file in ${dir}`);
  sections.push([`${dir.replace(/^.*node_modules\//, "")} ${info.version}`, `${dir}/${file}`]);
}
for (const file of readdirSync("public/fonts").filter((name) => name.endsWith("-OFL.txt"))) {
  sections.push([`Font: ${file.replace("-OFL.txt", "")}`, `public/fonts/${file}`]);
}

writeFileSync(
  "public/licenses.txt",
  "Third-party software and fonts included in Altostrata.\n" +
    sections
      .map(([title, path]) => `\n${"=".repeat(72)}\n${title}\n${"=".repeat(72)}\n\n${readFileSync(path, "utf8").trim()}\n`)
      .join(""),
);
