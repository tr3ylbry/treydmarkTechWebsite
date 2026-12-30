import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { labsEnabled } from "@/lib/labs";

// These two reviewed documents are static exhibits. No seller app or uploads
// are involved. Keep them behind the same switch as the Labs images.
const documents = {
  "demo.html": "a346c7f3de706cf6a542e5122d45aeee4ae3abb70e97e8bda06d8edcd5bc9f91",
  "slides.pdf": "859b3a4d1de9e66537505d557354352e36c1ae56953ad12cefaa8dd46d89b748",
};

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(documents).map(file => ({ file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!labsEnabled || (file !== "demo.html" && file !== "slides.pdf")) {
    return new Response(null, { status: 404 });
  }
  const bytes = await readFile(path.join(process.cwd(), "src/app/labs/marketplace-posting-assistant/_samples", file));
  if (createHash("sha256").update(bytes).digest("hex") !== documents[file]) {
    throw new Error("Unreviewed Listing Studio document");
  }
  const demo = file === "demo.html";
  const restrictions = "base-uri 'none'; frame-ancestors 'none'; form-action 'none'";
  // The demo's inline script and CSS are pinned. It runs on an opaque origin
  // with embedded images and no permission to send or retrieve data.
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": demo ? "text/html; charset=utf-8" : "application/pdf",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Cross-Origin-Resource-Policy": "same-origin",
      "Content-Security-Policy": demo
        ? restrictions + "; sandbox allow-scripts; default-src 'none'; connect-src 'none'; img-src data:" +
          "; style-src 'sha256-D3fb/FHgAI2BzeKpmkJHpFkEF+j0TqJyEh+pbRedQTY='" +
          "; script-src 'sha256-0jSCL5TDJ18hKtYQfcS6d1H3tbDFh2pev01FSEVMng0='"
        : restrictions,
    },
  });
}
