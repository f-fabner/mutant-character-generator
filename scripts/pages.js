import { i18n } from "./constants.js";
import { ATTRIBUTES, HOUSES, chassisTotals } from "./data.js";
import { formulaLabel, rollOnTable, rollToChat } from "./dice.js";
import { gearFor } from "./gear.js";
import { iconStyle } from "./icons.js";
import {
  ALL_MUTATIONS, ANIMAL_POWER_COUNT, ARTIFACTS, BIOMECHATRONIC, CONTACTS, CONTACT_COUNT, DUMMY_MODULE, IMPLANTS, MODULES,
  MUTATIONS, PSIONIC_MUTATIONS, PSIONIC_NUMBERS, STARTING_ENERGY, TAINTED_POWER_COUNT, powersFor
} from "./powers.js";
import { hierarchyParts, rankParts, reputationParts, total } from "./standing.js";
import { KINDS } from "./steps.js";
import { personalityIdeas, roleIdeas } from "./story.js";
import { ROLE_TALENTS } from "./talents.js";

/**
 * The steps from the talent onwards. Each page is a function that gets the wizard and returns its blocks, top to bottom.
 * The template draws each kind of block, and the wizard handles their clicks, so a page only says what is on it:
 * - note:   a line of text
 * - toggle: pick one value for a field of wizard.data
 * - rolls:  dice to roll once, kept in wizard.data.rolls[key]
 * - items:  cards of Items to pick from, kept in wizard.data.picks[key] (ids: the first name of each thing)
 * - text:   free text in a field of wizard.data, with suggestions to click
 * - party:  the other player characters
 * - sum:    a score and where it comes from
 * actor.js reads the same blocks to make the sheet: "supply" of the rolls, "category", "line" and "entry" of the items.
 */

/** A localized text with values, inside MUTANT_CHARGEN. */
const format = (key, values) => game.i18n.format(`MUTANT_CHARGEN.${key}`, values);

const note = (text, strong = false) => ({ isNote: true, text, strong });

/** A text as the search of existing characters compares it: small letters, without accents. */
export const searchText = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/** Options with a longer label than this are listed one per line. */
const LONG_LABEL = 18;

const signed = (value) => (value < 0 ? `−${-value}` : `+${value}`);

/** Lists longer than this show only the names, with a button to unfold each text. */
const UNFOLDED_LIST = 4;

/** The name shown in the chat for this character's rolls. */
const alias = (wizard) => wizard.fullName || i18n(`Roles.${wizard.role.id}`);

/* -------------------------------------------- */
/*  Blocks                                      */
/* -------------------------------------------- */

/**
 * @param {string} field    field of wizard.data
 * @param {{value: string, label: string}[]} options
 * @param {string} [fallback]  the value until the player picks one. Without it, an answer is required.
 * @param {boolean} [locked]   the value can't change anymore
 */
function toggle(wizard, field, label, options, fallback, locked = false) {
  const current = wizard.data[field] ?? fallback;
  return {
    isToggle: true,
    field,
    label,
    locked,
    layout: options.some((option) => option.label.length > LONG_LABEL) ? "list" : options.length > 2 ? "grid" : "line",
    missing: current === undefined && "Pages.ChooseOption",
    options: options.map((option) => ({ ...option, selected: option.value === current, locked }))
  };
}

const yesNo = (wizard, field, label) => toggle(wizard, field, label, [
  { value: "no", label: i18n("Pages.No") },
  { value: "yes", label: i18n("Pages.Yes") }
], "no");

/** A block of dice. Only the GM can roll again, unless a row says so. */
function rolls(rows) {
  // Amounts fixed by the book have nothing to roll.
  const task = rows.some((row) => row.roll);
  return {
    isRolls: true,
    task,
    title: i18n(task ? "Rolls.Title" : "Gear.Included"),
    missing: rows.some((row) => !row.done && !row.optional) && "Rolls.Missing",
    rows
  };
}

