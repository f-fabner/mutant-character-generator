import { MODULE_ID, SYSTEM_ID } from "./constants.js";

/**
 * Dice for the wizard. Every roll goes to the chat, so the whole table sees it.
 * They are the Mutant: Year Zero system's own dice: db (base, yellow), ds (skill, green) and dg (gear, black).
 */

/** Dice read as digits, one color each: a D66 goes from 11 to 66, a D666 from 111 to 666. */
const DIGITS = { d66: "1db * 10 + 1ds", d666: "1db * 100 + 1ds * 10 + 1dg" };

/** "2d6" -> "2D6", "1d6" -> "D6": how the books write it. */
export function formulaLabel(formula) {
  return String(formula).replace(/^1d/, "D").replace("d", "D");
}

/** The system's name for each kind of die, used in its pictures. */
const DICE_TYPES = { b: "base", s: "skill", g: "gear" };

/**
 * Post a roll as a card like the system's own, without its Push button: these dice can't be pushed.
 * @param {Roll} roll
 * @param {object} card
 * @param {string} card.label     what was rolled
 * @param {string} [card.result]  the entry of the table
 * @param {string} card.alias     the character's name
 */
async function postCard(roll, { label, result, alias }) {
  const dice = roll.dice.flatMap((term) => term.results.map(({ result: value }) => ({
    type: DICE_TYPES[term.constructor.DENOMINATION], value
  })));
  const sum = !result && dice.length > 1 ? `${dice.map((die) => die.value).join(" + ")} = ` : "";
  const content = await foundry.applications.handlebars.renderTemplate(
    `modules/${MODULE_ID}/templates/roll.hbs`,
    { label, result, dice, sum, total: roll.total, system: SYSTEM_ID }
  );
  // The system's flag marks the message as one of its cards: dice modules restyle those, and don't make another card of it.
  const dicePool = dice.map(({ type, value }) => ({ diceType: type, value }));
  await roll.toMessage({ content, speaker: { alias }, flags: { [SYSTEM_ID]: { dicePool, rollName: label } } });
}

/** Roll a formula ("2d6") with base dice, post it to the chat as the character, and return the total. */
export async function rollToChat(formula, { label, alias }) {
  const roll = await new Roll(formula.replaceAll("d6", "db")).evaluate();
  await postCard(roll, { label, alias });
  return roll.total;
}

/** The position (from 0) of a D66 or D666 result in its table: 11 -> 0, 16 -> 5, 21 -> 6. */
const tableIndex = (total) => [...String(total)].reduce((index, digit) => index * 6 + Number(digit) - 1, 0);

/**
 * Roll on a table of equally likely entries, again until the result is on the table and not excluded.
 * Only the final roll goes to the chat.
 * @param {"d66"|"d666"} dice
 * @param {(string|string[])[]} table  the entries, in order
 * @param {object} options
 * @param {number} [options.size]      how many numbers each entry takes
 * @param {string[]} [options.exclude] first names of entries to re-roll
 * @param {string} options.label      what is rolled, for the chat
 * @param {string} options.alias      the character's name
 * @returns {Promise<{total: number, id: string}>}
 */
export async function rollOnTable(dice, table, { size = 1, exclude = [], label, alias }) {
  for (;;) {
    const roll = await new Roll(DIGITS[dice]).evaluate();
    const entry = table[Math.floor(tableIndex(roll.total) / size)];
    const id = entry && [entry].flat()[0];
    if (!id || exclude.includes(id)) continue;
    await postCard(roll, { label, result: id, alias });
    return { total: roll.total, id };
  }
}
