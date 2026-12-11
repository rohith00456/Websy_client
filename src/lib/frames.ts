import fs from "node:fs";
import path from "node:path";

const SUPPORTED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function extractTrailingNumber(filename: string): number {
  const matches = filename.match(/(\d+)(?!.*\d)/);
  return matches ? Number.parseInt(matches[1], 10) : Number.MAX_SAFE_INTEGER;
}

/**
 * Dynamically scans the `public/gym video` directory (or root `gym video` fallback),
 * filters supported image formats (JPG, JPEG, PNG, WebP), and returns numerically
 * sorted public URL paths without assuming any fixed frame count.
 */
export function getGymVideoFrames(): string[] {
  const publicDir = path.join(process.cwd(), "public", "gym video");
  const rootDir = path.join(process.cwd(), "gym video");
  const targetDir = fs.existsSync(publicDir) ? publicDir : rootDir;

  if (!fs.existsSync(targetDir)) {
    return [];
  }

  const files = fs
    .readdirSync(targetDir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => SUPPORTED_EXTENSIONS.has(path.extname(name).toLowerCase()))
    .sort((a, b) => {
      const numA = extractTrailingNumber(a);
      const numB = extractTrailingNumber(b);
      if (numA !== numB) {
        return numA - numB;
      }
      return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
    });

  return files.map((file) => `/gym%20video/${encodeURIComponent(file)}`);
}
