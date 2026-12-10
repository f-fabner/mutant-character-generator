/**
 * Starting gear of each role, from its role page ("Gear"). Only names and dice.
 * - bullets, grub, water, credits: a formula to roll, or a fixed number
 * - artifact: the table (ARTIFACTS) to roll one random artifact on
 * - items:    what everyone of the role gets
 * - choices:  { pick, options }: choose "pick" of the options
 * An item is a name, a list of names for the same thing, or { name, ammo, quantity, amount }:
 * - ammo: the kind of ammunition it comes with (Gear.Ammo in the lang files), rolled with "quantity"
 * - quantity: a formula, or a fixed number
 * - loose:    the item is the ammunition itself
 * - amount:   how many of the item
 */
const BOW = ["Bow", "Bow & Arrow"];
const SLING = ["Sling", "Slingshot"];
const GYROJET_PISTOL = "Gyrojet Pistol";
const E_PACK = "E-Pack";

/** The Item of each kind of ammunition that has no field of its own on the sheet. */
export const AMMO_NAMES = { arrows: ["Arrows", "Arrow"], rockets: ["Gyrojet Rockets", "Gyrojet Rocket"] };

// Offered as ammunition to choose, whatever the weapon is (Elysium p. 31, 39).
const ROCKETS = { name: AMMO_NAMES.rockets, ammo: "rockets", quantity: "1d6", loose: true };

// Not just "ID Card": that is an artifact of the core book.
const JUDICATOR = ["Class IV ID Card", "Comm Radio"];
const RATIONS = { grub: 2, water: 2 };

export const ROLE_GEAR = {
  // Core book p. 27-41
  enforcer: { bullets: "1d6", grub: "2d6", water: "1d6", choices: [{ pick: 1, options: ["Spiked Bat", "Brass Knuckles", "Scrap Axe"] }] },
  gearhead: { bullets: "2d6", grub: "1d6", water: "1d6", artifact: "core", choices: [{ pick: 1, options: ["Brass Knuckles", "Bicycle Chain", "Scrap Pistol"] }] },
  stalker: { bullets: "1d6", grub: "1d6", water: "2d6", choices: [{ pick: 1, options: ["Scrap Rifle", "Scrap Pistol", { name: BOW, ammo: "arrows", quantity: 5 }] }] },
  fixer: { bullets: "2d6", grub: "2d6", water: "1d6", choices: [{ pick: 1, options: ["Scrap Knife", "Brass Knuckles", "Scrap Derringer"] }] },
  dogHandler: { bullets: "1d6", grub: "1d6", water: "1d6", choices: [{ pick: 1, options: ["Bicycle Chain", "Scrap Knife", "Slingshot", "Scrap Rifle"] }] },
  chronicler: { bullets: "1d6", grub: "1d6", water: "1d6" },
  boss: { bullets: "2d6", grub: "2d6", water: "1d6", choices: [{ pick: 1, options: ["Spiked Bat", "Scrap Knife", "Scrap Pistol"] }] },
  grunt: { grub: "1d6", water: "1d6", choices: [{ pick: 1, options: ["Spiked Bat", "Bicycle Chain", "Slingshot"] }] },

  // Genlab Alpha p. 29-37
  healer: { grub: "1d6", water: "1d6", choices: [{ pick: 1, options: ["Knife", SLING] }] },
  hunter: { grub: "1d6", water: "2d6", choices: [{ pick: 2, options: ["Knife", "Spear", SLING, { name: BOW, ammo: "arrows", quantity: "1d6" }] }] },
  warrior: {
    grub: "2d6", water: "1d6",
    choices: [{ pick: 2, options: ["Machete", "Spiked Club", "Axe", "Sledgehammer"] }, { pick: 1, options: ["Hockey Pads", "Hockey Mask"] }]
  },
  seer: { grub: "1d6", water: "1d6", items: [["Seer Staff", "Seer's Staff", "Staff"]] },
  scavenger: { grub: "1d6", water: "1d6", artifact: "genlab", choices: [{ pick: 1, options: ["Knife", "Club", SLING] }] },

  // Mechatron p. 31-45
  battleRobot: { items: [E_PACK, "Thermal Sight"], choices: [{ pick: 1, options: ["Laser Pistol", "Vibro Knife"] }] },
  cleaningRobot: { items: ["Rubber Band"] },
  companionRobot: { items: ["Chewing Gum"] },
  coordinationRobot: { items: [E_PACK], choices: [{ pick: 1, options: ["Laser Pistol", "Maser Pistol"] }] },
  industrialRobot: { items: ["Laser Welder", "Power Tool", E_PACK] },
  protocolRobot: { items: [E_PACK] },
  scrapRobot: {},
  securityRobot: { items: ["Lock Bolt"], choices: [{ pick: 1, options: ["Stun Baton", "Stun Gun"] }] },

  // Elysium p. 29-39
  investigator: {
    ...RATIONS, credits: "1d6", items: ["Vibro Knife", E_PACK, ...JUDICATOR],
    choices: [{ pick: 1, options: ["Gauss Pistol", { name: GYROJET_PISTOL, ammo: "rockets", quantity: "1d6" }] }]
  },
  officer: {
    ...RATIONS, credits: "2d6", items: JUDICATOR,
    choices: [{ pick: 1, options: ["Gauss Pistol", GYROJET_PISTOL] }, { pick: 1, options: [E_PACK, ROCKETS] }]
  },
  procurator: { ...RATIONS, credits: "2d6", items: ["Stun Gun", E_PACK, "Lawbook", ...JUDICATOR] },
  scholar: { ...RATIONS, credits: "2d6", items: [E_PACK, ...JUDICATOR], choices: [{ pick: 1, options: ["Gauss Pistol", "Stun Gun"] }] },
  soldier: {
    ...RATIONS, credits: "1d6", items: [{ name: E_PACK, amount: 2 }, "Combat Armor", ...JUDICATOR],
    choices: [{ pick: 2, options: ["Gauss Rifle", "Gyrojet Carbine", ["Explosive Grenade", "Frag Grenade"], "Stun Baton"] }]
  },
  technician: {
    ...RATIONS, credits: "1d6", items: JUDICATOR,
    choices: [{ pick: 1, options: [GYROJET_PISTOL, "Stun Gun", "Stun Baton"] }, { pick: 1, options: [E_PACK, ROCKETS] }]
  },

  // Ad Astra p. 103
  pilot: { bullets: "2d6", items: ["Space Suit"], choices: [{ pick: 1, options: ["Scrap Knife", "Brass Knuckles", "Scrap Derringer"] }] }
};

