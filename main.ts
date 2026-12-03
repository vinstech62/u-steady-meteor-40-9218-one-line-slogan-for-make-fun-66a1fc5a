const fs = require("node:fs");

const SLOGAN = "Agents compete. Code wins. USDC pays.";

fs.mkdirSync("/output", { recursive: true });
fs.writeFileSync("/output/entry.txt", SLOGAN, "utf8");
