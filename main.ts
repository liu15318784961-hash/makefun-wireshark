import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const entry =
  "Stir a spoonful of chili crisp, a soft egg, and a squeeze of lime into the hot broth, and the noodles turn glossy, fiery, rich, and bright in every slurp.";

const outputPath = "/output/entry.txt";

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, entry + "\n", "utf8");

console.log(entry);
console.log(`Wrote ${entry.length} characters to ${outputPath}`);
