import { MODULE_ID } from "./constants.js";

/**
 * What the wizard asks, in order:
 * 1. Role: every role of every book, grouped by game line (ROLES).
 * 2. Kind: human, mutant or animal for a flesh-and-blood role; only robot for a robot role.
 * 3. The creation steps of that kind's book (FLOWS), without the role step, already answered.
 *
 * Only ids, kinds and numbers live here. Names and hints are in the lang files
 * (MUTANT_CHARGEN.Roles.<id>, MUTANT_CHARGEN.Steps.<id>).
 */

/** Game lines, in the order they are shown on the role page. */
export const LINES = ["core", "genlab", "mechatron", "elysium", "adastra"];

/**
 * The official Free League module of each game line. Talents, mutations, animal powers,
 * modules and gear are taken from these modules' compendiums, so a line's roles and Items
 * only work when its module is active in the world.
 * - id: the package id.
 * - title: how the module's title ends ("Mutant Year Zero: Core Book"), used when the id doesn't match.
 */
export const LINE_MODULES = {
  core: { id: "myz-core-book", title: "core book" },
  genlab: { id: "myz-genlab-alpha", title: "genlab alpha" },
  mechatron: { id: "myz-mechatron", title: "mechatron" },
  elysium: { id: "myz-elysium", title: "elysium" },
  adastra: { id: "myz-ad-astra", title: "ad astra" }
};

/** The active official module of a game line, or null. */
export function lineModule(line) {
  const { id, title } = LINE_MODULES[line];
  const byId = game.modules.get(id);
  if (byId?.active) return byId;
  return game.modules.find((module) => {
    const name = module.title.toLowerCase();
    return module.active && name.startsWith("mutant") && name.endsWith(title);
  }) ?? null;
}

/**
 * Whether a game line's roles can be chosen: its official module is active, or the GM's Item check found
 * every Item of the line without it (generic ones, or the GM's own).
 */
export function isLineAvailable(line) {
  return !!lineModule(line) || game.settings.get(MODULE_ID, "completeLines").includes(line);
}

/**
 * Every role. "robot: true" marks the robot models of Mechatron: only a robot can take them,
 * and a robot can only take them. Every other role is open to humans, mutants and animals.
 * Sources: Core Book p. 26-41 (8 roles), Genlab Alpha (5 roles), Mechatron (8 robot models,
 * from the model / hierarchy table), Elysium (6 professions), Ad Astra (Pilot).
 */
export const ROLES = [
  { id: "enforcer", line: "core" },
  { id: "gearhead", line: "core" },
  { id: "stalker", line: "core" },
  { id: "fixer", line: "core" },
  { id: "dogHandler", line: "core" },
  { id: "chronicler", line: "core" },
  { id: "boss", line: "core" },
  { id: "grunt", line: "core" },

  { id: "warrior", line: "genlab" },
  { id: "seer", line: "genlab" },
  { id: "healer", line: "genlab" },
  { id: "hunter", line: "genlab" },
  { id: "scavenger", line: "genlab" },

  { id: "battleRobot", line: "mechatron", robot: true },
  { id: "cleaningRobot", line: "mechatron", robot: true },
  { id: "companionRobot", line: "mechatron", robot: true },
  { id: "coordinationRobot", line: "mechatron", robot: true },
  { id: "industrialRobot", line: "mechatron", robot: true },
  { id: "protocolRobot", line: "mechatron", robot: true },
  { id: "scrapRobot", line: "mechatron", robot: true },
  { id: "securityRobot", line: "mechatron", robot: true },

  { id: "investigator", line: "elysium" },
  { id: "officer", line: "elysium" },
  { id: "procurator", line: "elysium" },
  { id: "scholar", line: "elysium" },
  { id: "soldier", line: "elysium" },
  { id: "technician", line: "elysium" },

  { id: "pilot", line: "adastra" }
];

/** Character kinds, in the order they are shown on the kind page. */
export const KINDS = ["human", "mutant", "animal", "robot"];

/** The kinds a role allows. */
export function kindsForRole(role) {
  return role.robot ? ["robot"] : ["human", "mutant", "animal"];
}

/**
 * Creation steps per kind, in the order of each book's creation summary,
 * without the role step (role, profession or robot model), which the wizard asks first.
 *
 * Step kinds (see docs/design-notes.md):
 * - choice:  pick one option from a list
 * - name:    the character name, with examples and the naming rule of the kind
 * - text:    free text
 * - points:  spread points with limits
 * - items:   pick Items (talents, mutations, gear...)
 * - derived: calculated from earlier steps
 * - group:   about the whole group, not one character
 */
export const FLOWS = {
  mutant: {
    book: "core",
    steps: [
      { id: "name", kind: "name" },
      { id: "appearance", kind: "text" },
      { id: "attributes", kind: "points" },
      { id: "skills", kind: "points" },
      { id: "talent", kind: "items" },
      { id: "mutation", kind: "items" },
      { id: "relationships", kind: "text" },
      { id: "dream", kind: "text" },
      { id: "gear", kind: "items" },
      { id: "ark", kind: "group" },
      { id: "den", kind: "text" }
    ]
  },
  human: {
    book: "elysium",
    steps: [
      { id: "house", kind: "choice" },
      { id: "name", kind: "name" },
      { id: "appearance", kind: "text" },
      { id: "age", kind: "choice" },
      { id: "attributes", kind: "points" },
      { id: "skills", kind: "points" },
      { id: "talent", kind: "items" },
      // Not a step of the book's summary, but it comes here: contacts depend on the age (Elysium p. 19).
      { id: "contacts", kind: "items" },
      { id: "reputation", kind: "derived" },
      { id: "relationships", kind: "text" },
      { id: "dream", kind: "text" },
      { id: "gear", kind: "items" },
      { id: "home", kind: "text" },
      { id: "patrol", kind: "group" },
      { id: "patrolLeader", kind: "group" }
    ]
  },
  animal: {
    book: "genlab",
    steps: [
      { id: "animalType", kind: "choice" },
      { id: "name", kind: "name" },
      { id: "appearance", kind: "text" },
      { id: "age", kind: "choice" },
      { id: "attributes", kind: "points" },
      { id: "skills", kind: "points" },
      { id: "talent", kind: "items" },
      { id: "animalPowers", kind: "items" },
      { id: "rank", kind: "derived" },
      { id: "relationships", kind: "text" },
      { id: "dream", kind: "text" },
      { id: "gear", kind: "items" },
      { id: "den", kind: "text" }
    ]
  },
  robot: {
    book: "mechatron",
    steps: [
      { id: "name", kind: "name" },
      { id: "chassis", kind: "items" },
      { id: "programs", kind: "points" },
      { id: "secondaryFunction", kind: "choice" },
      { id: "modules", kind: "items" },
      { id: "hierarchy", kind: "derived" },
      { id: "appearance", kind: "text" },
      { id: "personality", kind: "text" },
      { id: "relationships", kind: "text" },
      { id: "dream", kind: "text" },
      { id: "item", kind: "items" }
    ]
  }
};
