import { MODULE_ID, log } from "./constants.js";
import { lineModule } from "./steps.js";

/**
 * Finds the player's own Items (official modules, or the world) by name. This module ships only names:
 * the picture and the text are read from the Item when a page opens. Without an Item the player can still
 * choose the name.
 */

/**
 * What each kind of thing is in the Mutant: Year Zero system.
 * - types:    Item types it can have, the most likely first
 * - creature: its creatureType. "strict" refuses another one: there is an Amphibian mutation and an Amphibian animal power.
 * - line:     the game line it belongs to, when it isn't the role's
 */
export const CATEGORIES = {
  talent: { types: ["talent"] },
  mutation: { types: ["ability"], creature: "mutant", strict: true, line: "core" },
  animalPower: { types: ["ability"], creature: "animal", strict: true, line: "genlab" },
  contact: { types: ["ability"], creature: "human", strict: true, line: "elysium" },
  module: { types: ["ability"], creature: "robot", strict: true, line: "mechatron" },
  implant: { types: ["artifact", "gear", "ability", "armor", "weapon"], line: "elysium" },
  gear: { types: ["weapon", "armor", "gear", "artifact"] },
  artifact: { types: ["artifact", "weapon", "armor", "gear"] },
  chassis: { types: ["chassis"], line: "mechatron" },
  skill: { types: ["skill"] }
};

/** The creatureType of each game line's own talents. */
export const LINE_CREATURES = { core: "mutant", genlab: "animal", mechatron: "robot", elysium: "human", adastra: "mutant" };

/** Compare names without case, accents, spaces or punctuation ("TOP-TIER UNIT" = "Top-Tier Unit"). */
export function normalize(name) {
  return (name ?? "").normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * Whether an Item has one of these names: 2 exactly, 1 without the note at its end, 0 no.
 * The official modules add notes to some names: "Huge (E/R)", "Video Camera (Metaplot)".
 */
export function nameMatch(itemName, names) {
  const wanted = names.map(normalize);
  if (wanted.includes(normalize(itemName))) return 2;
  return wanted.includes(normalize(withoutNote(itemName))) ? 1 : 0;
}

const withoutNote = (name) => name.replace(/\s*\([^)]*\)\s*$/, "");

/** Every Item this user can see, in the compendiums and in the world: only what the search needs. */
export async function allItems() {
  const packs = game.packs.filter((pack) => pack.documentName === "Item" && pack.visible);
  const indexes = await Promise.all(packs.map(async (pack) => {
    try {
      const index = await pack.getIndex({ fields: ["system.creatureType", "system.skillKey"] });
      return index.map((entry) => ({
        uuid: entry.uuid ?? `Compendium.${pack.collection}.Item.${entry._id}`,
        name: entry.name,
        type: entry.type,
        creatureType: entry.system?.creatureType,
        skillKey: entry.system?.skillKey,
        package: pack.metadata.packageName,
        source: pack.title ?? pack.metadata.label
      }));
    } catch (error) {
      log("Could not read compendium", pack.collection, error);
      return [];
    }
  }));
  const world = game.items.filter((item) => item.visible).map((item) => ({
    uuid: item.uuid,
    name: item.name,
    type: item.type,
    creatureType: item.system.creatureType,
    skillKey: item.system.skillKey,
    source: game.world?.title
  }));
  return [...indexes.flat(), ...world];
}

/**
 * The Item that fits best, or null. The same name can be in several books (Commander in the core book and in Elysium),
 * so the line's official module comes first, then the kind of creature, the Item type, and compendiums before the world.
 */
export function bestMatch(entries, names, category, roleLine) {
  const { types, strict, line = roleLine, creature = LINE_CREATURES[line] } = CATEGORIES[category];
  const packageId = lineModule(line)?.id;
  const score = (entry) =>
    (packageId && entry.package === packageId ? 100 : 0)
    + nameMatch(entry.name, names) * 30
    + (entry.creatureType && entry.creatureType === creature ? 20 : 0)
    + (types.length - types.indexOf(entry.type)) * 2
    + (entry.package ? 1 : 0);
  return entries
    .filter((entry) => types.includes(entry.type) && nameMatch(entry.name, names))
    .filter((entry) => !strict || !entry.creatureType || entry.creatureType === creature)
    .sort((a, b) => score(b) - score(a))[0] ?? null;
}

