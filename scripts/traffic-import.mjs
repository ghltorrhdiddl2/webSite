// 교통량 결과표(엑셀)를 대시보드 데이터(JSON)로 바꿔 public/traffic 에 저장합니다.
//
// 사용법:  npm run traffic:import -- "결과표.xlsx"
//          npm run traffic:import -- "결과표.xlsx" --id munheung-jc-20261202
//
// 실행 후 public/traffic/<id>.json 이 생기고 datasets.json 목록에 추가됩니다.
// (Node.js 22.18 이상 필요: .ts 파일을 바로 읽습니다.)

import { readSheet } from "read-excel-file/node";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { parseTrafficRows } from "../src/lib/traffic/parse.ts";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const idArg = args.includes("--id") ? args[args.indexOf("--id") + 1] : undefined;
if (!file) {
  console.error('사용법: npm run traffic:import -- "결과표.xlsx" [--id 데이터이름]');
  process.exit(1);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "traffic");

const rows = await readSheet(file);
const data = parseTrafficRows(rows);
if (idArg) data.id = idArg;
data.source = path.basename(file);

await writeFile(path.join(outDir, `${data.id}.json`), JSON.stringify(data));

const listPath = path.join(outDir, "datasets.json");
let list = [];
try {
  list = JSON.parse(await readFile(listPath, "utf8"));
} catch {}
const entry = { id: data.id, title: data.title, file: `/traffic/${data.id}.json` };
list = [entry, ...list.filter((d) => d.id !== data.id)];
await writeFile(listPath, JSON.stringify(list, null, 2) + "\n");

const total = data.totals.flat().reduce((a, v) => a + v, 0);
console.log(`✔ ${data.title}: 경로 ${data.routes.length}개, 시간대 ${data.times.length}개, 총 ${total.toLocaleString()}대`);
console.log(`  → public/traffic/${data.id}.json`);
if (data.warnings.length) {
  console.log(`⚠ 확인이 필요한 부분 ${data.warnings.length}건:`);
  data.warnings.slice(0, 20).forEach((w) => console.log("  - " + w));
}