/** One amount of a supply (bullets, grub, arrows...): rolled on the player's click, or fixed by the book. */
function amountRow(wizard, key, supply, formula) {
  const label = i18n(`Gear.${supply}`);
  const icon = iconStyle("gear", supply);
  if (typeof formula === "number") return { supply, label, icon, value: formula, done: true };
  const result = wizard.data.rolls[key];
  return {
    key,
    supply,
    label,
    icon,
    formula: formulaLabel(formula),
    value: result?.total,
    done: !!result,
    canReroll: !!result && game.user.isGM,
    roll: async () => ({ total: await rollToChat(formula, { label, alias: alias(wizard) }) })
  };
}

/** One random entry of a table, without repeating "exclude". */
function tableRow(wizard, { key, label, icon, dice, table, size, exclude = [], optional }) {
  const result = wizard.data.rolls[key];
  return {
    key,
    label,
    icon,
    formula: dice.toUpperCase(),
    value: result && `${result.id} (${result.total})`,
    done: !!result,
    optional,
    canReroll: !!result && game.user.isGM,
    canClear: !!result && optional && game.user.isGM,
    roll: () => rollOnTable(dice, table, { size, exclude, label, alias: alias(wizard) })
  };
}

/**
 * Cards of Items.
 * @param {object} options
 * @param {string} options.key       where the choice is kept
 * @param {string} options.category  key of CATEGORIES in items.js
 * @param {(string|string[]|object)[]} options.names  names, or items of gear.js
 * @param {number} [options.limit]   how many to pick. Without it they are all the character's, nothing to choose.
 */
async function items(wizard, { key, category, names, limit, title, line = wizard.role.line, missing = "Items.Missing" }) {
  const entries = names.map((entry) => (entry.names ? entry : { names: [entry].flat() }));
  const found = await Promise.all(entries.map((entry) => wizard.finder.find(entry.names, category, line)));
  const picks = (wizard.data.picks[key] ?? []).filter((id) => found.some((item) => item.id === id)).slice(0, limit);
  if (key && limit) wizard.data.picks[key] = picks;
  const lost = found.filter((item) => !item.uuid).map((item) => item.name);
  const folded = found.length > UNFOLDED_LIST;
  return {
    isItems: true,
    category,
    line,
    key,
    task: !!limit,
    title: title ?? (limit ? format(limit > 1 ? "Gear.ChooseMany" : "Gear.ChooseOne", { count: limit }) : ""),
    limit,
    counter: limit > 1 && format("Items.Counter", { picked: picks.length, total: limit }),
    missing: !!limit && picks.length < limit && missing,
    lost: lost.length > 0 && format("Items.NotFound", { names: lost.join(", ") }),
    cards: found.map((item, index) => {
      const selected = picks.includes(item.id);
      const unfolded = !folded || wizard.unfolded.has(item.id);
      return {
        ...item,
        entry: entries[index],
        key,
        icon: iconStyle("lines", wizard.role.line),
        fixed: !limit,
        selected,
        full: !!limit && limit > 1 && !selected && picks.length >= limit,
        detail: itemDetail(entries[index]),
        canUnfold: folded && !!item.description,
        unfolded,
        description: unfolded ? item.description : ""
      };
    })
  };
}

/** "×2", "D6", "with D6 arrows". */
function itemDetail({ amount, ammo, quantity, loose }) {
  if (amount) return `×${amount}`;
  if (loose) return formulaLabel(quantity);
  if (!ammo) return "";
  return format("Gear.With", { ammo: `${formulaLabel(quantity)} ${i18n(`Gear.Ammo.${ammo}`)}` });
}

/** Free text. Never required: the book lets the player come back to it. */
function text(wizard, field, { title, hint, placeholder = "", lines = 3, suggestions = [], single = false }) {
  return { isText: true, field, title, hint, placeholder, lines, suggestions, single, value: wizard.data[field] ?? "" };
}

/** A score and its parts. */
function sum(wizard, parts, title) {
  const { role, data } = wizard;
  const labels = {
    age: () => i18n(`Ages.${data.age}.Name`),
    role: () => i18n(`Roles.${role.id}`),
    tainted: () => i18n("AnimalPowers.TaintedName"),
    psionic: () => i18n("Contacts.PsionicName"),
    secondaryFunction: (part) => part.name
  };
  return {
    isSum: true,
    title,
    total: total(parts),
    parts: parts.map((part, index) => ({ label: labels[part.source](part), value: index ? signed(part.value) : part.value }))
  };
}

