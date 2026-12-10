/**
 * Choices and name helpers for the first creation steps.
 * Rules come from the books (page or section noted). Descriptions are in the lang files,
 * written in our own words. Example names come from the books, plus some of our own.
 */

/**
 * Elysium's four Houses (Elysium, chapter 2, "House").
 * - colorName, color: the House color (name in the book, and the color used on the card), worn on the uniform.
 * - attribute: the attribute the House gives a predisposition for.
 * A human's last name is the name of their House.
 */
export const HOUSES = [
  { id: "warburg", colorName: "Blue", color: "#3f6fb5", attribute: "strength" },
  { id: "fortescue", colorName: "Grey", color: "#8a8f94", attribute: "agility" },
  { id: "morningstar", colorName: "Green", color: "#3f8f4f", attribute: "empathy" },
  { id: "kilgore", colorName: "Red", color: "#b5403f", attribute: "wits" }
];

/**
 * Genlab Alpha's nine animal types (Genlab Alpha, chapter 2, "Animal type & tribe").
 * - attribute: the key attribute of the type.
 * - examples: lab names from the book, then some of our own, following the type's naming rule.
 * A lab name is a name plus a two-digit number.
 */
export const ANIMAL_TYPES = [
  { id: "dog", attribute: "instinct", examples: ["Gagarin", "Laika", "Aldrin", "Tereshkova", "Sputnik", "Armstrong", "Glenn", "Voyager", "Neptune", "Ride"] },
  { id: "cat", attribute: "agility", examples: ["Cassius", "Octavia", "Agrippa", "Lucilla", "Flavia", "Brutus", "Livia", "Seneca", "Cicero"] },
  { id: "rat", attribute: "agility", examples: ["Vivaldi", "Mozart", "Mendelssohn", "Rachmaninov", "Salieri", "Bach", "Chopin", "Handel", "Verdi"] },
  { id: "bear", attribute: "strength", examples: ["Truffaut", "Bogart", "Garbo", "Bergman", "Hitchcock", "Kubrick", "Hepburn", "Fellini"] },
  { id: "ape", attribute: "wits", examples: ["Newton", "Curie", "Einstein", "Bohr", "Oppenheimer", "Galileo", "Feynman", "Meitner", "Planck"] },
  { id: "rabbit", attribute: "instinct", examples: ["Ronaldo", "Totti", "Zlatan", "Pelé", "Maradona", "Cruyff", "Marta"] },
  { id: "badger", attribute: "strength", examples: ["Krutov", "Salming", "Gretzky", "Lemieux", "Forsberg", "Ovechkin", "Bjørndalen"] },
  { id: "reptile", attribute: "wits", examples: ["Piaf", "Elvis", "Dolly", "Pavarotti", "Bowie", "Madonna", "Callas", "Marley"] },
  { id: "moose", attribute: "strength", examples: ["Milton", "Shelley", "Yeats", "Poe", "Tolstoy", "Austen", "Byron", "Dickens"] }
];

/**
 * Example names per role: first the typical names from the role's book, then some of our own.
 * Humans use them as first names (the House is the last name).
 * Robots use them as nicknames, followed by a serial number, except the Scrap Robot.
 * Mutant animals don't use these: their examples come from the animal type.
 * Genlab Alpha roles have no names in their book (animals take lab names), so only ours.
 */
