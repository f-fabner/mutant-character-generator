/**
 * Mutations, animal powers, contacts, modules, implants and artifacts: only names and the numbers to roll
 * or choose them. Pictures and texts come from the player's own Items (see items.js).
 * An entry can be a list of names for the same thing: every one of them is searched for.
 */

/** Core book p. 71, in the order of the D66 table (11, 12... 16, 21...). 52 to 66 is a re-roll. */
export const MUTATIONS = [
  "Acid Spit", "Amphibian", "Corpse-Eater", "Extreme Reflexes", "Flame Breather", "Four-Armed",
  "Frog Legs", "Human Magnet", "Human Plant", "Insectoid", "Insect Wings", "Luminescence",
  "Manbeast", "Mind Terror", "Puppeteer", "Parasite", "Pathokinesis", "Pyrokinesis",
  "Reptilian", "Rot-Eater", "Sonar", "Spores", "Sprinter", "Telepathy",
  "Tracker"
];

/**
 * Psionic mutations, in the order of the D66 table of Zone Compendium 5 (p. 35), four numbers each.
 * For a human psionic (Elysium p. 20), and for a mutant whose player chooses to be a psi-mutant.
 */
export const PSIONIC_MUTATIONS = [
  "Beastmaster", "Clairvoyance", "Cryokinesis", "Mind Terror", "Pathokinesis", "Puppeteer",
  "Pyrokinesis", ["Telekinesis", "Telekinetic"], "Telepathy"
];
export const PSIONIC_NUMBERS = 4;

/** Mutations that aren't psionic nor in the core book: Zone Compendium 2 (p. 5), Zone Compendium 5 (p. 34), Ad Astra (p. 106). */
const SUPPLEMENT_MUTATIONS = ["Electric", "Human Toad", "Vacuum Hardened"];

/** Every mutation of the books we know of. The player's Items can add more. */
export const ALL_MUTATIONS = [...new Set([...MUTATIONS, ...PSIONIC_MUTATIONS, ...SUPPLEMENT_MUTATIONS])]
  .sort((a, b) => String(a).localeCompare(String(b)));

/** Genlab Alpha p. 63: each animal power and the animal types that can have it. */
const ANIMAL_POWERS = {
  "Amphibian": ["reptile"],
  "Antlers": ["moose"],
  "Burrower": ["rat", "rabbit", "badger"],
  "Climber": ["cat", "rat", "ape"],
  "Fast Reflexes": ["cat", "rabbit", "reptile"],
  "Fleet Footed": ["dog", "cat", "bear", "ape", "rabbit", "moose"],
  "Flight Response": ["rat", "rabbit", "moose"],
  "Furry": ["dog", "bear", "ape"],
  "Herbivore": ["bear", "rabbit", "rat", "ape", "moose"],
  "Huge": ["bear", "ape", "moose"],
  "Hunting Instincts": ["dog", "cat", "badger", "reptile"],
  "Jumper": ["rabbit", "ape", "reptile"],
  "Natural Armor": ["reptile"],
  "Nocturnal": ["cat", "rat"],
  "Poisonous Bite": ["reptile"],
  "Predator": ["dog", "cat", "bear", "badger"],
  "Silent": ["cat", "rat"],
  "Sixth Sense": ["rat", "rabbit", "badger"],
  "Small": ["rat", "rabbit", "badger"],
  "Tail": ["dog", "cat", "reptile"],
  "Warning Call": ["dog", "ape"]
};

/** Other names: the table says "Hunting Instincts", the description (p. 65) "Hunter Instincts". */
const ANIMAL_POWER_ALIASES = { "Hunting Instincts": ["Hunter Instincts"] };

/** The animal powers an animal type can choose from, or all of them. Each one is the list of its names. */
export function powersFor(animalType) {
  return Object.keys(ANIMAL_POWERS)
    .filter((name) => !animalType || ANIMAL_POWERS[name].includes(animalType))
    .map((name) => [name, ...(ANIMAL_POWER_ALIASES[name] ?? [])]);
}

/** Two animal powers, or one plus a random mutation for a tainted animal (Genlab Alpha p. 20-21). */
export const ANIMAL_POWER_COUNT = 2;
export const TAINTED_POWER_COUNT = 1;

