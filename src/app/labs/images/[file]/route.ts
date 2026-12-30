import { readFile } from "node:fs/promises";
import path from "node:path";
import { labsEnabled } from "@/lib/labs";
import { house, astronauts, marketplace } from "../../content";
import { browserTrivia } from "../../browser-trivia";

// Only named portfolio stills. No folder listing, companion server or public fallback.
const images: string[] = [
  ...[house.image, house.study, astronauts.image, browserTrivia.capture]
    .flatMap(({ name, mobile }) => [name, mobile]),
  "demo-inventory.png", // Preserve the original shared screenshot URL.
  marketplace.image.name, marketplace.progress.name, marketplace.sold.name,
  ...Object.values(marketplace.screens),
];

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return images.map(file => ({ file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!labsEnabled || !images.includes(file)) return new Response(null, { status: 404 });
  const bytes = await readFile(path.join(process.cwd(), "src/app/labs/_stills", file));
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": file.endsWith(".png") ? "image/png" : "image/jpeg",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