export const ROLE_NAMES = {
  enforcer: ["Hugust", "Lenny", "Marl", "Pontis", "Otiak", "Ingrit", "Mubba", "Nelma", "Rebeth", "Brak", "Torva", "Grimm", "Hask"],
  gearhead: ["Quark", "Octane", "Plonk", "Zingo", "Zippo", "Delta", "Iridia", "Loranga", "Nafta", "Zanova", "Pliers", "Rusta", "Volt", "Nix"],
  stalker: ["Danko", "Endel", "Franton", "Hammed", "Max", "Felin", "Jena", "Katin", "Krin", "Tula", "Shade", "Wren", "Kestra", "Pell"],
  fixer: ["Abed", "Denrik", "Fillix", "Jonar", "Leodor", "Jolisa", "Lula", "Marlian", "Monja", "Novia", "Sly", "Marlo", "Cassa", "Dibs"],
  dogHandler: ["Finn", "Jony", "Mohan", "Montiak", "Rasper", "Anny", "Brie", "Krinnel", "Linna", "Sofin", "Fang", "Rilla", "Bosk", "Tess"],
  chronicler: ["Erister", "Olias", "Maxim", "Silas", "Victon", "Amara", "Danova", "Johalin", "Hanneth", "Miri", "Ember", "Quill", "Lorne", "Vida"],
  boss: ["Augustian", "Kristor", "Maximon", "Mohamin", "Oskartian", "Briktoria", "Elona", "Gunitt", "Natara", "Bristin", "Kragg", "Morra", "Duke", "Selka"],
  grunt: ["Dink", "Fils", "Hent", "Mart", "Wilo", "Alia", "Eria", "Henny", "Kim", "Lin", "Stub", "Mog", "Dent", "Hilda"],
  investigator: ["Aiken", "Conrad", "Walter", "Avon", "Nara", "Pandora", "Silas", "Vera", "Ambrose", "Ione"],
  officer: ["Cameron", "Douglas", "Rayburn", "Audrey", "Blythe", "Farrah", "Lucian", "Helena", "Gareth", "Maren"],
  procurator: ["Aston", "Aldrich", "Stanley", "Beverly", "Godiva", "Hazel", "Octavian", "Sabine", "Corwin", "Livia"],
  scholar: ["Alvin", "Erskine", "Milton", "Alcott", "Edith", "Isolda", "Edmund", "Clio", "Rupert", "Thea"],
  soldier: ["Brock", "Cade", "Nash", "Afton", "Holly", "Kyla", "Bruno", "Greta", "Dorian", "Kaja"],
  technician: ["Bromley", "Chilton", "Hilton", "Alvina", "Ethel", "Locke", "Felix", "Ada", "Linus", "Nell"],
  healer: ["Balm", "Mira", "Fen", "Aloe"],
  hunter: ["Talon", "Ash", "Briar", "Kade"],
  warrior: ["Ragna", "Bolt", "Tyr", "Sigra"],
  seer: ["Omen", "Lyra", "Sage", "Vesper"],
  scavenger: ["Rummage", "Pix", "Scraps", "Tink"],
  battleRobot: ["Lei", "Ran", "Nixon", "Dallas", "Nova", "Hunang", "Venus", "Cesar", "Shiva", "Delta", "Ivan", "Bruna", "Rex", "Hilde"],
  cleaningRobot: ["Bonker", "Burl", "Skip", "Sully", "Duct", "Smeg", "Surya", "Nella", "Just", "Thump", "Molly", "Otto", "Polly", "Gus"],
  companionRobot: ["Parvati", "Jasper", "Meta", "Miranda", "Mariki", "Flora", "Julius", "Lusala", "Manola", "Anjali", "Elise", "Romeo", "Sasha", "Dimitri"],
  coordinationRobot: ["Donner", "Gisele", "Haddock", "Dhaval", "Elissa", "Sunita", "Edmond", "Sumana", "Sankar", "Samuel", "Magnus", "Irene", "Viktor", "Agatha"],
  industrialRobot: ["Rani", "Jocelyn", "Eustacia", "Felicia", "Eloah", "Abha", "Farley", "Mandeep", "Vinay", "Arianne", "Hank", "Rosa", "Bjorn", "Dolores"],
  protocolRobot: ["Rhea", "Lenora", "Etta", "Tisco", "Prabod", "Guadalupe", "Jia", "Burz", "Mahendra", "Tamika", "Cecil", "Beatrice", "Alistair", "Yvonne"],
  scrapRobot: ["Ling", "Turbo", "Chanda", "Claxon", "Yeybox", "Tiny", "Sputnik", "Mekong", "Rajendra", "Sprocket", "Clank", "Patch", "Fizz"],
  securityRobot: ["Klarice", "Yasmina", "Luna", "Pontiac", "Wall", "Shivali", "Vicente", "Penelope", "Yan", "Gabino", "Dirk", "Petra", "Wolfgang", "Ingrid"],
  pilot: ["Bolt", "Asta", "Zack", "Suri", "Fender", "Ace", "Nova", "Rook", "Juno"]
};

