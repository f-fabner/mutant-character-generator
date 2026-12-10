/**
 * Builds assets/setup-cover.svg: the background of the module's card on Foundry's Setup screen
 * ("media" in module.json). The four kinds of character in the middle, with roles above and below.
 * Run: npm run build:cover
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICON_FILES } from "../scripts/icons.js";

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), "..", "assets");

// Same proportions as the card (about 370 x 200), and as the cover of Mutant Dices.
const WIDTH = 1480;
const HEIGHT = 800;

const KINDS = ["mutant", "animal", "robot", "human"];
const TOP_ROLES = ["enforcer", "stalker", "hunter", "seer", "battleRobot", "scrapRobot", "officer", "pilot"];
const BOTTOM_ROLES = ["boss", "gearhead", "warrior", "healer", "industrialRobot", "companionRobot", "investigator", "soldier"];

/** A rounded tile with an icon in the middle. */
function tile(group, id, x, y, size, { body, ink, edge = "" }) {
  const icon = ICON_FILES.find((entry) => entry.group === group && entry.id === id);
  const paths = readFileSync(join(ASSETS, "icons", `${icon.path}.svg`), "utf8")
    .replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, "").replace(/fill="#fff"/g, "");
  const inset = size * 0.16;
  const inner = size - 2 * inset;
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.16}" fill="${body ?? icon.color}"${edge}/>`
    + `<svg x="${x + inset}" y="${y + inset}" width="${inner}" height="${inner}" viewBox="0 0 512 512" fill="${ink ?? icon.color}">${paths}</svg>`;
}

/** A centered row of tiles. */
function row(group, ids, y, size, gap, look) {
  const left = (WIDTH - ids.length * size - (ids.length - 1) * gap) / 2;
  return ids.map((id, index) => tile(group, id, left + index * (size + gap), y, size, look)).join("");
}

const small = { body: "#232329", edge: ' stroke="#4a4a52" stroke-width="3"' };
const tiles = row("roles", TOP_ROLES, 32, 156, 24, small)
  + row("kinds", KINDS, 220, 336, 24, { ink: "#111111" })
  + row("roles", BOTTOM_ROLES, 588, 156, 24, small);

const output = join(ASSETS, "setup-cover.svg");
writeFileSync(output, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}"><rect width="${WIDTH}" height="${HEIGHT}" fill="#18181c"/>${tiles}</svg>\n`);
console.log(`Wrote ${output}`);
