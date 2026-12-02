// Browser renderer for the shared assertions in cases.js
import { runCases } from "./cases.js";

const results = runCases();
const rows = document.getElementById("rows");
let passed = 0;
for (const r of results) {
  if (r.ok) passed++;
  const tr = document.createElement("tr");
  if (!r.ok) tr.className = "fail";
  tr.innerHTML = `<td class="s">${r.ok ? "PASS" : "FAIL"}</td><td>${r.name}${r.error ? `<br><code>${r.error}</code>` : ""}</td>`;
  rows.appendChild(tr);
}
const total = results.length;
const summary = document.getElementById("summary");
summary.textContent = `${passed}/${total} passed`;
summary.className = passed === total ? "ok" : "bad";
document.title = `RightBin tests — ${passed}/${total}`;
window.__testSummary = { passed, total, failures: results.filter((r) => !r.ok) };
