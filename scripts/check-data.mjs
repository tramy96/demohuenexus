// Dùng: node scripts/check-data.mjs data/locations.json
import fs from "node:fs";
import { loadSchema, validateAll, printReport } from "./lib.mjs";
const file = process.argv[2] || "data/locations.json";
const data = JSON.parse(fs.readFileSync(file, "utf8"));
const bad = printReport(validateAll(data.places, loadSchema()));
process.exit(bad ? 1 : 0);
