// Bundles avr-runner.src.js + avr8js (MIT, https://github.com/wokwi/avr8js) into one browser file at the repo root.
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";
const here = path.dirname(fileURLToPath(import.meta.url));
await build({
  entryPoints: [path.join(here, "avr-runner.src.js")],
  outfile: path.join(here, "..", "..", "avr-runner.js"),
  bundle: true, format: "iife", target: "es2019", legalComments: "inline",
  banner: { js: "/* CircuitVision — ATmega328P emulator layer. Generated from tools/avr/avr-runner.src.js; embeds avr8js 0.21.1 (MIT, Wokwi). Do not edit by hand. */" }
});
console.log("built avr-runner.js");
