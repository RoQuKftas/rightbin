#!/usr/bin/env node
// CI entry point: runs the same assertions as /tests/index.html, in Node, no browser.
import { runCases } from "../tests/cases.js";

const results = runCases();
let passed = 0;
for (const r of results) {
  if (r.ok) passed++;
  else console.log(`FAIL  ${r.name}\n      ${r.error}`);
}
const total = results.length;
console.log(`\n${passed}/${total} assertions passed`);
if (passed !== total) process.exit(1);
