import { MODULE_ID, SYSTEM_ID, i18n, log } from "./constants.js";
import { ATTRIBUTES, CHASSIS_PARTS, CHASSIS_SLOTS, HOUSES, ROBOT_ATTRIBUTES, chassisTotals } from "./data.js";
import { AMMO_NAMES } from "./gear.js";
import { SYSTEM_ATTRIBUTES, genericItem } from "./generic.js";
import { DUMMY_MODULE, STARTING_ENERGY } from "./powers.js";
import { skillsFor } from "./skills.js";
import { KINDS } from "./steps.js";

/**
 * The last step: turns the wizard's answers into an Actor of the Mutant: Year Zero system (14.0.4, module/data-model.js).
 * What was chosen is read from the blocks of every page (pages.js), so only what still counts gets to the sheet:
 * a psionic's old contacts, or the gear of another role, aren't on any page anymore.
 */

/** The game line whose book has each kind's basic skills. */
const KIND_LINES = { mutant: "core", animal: "genlab", robot: "mechatron", human: "elysium" };

/** The supplies with a field of their own on the sheet. Ammunition is an Item, and credits go to the notes. */
const RESOURCES = ["bullets", "grub", "water"];

const escapeHTML = (text) => Handlebars.escapeExpression(text);

/** Free text as HTML, one paragraph for each line. */
const paragraphs = (text) => (text ?? "").split("\n").filter((line) => line.trim())
  .map((line) => `<p>${escapeHTML(line)}</p>`).join("");

/* -------------------------------------------- */
/*  Items                                       */
/* -------------------------------------------- */

/**
 * The data of one Item for the sheet: a copy of the player's own Item, or a generic one if it wasn't found.
 * @param {string|null} uuid
 * @param {object} expected  { category, line, names, skillKey?, attribute? }
 * @param {string} kind      the system gives every skill, talent and ability the creatureType of its owner
 */
async function itemCopy(uuid, expected, kind) {
  const item = uuid && await fromUuid(uuid);
  let data;
  if (item) {
    const { name, type, img, system, effects = [] } = item.toObject();
    data = { name, type, img, system, effects, _stats: { compendiumSource: item.uuid } };
  } else {
    data = genericItem(expected);
  }
  if (["skill", "talent", "ability"].includes(data.type)) data.system.creatureType = kind;
  return data;
}

/** The thirteen skills with their levels. The system only adds the basic ones that are missing. */
function skillItems(wizard) {
  const { role, kind, data, finder } = wizard;
  return Promise.all(skillsFor(role.id, kind).map(async ({ key, name, attribute, specialist }) => {
    const line = specialist ? role.line : KIND_LINES[kind];
    const uuid = await finder.skill(key, line);
    const item = await itemCopy(uuid, { category: "skill", line, names: [name], skillKey: key, attribute }, kind);
    Object.assign(item.system, { value: data.skills[key], skillKey: key, coreSkill: specialist ? "" : "true" });
    return item;
  }));
}

/** The three chassis parts. A generic one has no numbers: it gets the ones the attributes were calculated with. */
function chassisItems({ data, finder }) {
  return Promise.all(CHASSIS_SLOTS.map(async (slot) => {
    const part = CHASSIS_PARTS[slot].find((other) => other.id === data.chassis[slot]);
    const { uuid } = await finder.find(part.name, "chassis", "mechatron");
    const item = await itemCopy(uuid, { category: "chassis", line: "mechatron", names: [part.name] }, "robot");
    const numbers = { modules: part.modules, armor: part.armor };
    for (const key of ROBOT_ATTRIBUTES) numbers[SYSTEM_ATTRIBUTES[key]] = part[key];
    if (!Object.keys(numbers).some((key) => item.system[key])) Object.assign(item.system, numbers);
    Object.assign(item.system, { location: slot, equipped: true });
    return item;
  }));
}

