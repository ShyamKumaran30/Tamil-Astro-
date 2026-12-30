import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "images of planets&Rasi");
const OUT_GRAHAS = path.join(ROOT, "public", "assets", "grahas");
const OUT_RASHIS = path.join(ROOT, "public", "assets", "rashis");

const GRAHA_FILES = [
  { src: "Bhuthan photo.jpeg", out: "bhuthan" },
  { src: "Chandran Photo.jpeg", out: "chandhran" },
  { src: "Guru Photo.jpeg", out: "guru" },
  { src: "Kethu Photo.jpeg", out: "ketu" },
  { src: "Raghu photo.jpeg", out: "raghu" },
  { src: "Sevaai Photo.jpeg", out: "sevvai" },
  { src: "Shani photo.jpeg", out: "shani" },
  { src: "Sukaran photo.jpeg", out: "sukran" },
];

// Each paired Rashi banner has two illustrations flanking the central zodiac wheel.
// Left crop captures the left Rashi art + constellation; right crop captures the right Rashi art + constellation.
const RASHI_PAIR_FILES = [
  { src: "Gemini_Generated_Image.jpeg", left: "mesha", right: "vrishabha" },
  { src: "Mithuna&Kadagam.jpeg", left: "mithuna", right: "karka" },
  { src: "Simha&kanni.jpeg", left: "simha", right: "kanya" },
  { src: "Thulam&viruchagam.jpeg", left: "tula", right: "vrishchika" },
  { src: "Dhanush&magaram.jpeg", left: "dhanus", right: "makara" },
  { src: "Kumbham&Mennam.jpeg", left: "kumbha", right: "meena" },
];

async function main() {
  await fs.mkdir(OUT_GRAHAS, { recursive: true });
  await fs.mkdir(OUT_RASHIS, { recursive: true });

  for (const item of GRAHA_FILES) {
    const inputPath = path.join(SRC_DIR, item.src);
    const meta = await sharp(inputPath).metadata();
    console.log(`Graha ${item.out}: ${meta.width}x${meta.height}`);

    await sharp(inputPath)
      .resize({ width: 900, withoutEnlargement: true })
      .webp({ quality: 88 })
      .toFile(path.join(OUT_GRAHAS, `${item.out}.webp`));

    await sharp(inputPath)
      .resize({ width: 420, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(path.join(OUT_GRAHAS, `${item.out}-400w.webp`));
  }

  // Extract Surya (Sun) from top-left cell of Twelve Plantes images.jpeg
  const twelvePath = path.join(SRC_DIR, "Twelve Plantes images.jpeg");
  const twelveMeta = await sharp(twelvePath).metadata();
  const tw = twelveMeta.width ?? 1408;
  const th = twelveMeta.height ?? 768;
  console.log(`Twelve Plantes: ${tw}x${th}`);

  await sharp(twelvePath)
    .resize({ width: 1400, withoutEnlargement: true })
    .webp({ quality: 88 })
    .toFile(path.join(OUT_GRAHAS, "twelve-grahas.webp"));

  // Top-left cell (Surya Sun): col 0 of 4, row 0 of 3 (below header)
  const suryaLeft = Math.round(tw * 0.025);
  const suryaTop = Math.round(th * 0.12);
  const suryaWidth = Math.round(tw * 0.235);
  const suryaHeight = Math.round(th * 0.265);

  await sharp(twelvePath)
    .extract({ left: suryaLeft, top: suryaTop, width: suryaWidth, height: suryaHeight })
    .resize({ width: 560, height: 560, fit: "cover", position: "center" })
    .webp({ quality: 90 })
    .toFile(path.join(OUT_GRAHAS, "surya.webp"));

  // Crop each paired Rashi banner cleanly into individual left & right Rashi portraits
  for (const pair of RASHI_PAIR_FILES) {
    const inputPath = path.join(SRC_DIR, pair.src);
    const meta = await sharp(inputPath).metadata();
    const w = meta.width ?? 1344;
    const h = meta.height ?? 756;
    console.log(`Rashi pair ${pair.src}: ${w}x${h}`);

    const cropW = Math.round(w * 0.415);
    const cropH = Math.round(h * 0.81);
    const cropTop = Math.round(h * 0.14);

    // Left Rashi illustration (full zodiac emblem + illustration)
    await sharp(inputPath)
      .extract({ left: Math.round(w * 0.015), top: cropTop, width: cropW, height: cropH })
      .resize({ width: 680, height: 640, fit: "cover", position: "center" })
      .webp({ quality: 88 })
      .toFile(path.join(OUT_RASHIS, `${pair.left}.webp`));

    // Right Rashi illustration
    await sharp(inputPath)
      .extract({ left: Math.round(w * 0.57), top: cropTop, width: cropW, height: cropH })
      .resize({ width: 680, height: 640, fit: "cover", position: "center" })
      .webp({ quality: 88 })
      .toFile(path.join(OUT_RASHIS, `${pair.right}.webp`));
  }

  console.log("Asset pipeline completed successfully.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
