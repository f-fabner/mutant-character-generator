import { MODULE_ID } from "./constants.js";
import { LANGUAGES } from "./language.js";
import { ItemCheck } from "./check.js";
import { registerDraft } from "./draft.js";

/** Draw the open wizard again, looking every Item up again. */
function refreshWizard() {
  const wizard = foundry.applications.instances.get(`${MODULE_ID}-wizard`);
  wizard?.finder.reset();
  wizard?.render();
}

/** Open Game Settings on this module's page. */
export async function openModuleSettings() {
  // An open Game Settings window is closed first, so the new one opens on our page.
  await foundry.applications.instances.get("settings-config")?.close();
  const { SettingsConfig } = foundry.applications.settings;
  return new SettingsConfig({ initialCategory: MODULE_ID }).render({ force: true });
}

/** Register all module settings. Called on the "init" hook. */
export function registerSettings() {
  registerDraft();

  game.settings.registerMenu(MODULE_ID, "check", {
    name: "MUTANT_CHARGEN.Settings.Check.Name",
    hint: "MUTANT_CHARGEN.Settings.Check.Hint",
    label: "MUTANT_CHARGEN.Settings.Check.Label",
    icon: "fa-solid fa-list-check",
    type: ItemCheck,
    restricted: true
  });

  // Game lines whose Items were all found in the last check of the GM (see isLineAvailable).
  game.settings.register(MODULE_ID, "completeLines", {
    scope: "world",
    config: false,
    type: Array,
    default: [],
    onChange: refreshWizard
  });

  // The Items the GM chose for a name that wasn't found (see findEntry in items.js).
  game.settings.register(MODULE_ID, "chosenItems", {
    scope: "world",
    config: false,
    type: Object,
    default: {},
    onChange: refreshWizard
  });

  game.settings.register(MODULE_ID, "language", {
    name: "MUTANT_CHARGEN.Settings.Language.Name",
    hint: "MUTANT_CHARGEN.Settings.Language.Hint",
    scope: "client",
    config: true,
    type: String,
    choices: Object.fromEntries(LANGUAGES.map((code) => [code, `MUTANT_CHARGEN.Languages.${code}`])),
    default: "auto",
    requiresReload: true
  });

  game.settings.register(MODULE_ID, "debug", {
    name: "MUTANT_CHARGEN.Settings.Debug.Name",
    hint: "MUTANT_CHARGEN.Settings.Debug.Hint",
    scope: "client",
    config: true,
    type: Boolean,
    default: false
  });
}
