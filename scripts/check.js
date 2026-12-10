import { MODULE_ID, i18n } from "./constants.js";
import { CHASSIS_PARTS } from "./data.js";
import { gearFor } from "./gear.js";
import { createGenericItems, genericItems } from "./generic.js";
import { buttonIcons, iconStyle } from "./icons.js";
import { CATEGORIES, allItems, chooseItem, findEntry, normalize } from "./items.js";
import { ALL_MUTATIONS, ARTIFACTS, CONTACTS, IMPLANTS, MODULES, powersFor } from "./powers.js";
import { BASIC_SKILLS, ROLE_SKILLS } from "./skills.js";
import { LINES, ROLES, lineModule } from "./steps.js";
import { ROLE_TALENTS } from "./talents.js";

const { ApplicationV2, DialogV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Every Item the wizard may look for: { category, line, names, skillKey?, attribute?, roles }, each one once. */
export function expectedItems() {
  const expected = new Map();
  const add = (category, line, name, { role, skillKey, attribute } = {}) => {
    const names = [name].flat();
    const key = [category, line, skillKey ?? names[0]].join("|");
    if (!expected.has(key)) expected.set(key, { category, line, names, skillKey, attribute, roles: [] });
    const { roles } = expected.get(key);
    if (role && !roles.includes(role)) roles.push(role);
  };
  const gearNames = (gear) => [...gear.items, ...gear.choices.flatMap((choice) => choice.options)].map((item) => item.names);

  for (const { id: role, line } of ROLES) {
    const special = ROLE_SKILLS[role];
    add("skill", line, special.name, { role, skillKey: special.key, attribute: special.attribute });
    for (const talent of ROLE_TALENTS[role]) add("talent", line, talent, { role });
    const own = gearNames(gearFor(role));
    for (const names of own) add("gear", line, names, { role });
    if (line === "elysium") {
      // In the Zone, what replaces the enclave's technology comes from the core book.
      const replaced = gearNames(gearFor(role, true)).filter((names) => !own.some((other) => other[0] === names[0]));
      for (const names of replaced) add("gear", "core", names, { role });
    }
  }
  const kindLines = { mutant: "core", animal: "genlab", robot: "mechatron", human: "elysium" };
  for (const [kind, line] of Object.entries(kindLines)) {
    for (const { key, name, attribute } of BASIC_SKILLS[kind]) add("skill", line, name, { skillKey: key, attribute });
  }
  for (const name of ALL_MUTATIONS) add("mutation", "core", name);
  for (const name of powersFor()) add("animalPower", "genlab", name);
  for (const name of CONTACTS) add("contact", "elysium", name);
  for (const name of IMPLANTS) add("implant", "elysium", name);
  for (const name of MODULES) add("module", "mechatron", name);
  for (const part of Object.values(CHASSIS_PARTS).flat()) add("chassis", "mechatron", part.name);
  for (const [line, table] of Object.entries(ARTIFACTS)) for (const name of table) add("artifact", line, name);
  return [...expected.values()];
}

/** How many letters to change to go from one word to the other. */
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

/** Items with almost the same name, or the same name and another type: what the missing one is probably called. */
function similarItems(entries, { names, category }) {
  const { types } = CATEGORIES[category];
  const wanted = names.map(normalize);
  const close = [];
  for (const entry of entries) {
    const found = normalize(entry.name);
    const differences = wanted.map((name) => {
      const shortest = Math.min(found.length, name.length);
      const longest = Math.max(found.length, name.length);
      const contains = shortest >= 5 && (found.includes(name) || name.includes(found));
      const difference = distance(found, name) / longest;
      return contains || difference <= 0.3 ? difference : 1;
    });
    const difference = Math.min(...differences);
    if (difference < 1) close.push({ entry, rank: difference + (types.includes(entry.type) ? 0 : 1) });
  }
  return close.sort((a, b) => a.rank - b.rank).slice(0, 3).map(({ entry }) => entry);
}

/**
 * Look for every Item the wizard uses.
 * @returns {Promise<{category, line, names, skillKey, attribute, roles, match: object|null, similar: object[]}[]>}
 */
export async function checkItems() {
  const entries = await allItems();
  return expectedItems().map((expected) => {
    const match = findEntry(entries, expected);
    return { ...expected, match, similar: match ? [] : similarItems(entries, expected) };
  });
}

const missingOf = (results) => results.filter((result) => !result.match);

/** Open the roles of the books that have all their Items, even without the official module. */
async function saveCompleteLines(results) {
  if (!game.user.isGM) return;
  const incomplete = missingOf(results).map((result) => result.line);
  const lines = LINES.filter((line) => !incomplete.includes(line));
  if (lines.join() === game.settings.get(MODULE_ID, "completeLines").join()) return;
  await game.settings.set(MODULE_ID, "completeLines", lines);
}

/** Create the missing Items with only their name, after asking. Returns whether they were created. */
async function confirmGenericItems(results) {
  const missing = missingOf(results);
  const confirmed = await DialogV2.confirm({
    window: { title: "MUTANT_CHARGEN.Check.CreateTitle" },
    content: `<p>${game.i18n.format("MUTANT_CHARGEN.Check.CreateText", { count: genericItems(missing).length })}</p>`,
    rejectClose: false
  });
  if (!confirmed) return false;
  const created = await createGenericItems(missing);
  ui.notifications.info(game.i18n.format("MUTANT_CHARGEN.Check.Created", { count: created.length }));
  return true;
}

/** The button of the role page: create the missing Items and open the roles that now have everything. */
export async function completeItems() {
  if (!game.user.isGM) return;
  let results = await checkItems();
  if (genericItems(missingOf(results)).length) {
    if (!await confirmGenericItems(results)) return;
    results = await checkItems();
  }
  await saveCompleteLines(results);
}

/** The report of checkItems: what wasn't found and, if asked, what was. */
export class ItemCheck extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: `${MODULE_ID}-check`,
    classes: [`${MODULE_ID}-wizard`],
    window: { title: "MUTANT_CHARGEN.Check.Title", icon: "fa-solid fa-list-check", resizable: true },
    position: { width: 720, height: 720 },
    actions: {
      again: ItemCheck.#onAgain,
      showAll: ItemCheck.#onShowAll,
      copy: ItemCheck.#onCopy,
      createGeneric: ItemCheck.#onCreateGeneric,
      useItem: ItemCheck.#onUseItem,
      undoItem: ItemCheck.#onUndoItem,
      openItem: ItemCheck.#onOpenItem
    }
  };

  static PARTS = {
    main: { template: `modules/${MODULE_ID}/templates/check.hbs` }
  };

  /** Whether the Items that were found are listed too. */
  all = false;

  #results = null;

  async _prepareContext() {
    if (!this.#results) {
      this.#results = await checkItems();
      await saveCompleteLines(this.#results);
    }
    const results = this.#results;
    return {
      all: this.all,
      summary: game.i18n.format("MUTANT_CHARGEN.Check.Summary", {
        found: results.filter((result) => result.match).length,
        total: results.length
      }),
      complete: results.every((result) => result.match),
      canChoose: game.user.isGM && this.#missing.length > 0,
      icons: buttonIcons(),
      generic: game.user.isGM ? genericItems(this.#missing).length : 0,
      lines: LINES.map((line) => this.#lineContext(line)).filter((line) => line.groups.length)
    };
  }

  get #missing() {
    return missingOf(this.#results);
  }

  #lineContext(line) {
    const results = this.#results.filter((result) => result.line === line);
    const shown = results.filter((result) => this.all || !result.match || result.match.chosen);
    const isGM = game.user.isGM;
    return {
      label: i18n(`Lines.${line}`),
      icon: iconStyle("lines", line),
      inactive: !lineModule(line),
      found: results.filter((result) => result.match).length,
      total: results.length,
      groups: Object.keys(CATEGORIES).map((category) => ({
        label: i18n(`Check.Categories.${category}`),
        rows: shown.filter((result) => result.category === category).map((result) => ({
          index: this.#results.indexOf(result),
          canUndo: isGM && result.match?.chosen,
          name: result.names.join(" / "),
          roles: result.roles.map((role) => i18n(`Roles.${role}`)).join(", "),
          match: result.match,
          similar: result.similar.map((entry) => ({
            ...entry, canUse: isGM && CATEGORIES[category].types.includes(entry.type)
          }))
        }))
      })).filter((group) => group.rows.length)
    };
  }

  /** The GM can drop an Item on a row, to use it for that name. */
  _onRender(context, options) {
    super._onRender(context, options);
    if (!game.user.isGM) return;
    for (const row of this.element.querySelectorAll("[data-index]")) {
      row.addEventListener("dragover", (event) => {
        event.preventDefault();
        row.classList.add("dropping");
      });
      row.addEventListener("dragleave", (event) => {
        if (!row.contains(event.relatedTarget)) row.classList.remove("dropping");
      });
      row.addEventListener("drop", (event) => {
        event.preventDefault();
        row.classList.remove("dropping");
        const { type, uuid } = foundry.applications.ux.TextEditor.implementation.getDragEventData(event);
        if (type === "Item") this.#choose(row, uuid);
      });
    }
  }

  /** Use an Item of the world or of a compendium for the name of a row. */
  async #choose(row, uuid) {
    const result = this.#results[row.dataset.index];
    const entry = (await allItems()).find((other) => other.uuid === uuid);
    const { types } = CATEGORIES[result.category];
    if (!entry || !types.includes(entry.type)) {
      const key = entry ? "WrongType" : "WrongPlace";
      ui.notifications.warn(game.i18n.format(`MUTANT_CHARGEN.Check.${key}`, { types: types.join(", ") }));
      return;
    }
    await chooseItem(result, uuid);
    this.#results = null;
    this.render();
  }

  static #onUseItem(_event, target) {
    if (game.user.isGM) this.#choose(target.closest("[data-index]"), target.dataset.uuid);
  }

  static async #onUndoItem(_event, target) {
    if (!game.user.isGM) return;
    await chooseItem(this.#results[target.closest("[data-index]").dataset.index], null);
    this.#results = null;
    this.render();
  }

  /** The missing Items as plain text, to paste in a message. */
  #report() {
    return this.#missing.map((result) => {
      const where = `${i18n(`Lines.${result.line}`)} > ${i18n(`Check.Categories.${result.category}`)}`;
      const similar = result.similar.map((entry) => `${entry.name} [${entry.type}, ${entry.source}]`).join("; ");
      return `${where}: ${result.names.join(" / ")}${similar ? ` (${i18n("Check.Similar")}: ${similar})` : ""}`;
    }).join("\n");
  }

  static #onAgain() {
    this.#results = null;
    this.render();
  }

  static #onShowAll() {
    this.all = !this.all;
    this.render();
  }

  static async #onCopy() {
    await game.clipboard.copyPlainText(this.#report());
    ui.notifications.info(i18n("Check.Copied"));
  }

  static async #onCreateGeneric(_event, target) {
    if (!game.user.isGM) return;
    target.disabled = true;
    if (await confirmGenericItems(this.#results)) this.#results = null;
    this.render();
  }

  static async #onOpenItem(_event, target) {
    const item = await fromUuid(target.dataset.uuid);
    item?.sheet.render({ force: true });
  }
}

/** Open the report. Exposed in the module API for macros. */
export function openCheck() {
  return new ItemCheck().render({ force: true });
}