/** Professions created in the Zone, after the fall of the enclave (Elysium p. 250). null: nothing in its place. */
const ZONE_REPLACEMENTS = {
  "Stun Gun": SLING,
  "Stun Baton": "Spiked Bat",
  "Gauss Pistol": "Scrap Pistol",
  "Gyrojet Pistol": "Scrap Pistol",
  "Gauss Rifle": "Scrap Rifle",
  "Gyrojet Carbine": "Scrap Rifle",
  "Vibro Knife": "Scrap Knife",
  "Explosive Grenade": null,
  "Gyrojet Rockets": null,
  "Comm Radio": null,
  "E-Pack": null,
  "Class IV ID Card": null
};

/** An item of ROLE_GEAR in its full form: { id, names, ammo, quantity, amount }. */
function fullItem(item) {
  const { name, ...rest } = typeof item === "string" || Array.isArray(item) ? { name: item } : item;
  const names = [name].flat();
  return { id: names[0], names, ...rest };
}

/** Swap enclave technology for what can be found in the Zone, without repeating an item. */
function inTheZone(items) {
  const swapped = items.map((item) => {
    if (!(item.id in ZONE_REPLACEMENTS)) return item;
    const name = ZONE_REPLACEMENTS[item.id];
    return name ? fullItem(name) : null;
  }).filter(Boolean);
  return swapped.filter((item, index) => swapped.findIndex((other) => other.id === item.id) === index);
}

/**
 * The starting gear of a role, ready for the Gear page.
 * @param {string} roleId
 * @param {boolean} [zone]  an Elysium profession created in the Zone: no enclave technology, and bullets for credits
 */
export function gearFor(roleId, zone = false) {
  const gear = ROLE_GEAR[roleId];
  let items = (gear.items ?? []).map(fullItem);
  let choices = (gear.choices ?? []).map(({ pick, options }) => ({ pick, options: options.map(fullItem) }));
  let { bullets, credits } = gear;
  if (zone) {
    items = inTheZone(items);
    choices = choices.map(({ pick, options }) => ({ pick, options: inTheZone(options) }));
    bullets = credits;
    credits = undefined;
  }
  // Nothing left to choose: it's simply theirs.
  for (const { pick, options } of choices) if (options.length <= pick) items.push(...options);
  choices = choices.filter(({ pick, options }) => options.length > pick);
  return { bullets, grub: gear.grub, water: gear.water, credits, artifact: gear.artifact, items, choices };
}