/* -------------------------------------------- */
/*  Pages                                       */
/* -------------------------------------------- */

/** Where the choice of talent (or secondary function) is kept: one per role, so a role change asks again. */
const talentKey = (wizard) => `talent:${wizard.role.id}`;
const chosenTalent = (wizard) => wizard.data.picks[talentKey(wizard)]?.[0];

/** Talent, or secondary function for a robot: one of the three of the role. Biomechatronic comes with an implant. */
async function talentPage(wizard) {
  const robot = wizard.kind === "robot";
  const role = i18n(`Roles.${wizard.role.id}`);
  const blocks = [
    note(format(robot ? "Talent.RobotHint" : "Talent.Hint", { role })),
    await items(wizard, {
      key: talentKey(wizard), category: "talent", names: ROLE_TALENTS[wizard.role.id], limit: 1,
      missing: robot ? "Talent.RobotMissing" : "Talent.Missing"
    })
  ];
  if (chosenTalent(wizard) === BIOMECHATRONIC) {
    blocks.push(await items(wizard, {
      key: "implant", category: "implant", names: IMPLANTS, limit: 1, title: i18n("Talent.Implant"), missing: "Talent.ImplantMissing"
    }));
  }
  return blocks;
}

/** Every mutation: the ones of the books, and any other among the player's Items. */
async function allMutations(wizard) {
  const others = await wizard.finder.others(ALL_MUTATIONS, "mutation");
  return [...ALL_MUTATIONS, ...others].sort((a, b) => String(a).localeCompare(String(b)));
}

/**
 * How a character can get its mutation. "choose" has no dice: the player picks from the whole list.
 * Each one returns the table to roll on.
 */
const MUTATION_METHODS = {
  core: () => ({ dice: "d66", table: MUTATIONS }),
  all: async (wizard) => {
    const table = await allMutations(wizard);
    return { dice: "d666", table, size: Math.floor(216 / table.length) };
  },
  psionic: () => ({ dice: "d66", table: PSIONIC_MUTATIONS, size: PSIONIC_NUMBERS }),
  choose: null
};

/**
 * The mutation: how to get it, the dice or the list, and the Items of what came out.
 * @param {object} options
 * @param {string} options.key          where the result is kept, in data.rolls or data.picks
 * @param {string[]} options.methods    keys of MUTATION_METHODS, the first is the default
 * @param {boolean} [options.second]    a second mutation is possible, for a point of an attribute
 */
async function mutationBlocks(wizard, { key, methods, second }) {
  const { rolls: rolled, picks, attributes = {} } = wizard.data;
  const field = `${key}Method`;
  // Another kind of character may have had more methods.
  if (!methods.includes(wizard.data[field])) wizard.data[field] = methods[0];
  const method = wizard.data[field];
  // Once rolled, the result stays: only the GM can look for another one.
  const locked = !!rolled[key] && !game.user.isGM;
  const blocks = [toggle(wizard, field, i18n("Mutation.Method"), methods.map((value) => ({
    value, label: i18n(`Mutation.Methods.${value}`)
  })), undefined, locked)];
  const secondKey = `${key}2`;
  const choosing = method === "choose";
  let count = 1;

  if (choosing) {
    if (second) blocks.push(yesNo(wizard, secondKey, i18n("Mutation.ChooseSecond")));
    if (second && wizard.data[secondKey] === "yes") count = 2;
    const names = methods.includes("core") ? await allMutations(wizard) : PSIONIC_MUTATIONS;
    blocks.push(note(i18n("Mutation.ChooseHint")));
    blocks.push(await items(wizard, { key, category: "mutation", names, limit: count }));
  } else {
    const table = await MUTATION_METHODS[method](wizard);
    const row = (options) => tableRow(wizard, {
      label: i18n("Mutation.Roll"), icon: iconStyle("ui", "mutation"), ...table, ...options
    });
    const rows = [row({ key, exclude: [rolled[secondKey]?.id].filter(Boolean) })];
    if (second && rolled[key]) {
      rows.push(row({ key: secondKey, label: i18n("Mutation.RollSecond"), exclude: [rolled[key].id], optional: true }));
      if (rolled[secondKey]) count = 2;
    }
    blocks.push(rolls(rows));
    const names = rows.map((r) => rolled[r.key]?.id).filter(Boolean);
    if (names.length) blocks.push(await items(wizard, { category: "mutation", names: names.map(mutationNames) }));
  }

  if (count === 2) {
    const cost = toggle(wizard, "mutationCost", i18n("Mutation.Cost"), ATTRIBUTES.mutant.map((id) => ({
      value: id,
      label: `${i18n(`Attributes.${id}`)} ${attributes[id]} → ${attributes[id] - 1}`
    })));
    blocks.splice(2, 0, cost);
  }
  const ready = choosing ? picks[key].length : rolled[key];
  if (second && ready) blocks.push(note(format("Mutation.Points", { points: count }), true));
  return blocks;
}

