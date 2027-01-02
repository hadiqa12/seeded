import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function runNode(script) {
  return new Promise((resolve, reject) => {
    const child = spawn("npx", ["vite-node", script], {
      stdio: "inherit",
      shell: true,
    });
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${script} exited with ${code}`));
    });
  });
}

const plants = require("../data/plants.json");
const windows = require("../data/species-windows.json");
const us = require("../data/us-zip-frost.json");
const ca = require("../data/ca-fsa-frost.json");
const usCoords = require("../data/us-zip-coords.json");
const caCoords = require("../data/ca-fsa-coords.json");

assert(plants.plants.length === 166, "catalog should have 166 plants");
assert(us["02108"][0] === "Boston", "02108 should resolve to Boston");
assert(us["01001"][0] === "Agawam", "leading-zero ZIP 01001 should resolve");
assert(us["97201"][2] === "02-25", "Portland last spring frost should be 02-25");
assert(ca["M5V"][2] === "04-18", "Toronto last spring frost should be 04-18");
assert(us["96813"][2] === null, "Honolulu should not invent a distant frost station");
assert(Array.isArray(usCoords["02108"]) && usCoords["02108"].length === 2, "Boston should have coordinates");
assert(Array.isArray(usCoords["27591"]) && usCoords["27591"].length === 2, "Wendell should have coordinates");
const usZones = require("../data/us-zip-zone.json");
assert(usZones["27591"] === "8a", "Wendell ZIP 27591 should be USDA Zone 8a");
assert(usZones["02108"] === "7a", "Boston ZIP 02108 should be USDA Zone 7a");
assert(Array.isArray(caCoords["M5V"]) && caCoords["M5V"].length === 2, "Toronto should have coordinates");
assert(!us["00601"], "Puerto Rico ZIPs should be excluded");
assert(Object.keys(windows).length === 99, "species windows should cover 99 names");

console.log("data checks passed");
await runNode("./scripts/test-engine.ts");
