/**
 * The three talents each role can start with (three secondary functions for each robot model), from its role page.
 * Only names: the text and the picture are read from the player's own Items (see items.js), never shipped with this module.
 * An entry can be a list of names for the same talent: the one its Item uses is shown, or the first without an Item.
 */
export const ROLE_TALENTS = {
  enforcer: ["Barge Through", "Mean Streak", "Sucker Punch"],
  gearhead: ["Inventor", "Motorhead", "Tinkerer"],
  stalker: ["Scavenger", "Monster Hunter", "Rot Finder"],
  fixer: ["Wheeler Dealer", "Vicious Creep", "Juicy Info"],
  dogHandler: ["Bloodhound", "Fight Dog", "Mutant's Best Friend"],
  chronicler: ["Bonesaw", "Agitator", "Performer"],
  boss: ["Commander", "Gunslingers", "Racketeer"],
  grunt: ["Cynic", "Rebel", "Resilient"],

  warrior: ["Stonewall", "Weapon Maker", "Weapon Master"],
  seer: ["Death Visions", "Sudden Visions", "Totem Maker"],
  healer: ["Moonshiner", "Surgeon", "Therapist"],
  hunter: ["Bowyer", "Skinner", "Trapper"],
  scavenger: ["Hideout", "Scrounger", "Weapons Collector"],

  battleRobot: ["Command Override", "IR Camera", "Robot Anatomy"],
  cleaningRobot: ["Rubberized", "Trash Blower", "Waste Recycler"],
  companionRobot: ["Appearance Morph", "Human Features", "Infiltrator"],
  coordinationRobot: ["Battle Commander", "Swat Tactics", "Top-Tier Unit"],
  industrialRobot: ["Mass Production", "Mounted Tools", "Resistant"],
  protocolRobot: ["Coordination Support", "Interpreter", "Ultimate Clerk"],
  scrapRobot: ["Chopping Tool", "Dummy Module", "Scrap Companion"],
  securityRobot: ["Armlock", "Command Override", "Sirens"],

  investigator: ["Intuition", "Many Faces", "Well Connected"],
  // The Officer's page says "Icy Voice", the talents chapter (p. 56) and the index "Leader from the Front".
  officer: ["Commander", "Feared Enemy", ["Leader from the Front", "Icy Voice"]],
  procurator: ["Defender", "Pettifogger", "Public Servant"],
  scholar: ["Bearer of Knowledge", "Crucial Insight", "Judge of Character"],
  soldier: ["Beefy", "Biomechatronic", "True Grit"],
  technician: ["Biomechatronic", "Field Surgeon", "Grease Monkey"],

  // The Pilot's page says "Droner Pilot", the talents chapter (p. 106) and the index "Drone Pilot".
  pilot: [["Drone Pilot", "Droner Pilot"], "Flying Ace", "Evasive Maneuver"]
};
