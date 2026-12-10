import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, "..", "dist");

async function main() {
  const indexHtmlPath = path.join(DIST_DIR, "index.html");
  const qrDir = path.join(DIST_DIR, "qr");

  await fs.mkdir(qrDir, { recursive: true });
  await fs.copyFile(indexHtmlPath, path.join(qrDir, "index.html"));

  console.log("✅ Static route generated: dist/qr/index.html");
}

main().catch((err) => {
  console.error("❌ Postbuild route copy failed:", err);
  process.exit(1);
});
