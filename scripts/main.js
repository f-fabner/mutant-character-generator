import { MODULE_ID, SYSTEM_ID, i18n, log } from "./constants.js";
import { registerSettings } from "./settings.js";
import { applyModuleLanguage } from "./language.js";
import { registerSocket } from "./actor.js";
import { openWizard } from "./wizard.js";
import { checkItems, openCheck } from "./check.js";

Hooks.once("init", () => {
  log("Initializing");
  registerSettings();
  game.modules.get(MODULE_ID).api = { openWizard, openCheck, checkItems };
});

Hooks.once("i18nInit", applyModuleLanguage);

Hooks.once("ready", () => {
  if (game.system.id !== SYSTEM_ID) {
    ui.notifications.warn(i18n("WrongSystem"));
  }
  registerSocket();
  if (game.settings.get(MODULE_ID, "debug")) log("Debug mode enabled");
});

// Button at the bottom of the Actors directory that opens the wizard.
Hooks.on("renderActorDirectory", (_app, html) => {
  const root = html instanceof HTMLElement ? html : html[0];
  if (!root || root.querySelector(`.${MODULE_ID}-open`)) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = `${MODULE_ID}-open`;
  button.innerHTML = `<i class="fa-solid fa-user-plus"></i> ${i18n("Wizard.Open")}`;
  button.addEventListener("click", () => openWizard());
  const footer = root.querySelector(".directory-footer") ?? root;
  footer.append(button);
});
