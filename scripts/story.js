import { i18n } from "./constants.js";

/**
 * Ideas for what the player writes: appearance, relationships, big dream and, for robots, personality.
 * Written by the author of this module, with nothing from the books. They are in the lang files, under "Ideas",
 * as one text per list with one idea per line.
 */
const ideas = (key) => i18n(`Ideas.${key}`).split("\n");

/** Which lists of appearance each kind has. A human of Elysium wears a uniform instead of clothing. */
const LOOKS = {
  mutant: ["face", "body", "clothing"],
  animal: ["face", "body", "clothing"],
  human: ["face", "body", "uniform"],
  robot: ["color", "voice", "features"]
};

/**
 * The ideas of a role:
 * - pcs:    completes a sentence that starts with the other character's name
 * - hate / protect: an NPC
 * - dreams: the big dream
 */
export const roleIdeas = (role, list) => ideas(`Roles.${role}.${list}`);

/** Robot personalities, the same list for every model. */
export const personalityIdeas = () => ideas("Personality");

/** The appearance ideas of a kind: [category, ideas]. */
export const lookIdeas = (kind) => LOOKS[kind].map((category) => [category, ideas(`Looks.${category}`)]);