/** Every name of a mutation, from its first one. */
const mutationNames = (id) => [ALL_MUTATIONS.find((entry) => [entry].flat()[0] === id) ?? id].flat();

/** One random mutation, and a second one if the player gives up a point of an attribute (core book p. 19). */
async function mutationPage(wizard) {
  return [
    note(i18n("Mutation.Hint")),
    ...await mutationBlocks(wizard, { key: "mutation", methods: ["core", "all", "psionic", "choose"], second: true })
  ];
}

/** Two powers of the animal type. A tainted animal has one, and a random mutation (Genlab Alpha p. 20-21). */
async function animalPowersPage(wizard) {
  const { animalType } = wizard.data;
  const limit = wizard.isTainted ? TAINTED_POWER_COUNT : ANIMAL_POWER_COUNT;
  const blocks = [
    note(format("AnimalPowers.Hint", { type: i18n(`AnimalTypes.${animalType}.Name`), count: limit })),
    yesNo(wizard, "tainted", i18n("AnimalPowers.Tainted")),
    await items(wizard, { key: `powers:${animalType}`, category: "animalPower", names: powersFor(animalType), limit })
  ];
  if (wizard.isTainted) blocks.push(...await mutationBlocks(wizard, { key: "mutation", methods: ["core", "all", "choose"] }));
  blocks.push(note(i18n(wizard.isTainted ? "AnimalPowers.TaintedPoints" : "AnimalPowers.Points"), true));
  return blocks;
}

/** One to three contacts, by age. A psionic has none, and a random mental mutation instead (Elysium p. 19-20). */
async function contactsPage(wizard) {
  const limit = CONTACT_COUNT[wizard.data.age];
  const blocks = [
    note(format("Contacts.Hint", { count: limit, age: i18n(`Ages.${wizard.data.age}.Name`) })),
    yesNo(wizard, "psionic", i18n("Contacts.Psionic"))
  ];
  if (wizard.isPsionic) {
    blocks.push(...await mutationBlocks(wizard, { key: "psionicMutation", methods: ["psionic", "choose"] }));
    blocks.push(note(format("Mutation.Points", { points: 1 }), true));
    return blocks;
  }
  const house = HOUSES.find((h) => h.id === wizard.data.house);
  blocks.push(
    await items(wizard, { key: "contacts", category: "contact", names: CONTACTS, limit }),
    text(wizard, "influence", {
      title: i18n("Contacts.Influence"),
      hint: format("Contacts.InfluenceHint", { house: i18n(`Houses.${house.id}.Name`) }),
      placeholder: "0-10",
      single: true
    })
  );
  return blocks;
}

/** As many modules as the chassis parts have slots (Mechatron p. 21), plus the fake one of the Dummy Module function. */
async function modulesPage(wizard) {
  const slots = chassisTotals(wizard.data.chassis ?? {}).modules;
  const blocks = [note(format("Modules.Hint", { count: slots }))];
  if (slots) {
    blocks.push(await items(wizard, { key: "modules", category: "module", names: MODULES, limit: slots }));
  }
  if (chosenTalent(wizard) === DUMMY_MODULE) {
    blocks.push(await items(wizard, { key: "dummyModule", category: "module", names: MODULES, limit: 1, title: i18n("Modules.Dummy") }));
  }
  blocks.push(note(format("Modules.Energy", { points: STARTING_ENERGY }), true));
  return blocks;
}