/** Elysium p. 60-65. */
export const CONTACTS = [
  "Assassin", "Black Sheep", "Butler", "Club Owner", "Deadbeat Child", "Dear Uncle", "Faithful Spouse",
  "Favorite Child", "Feared Father", "Gangster", "Grandfather's Trove", "Judge", "Loan Shark", "Mentor",
  "Paramour", "Powerful Mother", "Rich Aunt", "Robot Servant", "Snitch", "Thug"
];

/** Starting contacts by age (Elysium p. 19). A psionic has none. */
export const CONTACT_COUNT = { young: 1, middleAged: 2, old: 3 };

/** Mechatron p. 73. */
export const MODULES = [
  "Accelerator", "Back-Up System", "Chainsaw", "Control Circuit", "Disruptor Virus", "EMP Protection",
  "Energy Management", "Energy Pulse", "Extra Arms", "Grenade Launcher", "Holoflage", "Holo-Projector",
  "Hover Drone", "Howler", "Interrogator", "Jetpack", "Medical Unit", "Mining Drill", "PSI Protection",
  "Reactive Armor", "Repair Unit", "Riot Control", "Sensor Pulse", "Tentacles", "Wire System"
];

/** Energy Points at the start of the game (Mechatron p. 21). */
export const STARTING_ENERGY = 5;

/** Secondary function that adds a fake module, chosen from the same list (Mechatron p. 67). */
export const DUMMY_MODULE = "Dummy Module";

/** Talent that comes with an implant (Elysium p. 56-57), and the implants to choose from (p. 139). */
export const BIOMECHATRONIC = "Biomechatronic";
export const IMPLANTS = [
  "Air Tank", "Communicator", "Data Banks", "Heat Vision", "Interface", "Laser Eye", "Machine Arm", "Machine Legs",
  "Monofilament", "Overdrive", "Pain Inhibitors", "Polygraph", "Reinforced Skull", "Rot Protection", "Shock Grip",
  "Targeting Scope", "Tool Hand", "Trash Gut", "Voice Amplifier", "Weapon Mount"
];

/** Random artifacts. */
export const ARTIFACTS = {
  /** Core book p. 189-190, in the order of the D666 table: each one takes four numbers. 643 to 666 is a re-roll. */
  core: [
    "Air Mattress", "Antidepressants", "Assault Rifle", "Automobile", "Battery", "Bicycle", "Binoculars",
    ["Bow & Arrow", "Bow and Arrow"], "Canoe", "Cassette Player", "Chainsaw", "Comic Book", "Compass", "Crossbow",
    "Diary", "Diving Gear", "Dress", "Energy Pills", "Flashlight", "Flare Gun", "Gas Mask", "Generator", "Guitar",
    "Hand Grenade", "Hockey Helmet", "Hunting Rifle", "ID Card", "Jerrycan", "Katana", "Kevlar Vest",
    "Lifestyle Magazine", "Map of the Zone", "Motor Boat", "Painkillers", "Painting", "Perfume Bottle",
    "Protective Suit", "REGEN", "Revolver", "Scooter", "Semi-Automatic Pistol", "Shotgun", "Smoke Grenade",
    "Soda Can", "Stimulants", "Sunglasses", "Tuxedo", "Umbrella", "Video Camera", "Wrench"
  ],
  /** Genlab Alpha p. 134, in the order of the D66 table. 55 to 66 is a re-roll. */
  genlab: [
    "Armchair", "Biker Jacket", "Boxing Gloves", "Carton of Cigarettes", "Cigarette Lighter", "Coffee Maker",
    "Coffee Packets", "Duct Tape", "Electronic Tool Kit", "EMP Rifle", "Energy Grenade", "E-Pack",
    "First Aid Kit", "Hockey Mask", "Hockey Pads", "Laser Pistol", "Maser Pistol", "Megaphone",
    "MMO Cube", "Motorcycle Helmet", "Nail Gun", "Photo Album", "Polaroid Camera", "Riot Shield",
    "Slalom Gear", "Stun Baton", "Tactical Visor", "Teddy Bear"
  ]
};