/**
 * Robots without a serial number. Mechatron: every robot has a nickname and a serial number
 * (three letters, three digits), except junk robots, who name themselves as they like.
 */
export const NO_SERIAL_ROLES = ["scrapRobot"];

/** A random lab number for a mutant animal: two digits, "00" to "99". */
export function randomLabNumber() {
  return String(Math.floor(Math.random() * 100)).padStart(2, "0");
}

/** A random robot serial number: three letters and three digits ("NON-836" style). */
export function randomSerial() {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const pick = () => letters[Math.floor(Math.random() * letters.length)];
  const digits = String(Math.floor(Math.random() * 1000)).padStart(3, "0");
  return `${pick()}${pick()}${pick()}-${digits}`;
}

/**
 * Chassis parts (Mechatron, "Chassis parts", tables on p. 18-19).
 * A robot picks one head, one torso and one undercarriage. Each attribute (Servos, Stability,
 * Processor, Network) is the sum of the three parts, and so are module slots and Armor Rating.
 * Example in the book: Odessa VEGA 1.5 + Modessi RK "UNA" + LBM Dyno-Q =
 * Servos 5, Stability 4, Processor 3, Network 2, two modules, Armor Rating 6.
 * Two players can't take the same part, except scrap parts, which can always be found.
 * At the end, the matching Items are taken from the Mechatron module's compendium by name.
 */
export const CHASSIS_SLOTS = ["head", "torso", "undercarriage"];

export const ROBOT_ATTRIBUTES = ["servos", "stability", "processor", "network"];

/**
 * Stats in the order: servos, stability, processor, network, modules, armor.
 * The text of a part is the book's, so it isn't here: the wizard shows the one of the player's own Item.
 */
const part = (id, name, stats, scrap = false) => {
  const [servos, stability, processor, network, modules, armor] = stats;
  return { id, name, servos, stability, processor, network, modules, armor, scrap };
};

export const CHASSIS_PARTS = {
  head: [
    part("odessaVega", "Odessa VEGA 1.5", [2, 1, 1, 0, 1, 3]),
    part("luxNanito", "Lux Nanito+", [0, 1, 2, 1, 1, 1]),
    part("phoenixRey", "Phoenix MK43 \"Rey\"", [1, 2, 2, 0, 0, 3]),
    part("solunEmina", "Solun \"Emina\"", [0, 0, 2, 2, 1, 1]),
    part("korduraMod022", "Kordura MOD 022", [1, 0, 1, 2, 1, 1]),
    part("scrapHead", "Scrap Head", [0, 1, 2, 0, 2, 2], true),
    part("pashinAma9", "Pashin AMA 9", [1, 2, 1, 0, 1, 1]),
    part("mumlaPx01", "Mumla PX-01", [2, 0, 0, 2, 1, 2])
  ],
  torso: [
    part("diderotDiego", "Diderot & Diego MD34", [2, 0, 2, 1, 1, 1]),
    part("fenzhouNekada", "Fenzhou 33 \"Nekada\"", [0, 1, 2, 2, 1, 2]),
    part("ganymedaNava", "Ganymeda NAVA PRS", [2, 2, 0, 1, 1, 3]),
    part("modessiUna", "Modessi RK \"UNA\"", [1, 2, 2, 1, 0, 2]),
    part("ozkunTn75", "Özkun TN75", [1, 1, 1, 2, 1, 2]),
    part("scrapTorso", "Scrap Torso", [1, 1, 1, 1, 2, 1], true),
    part("kleenkorpPtu5", "Kleenkorp PTU5", [1, 2, 1, 1, 1, 1]),
    part("pylonUnorma", "Pylon \"Unorma\"", [2, 2, 1, 1, 0, 2])
  ],
  undercarriage: [
    part("lbmDynoQ", "LBM Dyno-Q", [2, 1, 0, 1, 1, 1]),
    part("prachiSindra", "Prachi-Gong \"Sindra\"", [1, 1, 0, 2, 1, 1]),
    part("methusalemMod12", "Methusalem MOD 12", [1, 2, 1, 1, 0, 3]),
    part("lagosMd18", "Lagos MD-18", [1, 1, 2, 1, 0, 1]),
    part("orionBolo", "Orion V \"Bolo\"", [0, 1, 2, 2, 0, 1]),
    part("scrapLegs", "Scrap Legs", [1, 0, 1, 1, 2, 1], true),
    part("rougellMark19", "Rougell Mark 19", [1, 2, 0, 1, 1, 4]),
    part("lbmTerra004", "LBM Terra 004", [2, 1, 1, 0, 1, 2])
  ]
};