/** What was picked, rolled or given on the pages. */
async function pageItems(wizard, blocks) {
  const items = [];
  for (const { category, line, key, cards } of blocks.filter((block) => block.isItems)) {
    for (const { uuid, fixed, selected, entry } of cards) {
      if (!fixed && !selected) continue;
      // Ammunition: ammoItems() adds it, with the number that was rolled.
      if (entry.loose) continue;
      const item = await itemCopy(uuid, { category, line, names: entry.names }, wizard.kind);
      if (entry.amount) item.system.quantity = entry.amount;
      if (key === "dummyModule") {
        // It only pretends to be that module (Mechatron p. 67).
        item.name = `${item.name} (${DUMMY_MODULE})`;
        Object.assign(item.system, { modifiers: {}, gearModifiers: {} });
      }
      items.push(item);
    }
  }
  return items;
}

/** The arrows or rockets, as one Item with its quantity. */
function ammoItems({ role, kind, finder }, supplies) {
  return Promise.all(Object.keys(AMMO_NAMES).filter((ammo) => supplies[ammo]).map(async (ammo) => {
    const names = AMMO_NAMES[ammo];
    const { uuid } = await finder.find(names, "gear", role.line);
    const item = await itemCopy(uuid, { category: "gear", line: role.line, names }, kind);
    item.system.quantity = supplies[ammo];
    return item;
  }));
}

/* -------------------------------------------- */
/*  The sheet                                   */
/* -------------------------------------------- */

/** The four scores, under the system's names. A second mutation takes one point. */
function attributes({ kind, data }, hasCost) {
  const scores = kind === "robot" ? chassisTotals(data.chassis) : data.attributes;
  const entries = (kind === "robot" ? ROBOT_ATTRIBUTES : ATTRIBUTES[kind]).map((key) => {
    const value = scores[key] - (hasCost && data.mutationCost === key ? 1 : 0);
    return [SYSTEM_ATTRIBUTES[key] ?? key, { value, max: value }];
  });
  return Object.fromEntries(entries);
}

/** Mutation, Feral, Energy or Influence Points at the start. */
function resourcePoints(wizard, hasCost) {
  const { kind, data } = wizard;
  if (kind === "robot") return STARTING_ENERGY;
  if (kind === "mutant") return hasCost ? 2 : 1;
  if (kind === "animal") return wizard.isTainted ? 1 : 2;
  if (wizard.isPsionic) return 0;
  return Math.max(0, Number.parseInt(data.influence, 10) || 0);
}

/** What has no field on the sheet, as "Name: text" lines. */
function notes(wizard, supplies) {
  const { kind, data } = wizard;
  const line = (label, text) => {
    const value = String(text ?? "").trim();
    return value && `<p><strong>${escapeHTML(label)}:</strong> ${escapeHTML(value).replaceAll("\n", "<br>")}</p>`;
  };
  const lines = [line(i18n("Gear.credits"), supplies.credits)];
  // The sheet has one counter: an animal's is Feral Points, a human's is Influence Points.
  if (wizard.isPsionic || wizard.isTainted) lines.push(line(i18n("Create.MutationPoints"), 1));
  if (kind === "mutant") lines.push(line(i18n("Ark.Name"), data.ark), line(i18n("Ark.Notes"), data.arkNotes));
  if (kind === "human") {
    const patrol = [data.patrolShift, data.patrolNumber].filter(Boolean).join("-");
    const nickname = data.patrolNickname?.trim();
    lines.push(
      line(i18n("Steps.patrol"), patrol && nickname ? `${patrol} (${nickname})` : patrol || nickname),
      line(i18n("PatrolLeader.Name"), data.patrolLeader)
    );
  }
  return lines.filter(Boolean).join("");
}

/** The other player characters: one line each on the sheet. */
function party({ data }) {
  return (data.party ?? [])
    .map(({ name, text, buddy }) => ({ value: [name.trim(), text.trim()].filter(Boolean).join(": "), isBuddy: !!buddy }))
    .filter(({ value }) => value);
}

/** The creature: House, animal type or personality. A mutant has none. */
function specificType({ kind, data }) {
  if (kind === "human") return i18n(`Houses.${data.house}.Name`);
  if (kind === "animal") return i18n(`AnimalTypes.${data.animalType}.Name`);
  return kind === "robot" ? data.personality ?? "" : "";
}

/**
 * Everything to create the Actor.
 * @param {CharacterWizard} wizard
 * @param {{[stepId: string]: object[]}} steps  the blocks of every step
 */
