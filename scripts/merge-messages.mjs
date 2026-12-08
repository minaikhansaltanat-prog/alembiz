// Merges one namespace file per locale into messages/<locale>.json: node scripts/merge-messages.mjs <namespace> <dir>
// <dir> holds <locale>.json files whose content becomes messages[<namespace>] (replaced, not deep-merged).
import fs from "node:fs";
import path from "node:path";

const [ns, dir] = process.argv.slice(2);
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  const locale = file.replace(/\.json$/, "");
  const target = path.join("messages", `${locale}.json`);
  const messages = JSON.parse(fs.readFileSync(target, "utf8"));
  messages[ns] = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
  fs.writeFileSync(target, JSON.stringify(messages, null, 2) + "\n");
  console.log(`${target}: ${ns}`);
}