/* -------------------------------------------- */
/*  Items the GM chose for a name               */
/* -------------------------------------------- */

/**
 * The key of one expected thing in the "chosenItems" setting. The line only matters for talents: the same talent name
 * can be in two books (Commander). Everything else with the same name is the same thing.
 */
function chosenKey({ category, line, names, skillKey }) {
  return [category, category === "talent" ? line : "", skillKey ?? names[0]].join("|");
}

/** The GM's choices: { [chosenKey]: uuid }. */
const chosenItems = () => game.settings.get(MODULE_ID, "chosenItems");

/** Use this Item for a name from now on, for every player. Without a uuid, take the choice back. GM only. */
export async function chooseItem(expected, uuid) {
  const chosen = { ...chosenItems() };
  delete chosen[chosenKey(expected)];
  if (uuid) chosen[chosenKey(expected)] = uuid;
  await game.settings.set(MODULE_ID, "chosenItems", chosen);
}

/**
 * The Item for one expected thing: the one the GM chose, or the best match. A skill is found by its skillKey.
 * @param {object[]} entries  from allItems()
 * @param {{category: string, line: string, names?: string[], skillKey?: string}} expected
 * @returns {object|null} the entry, with "chosen: true" if the GM chose it
 */
export function findEntry(entries, expected) {
  const { category, line, names, skillKey } = expected;
  const uuid = chosenItems()[chosenKey(expected)];
  const chosen = uuid && entries.find((entry) => entry.uuid === uuid);
  if (chosen) return { ...chosen, chosen: true };
  if (!skillKey) return bestMatch(entries, names, category, line);
  const packageId = lineModule(line)?.id;
  const score = (entry) => (packageId && entry.package === packageId ? 2 : 0)
    + (entry.creatureType === LINE_CREATURES[line] ? 1 : 0);
  return entries.filter((entry) => entry.type === "skill" && entry.skillKey === skillKey)
    .sort((a, b) => score(b) - score(a))[0] ?? null;
}

/* -------------------------------------------- */

/** Looks Items up for the wizard, and keeps what it found until the player moves to another step. */
export class ItemFinder {
  #entries = null;

  #found = new Map();

  /** Forget everything, so Items created or activated meanwhile are found. */
  reset() {
    this.#entries = null;
    this.#found.clear();
  }

  /**
   * @param {string|string[]} name  the name, or every name it may have
   * @param {string} category       key of CATEGORIES
   * @param {string} [line]         the role's game line
   * @returns {Promise<{id: string, name: string, uuid: string|null, img: string|null, description: string}>}
   *   "id" is the first name; "name" is the one the Item uses; "uuid" is null when no Item was found.
   */
  async find(name, category, line) {
    const names = [name].flat();
    const key = [category, line, names[0]].join("|");
    if (!this.#found.has(key)) this.#found.set(key, this.#load(names, category, line));
    return this.#found.get(key);
  }

  /** The uuid of a skill's Item, or null. */
  async skill(skillKey, line) {
    this.#entries ??= allItems();
    return findEntry(await this.#entries, { category: "skill", line, skillKey })?.uuid ?? null;
  }

  /**
   * Names of the Items of a category that aren't in the list: those of supplements, and the GM's own.
   * Only for categories with a creatureType, which tells them apart.
   */
  async others(known, category) {
    const { types, creature } = CATEGORIES[category];
    const names = known.flat();
    this.#entries ??= allItems();
    const chosen = Object.values(chosenItems());
    const others = (await this.#entries)
      .filter((entry) => !chosen.includes(entry.uuid))
      .filter((entry) => types.includes(entry.type) && entry.creatureType === creature && !nameMatch(entry.name, names))
      .map((entry) => withoutNote(entry.name));
    return [...new Map(others.map((name) => [normalize(name), name])).values()];
  }

  async #load(names, category, line) {
    const missing = { id: names[0], name: names[0], uuid: null, img: null, description: "" };
    this.#entries ??= allItems();
    const match = findEntry(await this.#entries, { category, line, names });
    const item = match && await fromUuid(match.uuid);
    if (!item) return missing;
    const editor = foundry.applications.ux.TextEditor.implementation;
    return {
      id: names[0],
      name: names.find((other) => nameMatch(match.name, [other])) ?? match.name,
      uuid: item.uuid,
      img: item.img,
      description: await editor.enrichHTML(item.system.description ?? "", { relativeTo: item })
    };
  }
}
