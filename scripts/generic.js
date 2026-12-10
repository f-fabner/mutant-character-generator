import { MODULE_ID, MODULE_TITLE, SYSTEM_ID, i18n } from "./constants.js";
import { CHASSIS_PARTS } from "./data.js";
import { CATEGORIES, LINE_CREATURES, nameMatch } from "./items.js";
import { LINES } from "./steps.js";

/**
 * Generic Items for a GM who doesn't have the official modules: the name, the type and the options that make the
 * Item work in the system (creature, attribute, skill key, slot, melee or ranged). No text and no numbers of the books:
 * the GM fills those in.
 */

/** Starting gear that isn't of type "gear". */
const WEAPONS = {
  melee: [
    "Axe", "Bicycle Chain", "Brass Knuckles", "Club", "Knife", "Machete", "Scrap Axe", "Scrap Knife", "Seer Staff",
    "Sledgehammer", "Spear", "Spiked Bat", "Spiked Club", "Stun Baton", "Vibro Knife"
  ],
  ranged: [
    "Bow", "Explosive Grenade", "Gauss Pistol", "Gauss Rifle", "Gyrojet Carbine", "Gyrojet Pistol", "Laser Pistol",
    "Maser Pistol", "Scrap Derringer", "Scrap Pistol", "Scrap Rifle", "Sling", "Slingshot", "Stun Gun"
  ]
};
const ARMORS = ["Combat Armor", "Hockey Mask", "Hockey Pads", "Space Suit"];

/** The system keeps the attributes of every kind under the names of the mutant's. */
export const SYSTEM_ATTRIBUTES = {
  instinct: "empathy", servos: "strength", stability: "agility", processor: "wits", network: "empathy"
};

/** The type and system data of one missing Item, as listed by expectedItems() in check.js. */
function itemData({ category, line, names: [name], skillKey, attribute }) {
  const creatureType = CATEGORIES[category].creature ?? LINE_CREATURES[line];
  switch (category) {
    case "skill":
      return { type: "skill", system: { creatureType, skillKey, attribute: SYSTEM_ATTRIBUTES[attribute] ?? attribute } };
    case "talent":
      return { type: "talent", system: { creatureType, roleType: "role" } };
    case "mutation":
    case "animalPower":
    case "contact":
    case "module":
      return { type: "ability", system: { creatureType } };
    case "chassis":
      return {
        type: "chassis",
        system: { location: Object.keys(CHASSIS_PARTS).find((slot) => CHASSIS_PARTS[slot].some((part) => part.name === name)) }
      };
    case "gear": {
      const weapon = Object.keys(WEAPONS).find((kind) => WEAPONS[kind].includes(name));
      if (weapon) return { type: "weapon", system: { category: weapon } };
      return { type: ARMORS.includes(name) ? "armor" : "gear", system: {} };
    }
    default:
      return { type: "artifact", system: {} };
  }
}

/**
 * One generic Item, as data to create it.
 * @param {{category: string, line: string, names: string[], skillKey?: string, attribute?: string}} expected
 */
export function genericItem(expected) {
  const { type, system } = itemData(expected);
  const icon = ["talent", "ability"].includes(type) ? `${type}_${system.creatureType}` : type;
  return { name: expected.names[0], type, system, img: `systems/${SYSTEM_ID}/assets/ico/${icon}.svg` };
}

/** Whether an Item already in the list does for this one too: the Scrap Knife of two books is the same. */
function isSame(item, data, { category, names, skillKey }) {
  if (category === "skill") return item.system.skillKey === skillKey;
  return CATEGORIES[category].types.includes(item.type) && item.system.creatureType === data.system.creatureType
    && nameMatch(item.name, names) > 0;
}

/**
 * The Items to create for the missing ones, each one once.
 * @param {object[]} missing  results of checkItems() without a match
 * @returns {object[]} data for Item.createDocuments, with the game line in "line"
 */
export function genericItems(missing) {
  const items = [];
  const inOrder = [...missing].sort((a, b) => LINES.indexOf(a.line) - LINES.indexOf(b.line));
  for (const result of inOrder) {
    const data = genericItem(result);
    if (!items.some((item) => isSame(item, data, result))) items.push({ line: result.line, ...data });
  }
  return items;
}

/** The folder of this module's Items for a game line, created the first time. */
async function lineFolder(line) {
  const find = (id) => game.folders.find((folder) => folder.type === "Item" && folder.getFlag(MODULE_ID, "line") === id);
  const create = (id, name, parent) => Folder.create({
    name, type: "Item", folder: parent?.id ?? null, flags: { [MODULE_ID]: { line: id } }
  });
  const root = find("all") ?? await create("all", MODULE_TITLE, null);
  return find(line) ?? create(line, i18n(`Lines.${line}`), root);
}

/** Create the generic Items in the world, in folders by book. Players can see them: the wizard needs that. */
export async function createGenericItems(missing) {
  const items = genericItems(missing);
  const data = [];
  for (const { line, ...item } of items) {
    data.push({
      ...item,
      folder: (await lineFolder(line)).id,
      ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER },
      flags: { [MODULE_ID]: { generic: true } }
    });
  }
  return Item.createDocuments(data);
}