export async function actorData(wizard, steps) {
  const { role, kind, data } = wizard;
  const blocks = Object.values(steps).flat();
  const hasCost = blocks.some((block) => block.field === "mutationCost");
  const supplies = Object.fromEntries(blocks.flatMap((block) => (block.isRolls ? block.rows : []))
    .filter((row) => row.supply).map((row) => [row.supply, row.value]));
  const others = party(wizard);

  const system = {
    creatureType: kind,
    role: i18n(`Roles.${role.id}`),
    specificType: specificType(wizard),
    rank: String(blocks.find((block) => block.isSum)?.total ?? ""),
    age: data.age ? i18n(`Ages.${data.age}.Name`) : "",
    attributes: attributes(wizard, hasCost),
    resources: Object.fromEntries(RESOURCES.map((id) => [id, { value: supplies[id] ?? 0 }])),
    resource_points: { value: resourcePoints(wizard, hasCost) },
    description: paragraphs(data.appearance),
    notes: notes(wizard, supplies),
    hate: data.hate ?? "",
    protect: data.protect ?? "",
    dream: data.dream ?? "",
    myHome: (kind === "human" ? data.home : data.den) ?? ""
  };
  if (others.length) system.party = others;
  if (kind === "human") system.houseAttribute = HOUSES.find((house) => house.id === data.house).attribute;

  return {
    name: wizard.fullName,
    type: kind,
    system,
    prototypeToken: { actorLink: true },
    items: [
      ...await skillItems(wizard),
      ...await pageItems(wizard, blocks),
      ...await ammoItems(wizard, supplies),
      ...(kind === "robot" ? await chassisItems(wizard) : [])
    ]
  };
}

/* -------------------------------------------- */
/*  Creating it                                 */
/* -------------------------------------------- */

const SOCKET = `module.${MODULE_ID}`;

/** How long a player waits for the GM's Foundry, in milliseconds. */
const TIMEOUT = 20000;

/** Requests of this user that the GM hasn't answered yet: id -> function(answer). */
const waiting = new Map();

/**
 * Create the Actor. A player who isn't allowed to create Actors asks the GM's Foundry to do it.
 * The player gets it as their character, if they had none.
 * @returns {Promise<Actor|null>}
 */
export async function createCharacter(data) {
  let actor;
  if (game.user.can("ACTOR_CREATE")) actor = await Actor.implementation.create(data);
  else if (game.users.activeGM) actor = await askGM(data);
  else {
    ui.notifications.warn(i18n("Create.NeedsGM"), { permanent: true });
    return null;
  }
  if (actor && !game.user.isGM && !game.user.character) {
    // The character exists by now, so a failure here must not look like one of the creation.
    await game.user.update({ character: actor.id }).catch((error) => log("Could not assign the character", error));
  }
  return actor ?? null;
}

async function askGM(data) {
  const id = foundry.utils.randomID();
  const answer = new Promise((resolve, reject) => {
    waiting.set(id, resolve);
    setTimeout(() => reject(new Error("The GM's Foundry did not answer")), TIMEOUT);
  });
  game.socket.emit(SOCKET, { action: "create", id, userId: game.user.id, data });
  try {
    const { uuid } = await answer;
    if (!uuid) throw new Error("The GM's Foundry could not create the character");
    return await fromUuid(uuid);
  } finally {
    waiting.delete(id);
  }
}

/** On the GM's side: create a character for a player, who becomes its owner. Only what actorData() makes is accepted. */
async function createForPlayer({ id, userId, data }) {
  const user = game.users.get(userId);
  let uuid = null;
  try {
    const { name, type, system, prototypeToken, items } = data;
    if (user && KINDS.includes(type)) {
      const ownership = { [user.id]: CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER };
      const actor = await Actor.implementation.create({ name, type, system, prototypeToken, items, ownership });
      uuid = actor?.uuid ?? null;
    }
  } catch (error) {
    console.error(`${MODULE_ID} | Could not create the character of ${user?.name}`, error);
  }
  game.socket.emit(SOCKET, { action: "created", id, uuid });
}

/** Listen to the other users. Called when Foundry is ready. */
export function registerSocket() {
  if (game.system.id !== SYSTEM_ID) return;
  game.socket.on(SOCKET, (message) => {
    if (message.action === "create" && game.users.activeGM?.isSelf) createForPlayer(message);
    else if (message.action === "created") waiting.get(message.id)?.(message);
  });
}
