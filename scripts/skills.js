import { AGES, attributeForKind } from "./data.js";

/**
 * Skills (programs for robots).
 * - key: the skill's skillKey in the Mutant: Year Zero system, to set its level on the sheet later.
 * - attribute: the attribute it rolls with.
 * - same: for a skill with another name than in Mutant: Year Zero, the name it has there
 *   (equivalence table in Mechatron, chapter 3).
 * Names stay in English in every language, like all game terms.
 */
const skill = (key, name, attribute, same) => ({ key, name, attribute, same });

/** Core book chapter 3 and Elysium chapter 3: the same twelve. */
const MUTANT_SKILLS = [
  skill("ENDURE", "Endure", "strength"),
  skill("FORCE", "Force", "strength"),
  skill("FIGHT", "Fight", "strength"),
  skill("SNEAK", "Sneak", "agility"),
  skill("MOVE", "Move", "agility"),
  skill("SHOOT", "Shoot", "agility"),
  skill("SCOUT", "Scout", "wits"),
  skill("COMPREHEND", "Comprehend", "wits"),
  skill("KNOWTHEZONE", "Know the Zone", "wits"),
  skill("SENSEEMOTION", "Sense Emotion", "empathy"),
  skill("MANIPULATE", "Manipulate", "empathy"),
  skill("HEAL", "Heal", "empathy")
];

/** The twelve basic skills of each kind, in the order of its character sheet. */
export const BASIC_SKILLS = {
  human: MUTANT_SKILLS,
  mutant: MUTANT_SKILLS,
  // Genlab Alpha, chapter 3
  animal: [
    skill("ENDURE", "Endure", "strength"),
    skill("FORCE", "Force", "strength"),
    skill("FIGHT", "Fight", "strength"),
    skill("SNEAK", "Sneak", "agility"),
    skill("MOVE", "Move", "agility"),
    skill("SHOOT", "Shoot", "agility"),
    skill("SCOUT", "Scout", "wits"),
    skill("COMPREHEND", "Comprehend", "wits"),
    skill("KNOWNATURE", "Know Nature", "wits", "Know the Zone"),
    skill("SENSEEMOTION", "Sense Emotion", "instinct"),
    skill("DOMINATE", "Dominate", "instinct", "Manipulate"),
    skill("HEAL", "Heal", "instinct")
  ],
  // Mechatron, chapter 3
  robot: [
    skill("OVERLOAD", "Overload", "servos", "Endure"),
    skill("FORCE", "Force", "servos"),
    skill("ASSAULT", "Assault", "servos", "Fight"),
    skill("INFILTRATE", "Infiltrate", "stability", "Sneak"),
    skill("MOVE", "Move", "stability"),
    skill("SHOOT", "Shoot", "stability"),
    skill("SCAN", "Scan", "processor", "Scout"),
    skill("DATAMINE", "Datamine", "processor", "Comprehend"),
    skill("ANALYZE", "Analyze", "processor", "Know the Zone"),
    skill("QUESTION", "Question", "network", "Sense Emotion"),
    skill("INTERACT", "Interact", "network", "Manipulate"),
    skill("REPAIR", "Repair", "network", "Heal")
  ]
};

/** The specialist skill of each role (special program of each robot model), from its role page and chapter 3. */
export const ROLE_SKILLS = {
  enforcer: skill("INTIMIDATE", "Intimidate", "strength"),
  gearhead: skill("JURYRIG", "Jury-Rig", "wits"),
  stalker: skill("FINDTHEPATH", "Find the Path", "agility"),
  fixer: skill("MAKEADEAL", "Make a Deal", "empathy"),
  dogHandler: skill("SICADOG", "Sic a Dog", "agility"),
  chronicler: skill("INSPIRE", "Inspire", "empathy"),
  boss: skill("COMMAND", "Command", "wits"),
  grunt: skill("SHAKEITOFF", "Shake it Off", "strength"),

  warrior: skill("MEASUREENEMY", "Measure Enemy", "instinct"),
  seer: skill("SCRY", "Scry", "instinct"),
  healer: skill("BREWPOTION", "Brew Potion", "instinct"),
  hunter: skill("HUNT", "Hunt", "agility"),
  scavenger: skill("SCAVENGE", "Scavenge", "wits"),

  battleRobot: skill("TARGET", "Target", "stability"),
  cleaningRobot: skill("CLEAN", "Clean", "stability"),
  companionRobot: skill("MANIPULATEPROGRAM", "Manipulate", "network"),
  coordinationRobot: skill("COORDINATE", "Coordinate", "network"),
  industrialRobot: skill("MANUFACTURE", "Manufacture", "servos"),
  protocolRobot: skill("CALCULATE", "Calculate", "processor"),
  scrapRobot: skill("RECYCLE", "Recycle", "processor"),
  securityRobot: skill("PROTECT", "Protect", "servos"),

  investigator: skill("INVESTIGATE", "Investigate", "wits"),
  officer: skill("COMMANDOFFICER", "Command", "empathy"),
  procurator: skill("PROSECUTE", "Prosecute", "wits"),
  scholar: skill("ENLIGHTEN", "Enlighten", "wits"),
  soldier: skill("PRESSON", "Press On", "agility"),
  technician: skill("TINKER", "Tinker", "wits"),

  pilot: skill("DRIVE", "Drive", "agility")
};

/** Starting levels, the same in the four books: up to 3, and at least 1 in the specialist skill. */
export const SKILL_MAX = 3;
export const SPECIALIST_MIN = 1;

/** Skill points of the kinds without an age table (core book p. 19, Mechatron p. 20). */
const FIXED_SKILL_POINTS = 10;

/** How many points a character spreads over its skills: by age, or fixed for a mutant or a robot. */
export function skillPoints(kind, ageId) {
  if (!AGES[kind]) return FIXED_SKILL_POINTS;
  return AGES[kind].find((age) => age.id === ageId)?.skillPoints ?? 0;
}

/** The thirteen skills of a character: the specialist skill of its role, then the basic ones of its kind. */
export function skillsFor(roleId, kind) {
  const special = ROLE_SKILLS[roleId];
  return [{ ...special, attribute: attributeForKind(special.attribute, kind), specialist: true }, ...BASIC_SKILLS[kind]];
}
