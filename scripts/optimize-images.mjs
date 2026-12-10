import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const RAW_DIR = path.join(ROOT_DIR, "raw-images");
const OUT_DIR = path.join(ROOT_DIR, "public", "images");

const SUPPORTED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"]);

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function main() {
  await fs.mkdir(RAW_DIR, { recursive: true });
  await fs.mkdir(OUT_DIR, { recursive: true });

  const entries = await fs.readdir(RAW_DIR, { withFileTypes: true });
  const imageFiles = entries
    .filter((entry) => {
      if (!entry.isFile()) return false;
      const ext = path.extname(entry.name).toLowerCase();
      return SUPPORTED_EXTS.has(ext);
    })
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

  if (imageFiles.length === 0) {
    console.log("====================================================");
    console.log("📂 raw-images/ 폴더에 변환할 원본 이미지가 아직 없습니다.");
    console.log("   원본 JPG 파일(예: 001-1.jpg ~ 015-2.jpg)을");
    console.log(`   [${RAW_DIR}] 폴더에 넣은 뒤 다시 실행해 주세요:`);
    console.log("   👉 npm run optimize-images");
    console.log("====================================================");
    return;
  }

  console.log(`\n🖼️ 총 ${imageFiles.length}개의 원본 이미지를 최적화합니다...\n`);

  let totalInBytes = 0;
  let totalOutBytes = 0;
  let ogCreated = false;

  for (const fileName of imageFiles) {
    const inputPath = path.join(RAW_DIR, fileName);
    const parsed = path.parse(fileName);
    const baseName = parsed.name;
    const outputWebpPath = path.join(OUT_DIR, `${baseName}.webp`);

    const inStat = await fs.stat(inputPath);
    totalInBytes += inStat.size;

    // 1) 가로 최대 1200px, quality 82 WebP 변환 (EXIF 회전 자동 보정)
    const webpInfo = await sharp(inputPath)
      .rotate()
      .resize({
        width: 1200,
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toFile(outputWebpPath);

    totalOutBytes += webpInfo.size;

    console.log(
      `✅ ${fileName.padEnd(16)} -> public/images/${baseName}.webp (${webpInfo.width}x${webpInfo.height}, ${formatKB(inStat.size)} → ${formatKB(webpInfo.size)})`
    );

    // 2) 009-2.jpg 는 카카오톡 공유용 가로 800px JPG (public/images/og-image.jpg) 추가 저장
    if (baseName.toLowerCase() === "009-2") {
      const ogOutputPath = path.join(OUT_DIR, "og-image.jpg");
      const ogInfo = await sharp(inputPath)
        .rotate()
        .resize({
          width: 800,
          withoutEnlargement: true,
        })
        .jpeg({ quality: 85, mozjpeg: true })
        .toFile(ogOutputPath);

      ogCreated = true;
      console.log(
        `✨ [카톡 공유용 OG] ${fileName} -> public/images/og-image.jpg (${ogInfo.width}x${ogInfo.height}, ${formatKB(ogInfo.size)})`
      );
    }
  }

  const savedRatio =
    totalInBytes > 0
      ? (((totalInBytes - totalOutBytes) / totalInBytes) * 100).toFixed(1)
      : "0.0";

  console.log("\n----------------------------------------------------");
  console.log(
    `🎉 변환 완료! (${imageFiles.length}장 WebP 저장, 용량 ${formatKB(totalInBytes)} → ${formatKB(totalOutBytes)}, 약 ${savedRatio}% 절감)`
  );
  if (ogCreated) {
    console.log("💬 카카오톡 공유용 썸네일(public/images/og-image.jpg)도 함께 업데이트되었습니다.");
  } else {
    console.log("ℹ️ 참고: raw-images/009-2.jpg 파일이 있으면 og-image.jpg도 자동 생성됩니다.");
  }
  console.log("----------------------------------------------------\n");
}

main().catch((err) => {
  console.error("❌ 이미지 최적화 중 오류가 발생했습니다:", err);
  process.exit(1);
});
