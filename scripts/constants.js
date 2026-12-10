export const MODULE_ID = "mutant-character-generator";
export const MODULE_TITLE = "Mutant Character Generator";
export const SYSTEM_ID = "mutant-year-zero";

/** Prefix of this module's texts in the lang files. */
export const I18N = "MUTANT_CHARGEN";

/** Translate one of this module's texts ("Wizard.Next" -> "MUTANT_CHARGEN.Wizard.Next"). */
export function i18n(key) {
  return game.i18n.localize(`${I18N}.${key}`);
}

/** Log helper prefixed with the module title. */
export function log(...args) {
  console.log(`${MODULE_TITLE} |`, ...args);
}