function rankPage(wizard) {
  const { data, role, isTainted } = wizard;
  return [note(i18n("Rank.Hint")), sum(wizard, rankParts({ age: data.age, role: role.id, tainted: isTainted }), i18n("Steps.rank"))];
}

function reputationPage(wizard) {
  const { data, role, isPsionic } = wizard;
  return [
    note(i18n("Reputation.Hint")),
    sum(wizard, reputationParts({ age: data.age, role: role.id, psionic: isPsionic }), i18n("Steps.reputation"))
  ];
}

function hierarchyPage(wizard) {
  const parts = hierarchyParts({ role: wizard.role.id, secondaryFunction: chosenTalent(wizard) });
  return [note(i18n("Hierarchy.Hint")), sum(wizard, parts, i18n("Steps.hierarchy"))];
}

/** The player characters of the world, by name, except the ones already in the list. The folder tells the groups apart. */
function existingPcs(known) {
  return game.actors.filter((actor) => actor.hasPlayerOwner && KINDS.includes(actor.type) && !known.includes(actor.name))
    .map(({ name, folder }) => ({ name, folder: folder?.name ?? "", search: searchText(`${name} ${folder?.name ?? ""}`) }))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}

/** One sentence for each other player character, the buddy, and two NPCs. */
function relationshipsPage(wizard) {
  const story = (list) => roleIdeas(wizard.role.id, list);
  const party = (wizard.data.party ??= [{ name: "", text: "", buddy: true }]);
  const known = party.map((pc) => pc.name.trim());
  const animal = wizard.kind === "animal";
  return [
    note(i18n("Relationships.Hint")),
    {
      isParty: true,
      rows: party.map((pc, index) => ({ ...pc, index })),
      picking: wizard.pickingPc,
      known: wizard.pickingPc ? existingPcs(known) : [],
      suggestions: story("pcs")
    },
    text(wizard, "hate", {
      title: i18n(animal ? "Relationships.Rival" : "Relationships.Hate"), lines: 2, suggestions: story("hate"),
      placeholder: i18n("Relationships.NpcPlaceholder")
    }),
    text(wizard, "protect", {
      title: i18n("Relationships.Protect"), lines: 2, suggestions: story("protect"), placeholder: i18n("Relationships.NpcPlaceholder")
    })
  ];
}

const dreamPage = (wizard) => [
  text(wizard, "dream", { hint: i18n("Dream.Hint"), suggestions: roleIdeas(wizard.role.id, "dreams") })
];

const personalityPage = (wizard) => [
  text(wizard, "personality", { hint: i18n("Personality.Hint"), suggestions: personalityIdeas(), single: true })
];

