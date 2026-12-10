import { MODULE_ID } from "./constants.js";

/**
 * Icons from game-icons.net (CC BY 3.0, see the README), in assets/icons/<author>/<name>.svg.
 * Every icon is a white SVG used as a CSS mask, so each entry can have any color.
 * Entry: [path, color]. Without a color the icon takes the color of the text around it.
 */
const LINE_COLORS = {
  core: "#cf7a2c",
  genlab: "#5f9e45",
  mechatron: "#4a93b8",
  elysium: "#b8963c",
  adastra: "#8f74cc"
};

const { core, genlab, mechatron, elysium, adastra } = LINE_COLORS;

const ICONS = {
  lines: {
    core: ["lorc/radioactive", core],
    genlab: ["lorc/dna2", genlab],
    mechatron: ["lorc/gears", mechatron],
    elysium: ["delapouite/castle", elysium],
    adastra: ["lorc/rocket", adastra]
  },
  roles: {
    enforcer: ["lorc/fist", core],
    gearhead: ["lorc/spanner", core],
    stalker: ["delapouite/binoculars", core],
    fixer: ["delapouite/shaking-hands", core],
    dogHandler: ["delapouite/sitting-dog", core],
    chronicler: ["lorc/quill-ink", core],
    boss: ["lorc/queen-crown", core],
    grunt: ["delapouite/wheelbarrow", core],

    warrior: ["lorc/crossed-swords", genlab],
    seer: ["lorc/third-eye", genlab],
    healer: ["delapouite/healing", genlab],
    hunter: ["lorc/pocket-bow", genlab],
    scavenger: ["delapouite/backpack", genlab],

    battleRobot: ["delapouite/battle-mech", mechatron],
    cleaningRobot: ["delapouite/broom", mechatron],
    companionRobot: ["lorc/techno-heart", mechatron],
    coordinationRobot: ["delapouite/mesh-network", mechatron],
    industrialRobot: ["delapouite/factory-arm", mechatron],
    protocolRobot: ["lorc/scroll-unfurled", mechatron],
    scrapRobot: ["lorc/recycle", mechatron],
    securityRobot: ["andymeneely/police-badge", mechatron],

    investigator: ["lorc/magnifying-glass", elysium],
    officer: ["delapouite/police-officer-head", elysium],
    procurator: ["lorc/scales", elysium],
    scholar: ["lorc/open-book", elysium],
    soldier: ["skoll/winchester-rifle", elysium],
    technician: ["lorc/auto-repair", elysium],

    pilot: ["delapouite/plane-pilot", adastra]
  },
  kinds: {
    human: ["delapouite/person", elysium],
    mutant: ["lorc/biohazard", core],
    animal: ["lorc/paw", genlab],
    robot: ["lorc/vintage-robot", mechatron]
  },
  // Houses take the color of the House (data.js).
  houses: {
    warburg: ["delapouite/factory"],
    fortescue: ["lorc/checked-shield"],
    morningstar: ["lorc/drama-masks"],
    kilgore: ["lorc/fizzing-flask"]
  },
  animalTypes: {
    dog: ["lorc/wolf-head", "#a87f55"],
    cat: ["lorc/cat", "#d08a3c"],
    rat: ["delapouite/rat", "#8d8f96"],
    bear: ["delapouite/bear-head", "#a8734a"],
    ape: ["delapouite/gorilla", "#7d8694"],
    rabbit: ["delapouite/rabbit", "#bb8f86"],
    badger: ["caro-asercion/badger", "#8a949c"],
    reptile: ["lorc/gecko", "#5f9e45"],
    moose: ["caro-asercion/deer-head", "#b07848"]
  },
  // Ages: a sprout, a full tree and an old one. Same icons for humans and animals.
  ages: {
    young: ["lorc/sprout", "#6cab45"],
    middleAged: ["lorc/oak", "#4f9160"],
    old: ["lorc/dead-wood", "#a3814f"],
    youngster: ["lorc/sprout", "#6cab45"],
    mature: ["lorc/oak", "#4f9160"],
    elder: ["lorc/dead-wood", "#a3814f"]
  },
  attributes: {
    strength: ["delapouite/biceps", "#c8553d"],
    agility: ["lorc/run", "#5f9e45"],
    wits: ["lorc/brain", "#4a93b8"],
    empathy: ["lorc/charm", "#c46a94"],
    instinct: ["lorc/beast-eye", "#cf9a2c"],
    servos: ["lorc/mechanical-arm", "#c8553d"],
    stability: ["delapouite/robot-leg", "#5f9e45"],
    processor: ["lorc/processor", "#4a93b8"],
    network: ["delapouite/mesh-network", "#c46a94"]
  },
  chassis: {
    head: ["delapouite/robot-helmet", mechatron],
    torso: ["lorc/breastplate", mechatron],
    undercarriage: ["skoll/tank-tread", mechatron],
    scrap: ["lorc/recycle"],
    modules: ["lorc/jigsaw-piece"],
    armor: ["lorc/checked-shield"]
  },
  gear: {
    bullets: ["lorc/bullets", "#c9a24a"],
    grub: ["delapouite/opened-food-can", "#a8734a"],
    water: ["sbed/water-drop", "#4a93b8"],
    credits: ["delapouite/two-coins", "#b8963c"],
    arrows: ["lorc/arrow-flights", "#8a949c"],
    rockets: ["lorc/rocket", "#c8553d"],
    artifact: ["lorc/locked-chest", "#8f74cc"]
  },
  ui: {
    mutation: ["lorc/dna1", core]
  },
  // Buttons: the color says what each one does. Green goes on, red throws away, gold rolls.
  buttons: {
    back: ["delapouite/plain-arrow", "#5b9bd5"],
    next: ["delapouite/plain-arrow", "#6cb648"],
    create: ["delapouite/banging-gavel", "#f0882a"],
    startOver: ["delapouite/anticlockwise-rotation", "#d9604a"],
    findItems: ["lorc/magnifying-glass", "#5b9bd5"],
    roll: ["delapouite/rolling-dices", "#e0b03c"],
    rollAgain: ["delapouite/clockwise-rotation", "#e0b03c"],
    remove: ["delapouite/trash-can", "#d9604a"],
    read: ["lorc/open-book", "#b79f7a"],
    open: ["delapouite/expand", "#5b9bd5"],
    buddy: ["delapouite/shaking-hands", "#6cb648"],
    newPc: ["lorc/quill-ink", "#6cb648"],
    existingPc: ["delapouite/three-friends", "#5b9bd5"],
    copy: ["delapouite/checklist", "#5b9bd5"],
    todo: ["skoll/click", "#f0882a"],
    done: ["delapouite/confirmed", "#6cb648"]
  }
};

/**
 * The inline style of an icon, for <span class="mutant-chargen-icon" style="...">.
 * @param {string} group    key of ICONS
 * @param {string} id       key inside the group
 * @param {string} [color]  overrides the icon's own color
 */
export function iconStyle(group, id, color) {
  const [path, ownColor] = ICONS[group][id];
  // An absolute URL: inside a CSS variable a relative one would resolve against the stylesheet.
  const url = foundry.utils.getRoute(`modules/${MODULE_ID}/assets/icons/${path}.svg`);
  const tint = color ?? ownColor;
  return `--icon: url(${url});${tint ? ` --icon-color: ${tint};` : ""}`;
}

/** The styles of every button icon, by id. */
export const buttonIcons = () => Object.fromEntries(Object.keys(ICONS.buttons).map((id) => [id, iconStyle("buttons", id)]));

/** Every icon in use (group, id, path, color), to check the files, credit their authors and build the cover. */
export const ICON_FILES = Object.entries(ICONS).flatMap(([group, entries]) =>
  Object.entries(entries).map(([id, [path, color]]) => ({ group, id, path, color })));
