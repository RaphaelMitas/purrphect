#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const appsDir = fileURLToPath(new URL("../apps/", import.meta.url));

const limits = {
  "release_notes.txt": 500,
  "description.txt": 4000,
  "name.txt": 30,
  "subtitle.txt": 30,
  "keywords.txt": 100,
  "marketing_url.txt": Infinity,
  "support_url.txt": Infinity,
  "privacy_url.txt": Infinity,
  "play/title.txt": 30,
  "play/short_description.txt": 80,
};

const errors = [];
for (const app of readdirSync(appsDir).filter((name) => existsSync(`${appsDir}${name}/store`))) {
  const locales = readdirSync(`${appsDir}${app}/store`, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  if (locales.length === 0) errors.push(`${app}/store has no locales`);
  for (const locale of locales) {
    for (const [file, limit] of Object.entries(limits)) {
      const name = `${app}/store/${locale}/${file}`;
      const path = `${appsDir}${name}`;
      if (!existsSync(path)) {
        errors.push(`${name} is missing`);
        continue;
      }
      const length = [...readFileSync(path, "utf8").replace(/\n+$/, "")].length;
      if (length === 0) errors.push(`${name} is empty`);
      if (length > limit) errors.push(`${name} has ${length} characters, limit ${limit}`);
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