/** Starting gear of the role: dice for the supplies, weapons to choose, and what comes with the role. */
async function gearPage(wizard) {
  const { role, data } = wizard;
  const key = (id) => `gear:${role.id}:${id}`;
  const enclave = role.line === "elysium";
  const zone = enclave && data.origin === "zone";
  const line = zone ? "core" : role.line;
  const gear = gearFor(role.id, zone);
  const blocks = [note(format("Gear.Hint", { role: i18n(`Roles.${role.id}`) }))];
  if (enclave) {
    blocks.push(toggle(wizard, "origin", i18n("Gear.Origin"), ["enclave", "zone"].map((value) => ({
      value, label: i18n(`Gear.Origins.${value}`)
    })), "enclave"));
  }

  const supplies = ["bullets", "grub", "water", "credits"].filter((id) => gear[id])
    .map((id) => amountRow(wizard, key(id), id, gear[id]));
  if (supplies.length) blocks.push(rolls(supplies));

  const owned = [...gear.items];
  for (const [index, { pick, options }] of gear.choices.entries()) {
    const choice = key(`${zone ? "zone" : "start"}${index}`);
    blocks.push(await items(wizard, {
      key: choice, category: "gear", names: options, limit: pick, line,
      title: format(pick > 1 ? "Gear.ChooseMany" : "Gear.ChooseOne", { count: pick })
    }));
    owned.push(...options.filter((option) => data.picks[choice].includes(option.id)));
  }
  const ammo = owned.filter((item) => item.ammo)
    .map((item) => amountRow(wizard, key(item.ammo), item.ammo, item.quantity));
  if (ammo.length) blocks.push(rolls(ammo));

  if (gear.artifact) {
    const table = ARTIFACTS[gear.artifact];
    const core = gear.artifact === "core";
    const row = tableRow(wizard, {
      key: key("artifact"), label: i18n("Gear.Artifact"), icon: iconStyle("gear", "artifact"), table,
      dice: core ? "d666" : "d66", size: core ? 4 : 1
    });
    blocks.push(rolls([row]));
    const result = data.rolls[key("artifact")];
    const names = result && table.find((entry) => [entry].flat()[0] === result.id);
    if (names) blocks.push(await items(wizard, { category: "artifact", names: [names], line: gear.artifact }));
  }

  if (gear.items.length) {
    blocks.push(await items(wizard, { category: "gear", names: gear.items, line, title: i18n("Gear.Included") }));
  }
  if (blocks.length === 1) blocks.push(note(i18n("Gear.Nothing"), true));
  if (gear.bullets) blocks.push(note(i18n("Gear.Buy")));
  return blocks;
}

/** A group step: the Ark is made by the whole table, so here the player only says which one it is. */
function arkPage(wizard) {
  return [
    note(i18n("Ark.Hint")),
    text(wizard, "ark", {
      title: i18n("Ark.Name"), single: true, suggestions: game.actors.filter((actor) => actor.type === "ark").map((actor) => actor.name)
    }),
    text(wizard, "arkNotes", { title: i18n("Ark.Notes") })
  ];
}

const denPage = (wizard) => [text(wizard, "den", { hint: i18n(wizard.kind === "animal" ? "Den.AnimalHint" : "Den.Hint") })];

const homePage = (wizard) => [text(wizard, "home", { hint: i18n("Home.Hint") })];

/** Shift and number, "Alpha-3" (Elysium p. 22), and a nickname. */
function patrolPage(wizard) {
  const { patrolShift, patrolNumber } = wizard.data;
  const option = (value) => ({ value, label: value });
  const numbers = Array.from({ length: 12 }, (_, index) => option(String(index + 1)));
  const optional = (block) => ({ ...block, missing: false });
  const blocks = [
    note(i18n("Patrol.Hint")),
    optional(toggle(wizard, "patrolShift", i18n("Patrol.Shift"), ["Alpha", "Beta"].map(option))),
    optional(toggle(wizard, "patrolNumber", i18n("Patrol.Number"), numbers)),
    text(wizard, "patrolNickname", { title: i18n("Patrol.Nickname"), single: true })
  ];
  if (patrolShift && patrolNumber) blocks.push(note(`${patrolShift}-${patrolNumber}`, true));
  return blocks;
}

function patrolLeaderPage(wizard) {
  const names = [wizard.fullName, ...(wizard.data.party ?? []).map((pc) => pc.name.trim())].filter(Boolean);
  return [
    note(i18n("PatrolLeader.Hint")),
    text(wizard, "patrolLeader", { title: i18n("PatrolLeader.Name"), single: true, suggestions: names })
  ];
}

/** The page of each step: step id -> function(wizard) that returns its blocks. */
export const PAGES = {
  talent: talentPage,
  secondaryFunction: talentPage,
  mutation: mutationPage,
  animalPowers: animalPowersPage,
  contacts: contactsPage,
  modules: modulesPage,
  rank: rankPage,
  reputation: reputationPage,
  hierarchy: hierarchyPage,
  relationships: relationshipsPage,
  dream: dreamPage,
  personality: personalityPage,
  gear: gearPage,
  item: gearPage,
  ark: arkPage,
  den: denPage,
  home: homePage,
  patrol: patrolPage,
  patrolLeader: patrolLeaderPage
};
