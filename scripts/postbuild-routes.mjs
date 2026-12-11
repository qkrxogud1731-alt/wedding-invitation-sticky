import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, "..", "dist");

async function main() {
  const indexHtmlPath = path.join(DIST_DIR, "index.html");
  const routes = ["qr", "admin"];

  for (const route of routes) {
    const dir = path.join(DIST_DIR, route);
    await fs.mkdir(dir, { recursive: true });
    await fs.copyFile(indexHtmlPath, path.join(dir, "index.html"));
  }

  console.log("✅ Static routes generated: dist/qr/index.html & dist/admin/index.html");
}

main().catch((err) => {
  console.error("❌ Postbuild route copy failed:", err);
  process.exit(1);
});
