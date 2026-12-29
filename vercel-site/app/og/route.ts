import { readFile } from "node:fs/promises";
import { homeShareImage } from "../../lib/share-image";

export const dynamic = "force-static";

// Older links and demo pages still point to /og.
export async function GET() {
  const image = await readFile("public" + homeShareImage);
  return new Response(new Uint8Array(image), {
    headers: { "Content-Type": "image/png" },
  });
}