/** Totals of the chosen parts: { servos, stability, processor, network, modules, armor }. */
export function chassisTotals(choice = {}) {
  const totals = { servos: 0, stability: 0, processor: 0, network: 0, modules: 0, armor: 0 };
  for (const slot of CHASSIS_SLOTS) {
    const chosen = CHASSIS_PARTS[slot].find((p) => p.id === choice[slot]);
    if (!chosen) continue;
    for (const key of Object.keys(totals)) totals[key] += chosen[key];
  }
  return totals;
}

/**
 * Age, for humans and mutant animals. The age sets the points for attributes and for skills.
 * - human: Elysium p. 17-19 (years, attribute points, skill points)
 * - animal: Genlab Alpha p. 18-19 (the book gives no years)
 * Mutants have no age table, and a robot's attributes come from its chassis.
 */
export const AGES = {
  human: [
    { id: "young", years: "18-31", attributePoints: 16, skillPoints: 8 },
    { id: "middleAged", years: "31-50", attributePoints: 15, skillPoints: 11 },
    { id: "old", years: "50+", attributePoints: 14, skillPoints: 14 }
  ],
  animal: [
    { id: "youngster", attributePoints: 15, skillPoints: 8 },
    { id: "mature", attributePoints: 14, skillPoints: 10 },
    { id: "elder", attributePoints: 13, skillPoints: 12 }
  ]
};

/** A mutant's attribute points, at any age (core book p. 18). */
export const MUTANT_ATTRIBUTE_POINTS = 14;

/** Starting attribute scores, the same in the three books: 2 to 4, and 5 only in a key attribute. */
export const ATTRIBUTE_MIN = 2;
export const ATTRIBUTE_MAX = 4;
export const KEY_ATTRIBUTE_MAX = 5;

/** The attributes of each flesh-and-blood kind. Animals have Instinct instead of Empathy. */
export const ATTRIBUTES = {
  human: ["strength", "agility", "wits", "empathy"],
  mutant: ["strength", "agility", "wits", "empathy"],
  animal: ["strength", "agility", "wits", "instinct"]
};

/**
 * The key attribute of each role, from its role page: core book p. 26-41, Genlab Alpha p. 28-37,
 * Elysium (profession pages) and Ad Astra p. 103. Robot models have none.
 */
export const ROLE_ATTRIBUTES = {
  enforcer: "strength",
  gearhead: "wits",
  stalker: "agility",
  fixer: "empathy",
  dogHandler: "agility",
  chronicler: "empathy",
  boss: "wits",
  grunt: "strength",
  healer: "instinct",
  hunter: "agility",
  warrior: "strength",
  seer: "instinct",
  scavenger: "wits",
  investigator: "wits",
  officer: "empathy",
  procurator: "wits",
  scholar: "wits",
  soldier: "agility",
  technician: "wits",
  pilot: "agility"
};

/**
 * A role's attribute as one kind has it. Empathy and Instinct stand for each other: an animal Fixer
 * uses Instinct, a human or mutant Healer uses Empathy (equivalence in Mechatron p. 17).
 */
export function attributeForKind(attribute, kind) {
  if (kind === "animal" && attribute === "empathy") return "instinct";
  if (kind !== "animal" && attribute === "instinct") return "empathy";
  return attribute;
}

/** A role's key attribute for one kind. */
export function roleAttribute(roleId, kind) {
  return attributeForKind(ROLE_ATTRIBUTES[roleId], kind);
}
