// Downloads one campus photo per college from Wikimedia Commons (free-licensed images).
// Run from the project folder:  node scripts/fetch-college-photos.mjs
// Add --force to replace photos you already have. Always look at the results: a search can
// pick the wrong picture, and you can swap any file in public/colleges/ by hand.
import { mkdir, writeFile, appendFile, access } from "node:fs/promises";
import { COLLEGES } from "../src/data/colleges.js";

const OUT = new URL("../public/colleges/", import.meta.url);
const force = process.argv.includes("--force");
const headers = { "User-Agent": "StudyMateStudentProject/1.0 (college project)" };
const exists = (u) => access(u).then(() => true, () => false);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (html = "") => html.replace(/<[^>]*>/g, "").trim();

await mkdir(OUT, { recursive: true });
await appendFile(new URL("CREDITS.txt", OUT), `\nRun on ${new Date().toISOString()}\n`);

for (const c of COLLEGES) {
  const file = new URL(`${c.id}.jpg`, OUT);
  const png = new URL(`${c.id}.png`, OUT);
  if (!force && ((await exists(file)) || (await exists(png)))) { console.log(`skip   ${c.name} (already has a photo)`); continue; }

  try {
    const api = "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1600&gsrsearch=" + encodeURIComponent(`${c.name} campus`);
    const data = await (await fetch(api, { headers })).json();
    const pages = Object.values(data.query?.pages || {});
    const best = pages
      .map((p) => ({ p, i: p.imageinfo?.[0] }))
      .filter(({ i }) => i && i.mime === "image/jpeg" && i.width >= 1000 && i.thumburl)
      .sort((a, b) => b.i.width - a.i.width)[0];

    if (!best) { console.log(`none   ${c.name}: no suitable photo found, add public/colleges/${c.id}.jpg yourself`); continue; }

    const img = await fetch(best.i.thumburl, { headers });
    await writeFile(file, Buffer.from(await img.arrayBuffer()));
    const meta = best.i.extmetadata || {};
    await appendFile(new URL("CREDITS.txt", OUT),
      `${c.id}.jpg | ${c.name} | ${best.i.descriptionurl} | ${strip(meta.LicenseShortName?.value)} | ${strip(meta.Artist?.value)}\n`);
    console.log(`saved  ${c.name}  <- ${best.p.title}`);
  } catch (err) {
    console.log(`error  ${c.name}: ${err.message}`);
  }
  await wait(500);
}
console.log("\nDone. Open public/colleges/CREDITS.txt for the photo licences and credits.");
