import { MODULE_ID } from "./constants.js";
import { FLOWS, ROLES, isLineAvailable, kindsForRole } from "./steps.js";

/**
 * The unfinished character of this user, so that closing the window or reloading the page loses nothing.
 * It is a user setting: each player has their own in each world, on any computer.
 */
const SETTING = "draft";

/** Raised when the answers are no longer kept the same way: older drafts are then ignored. */
const VERSION = 1;

/** How long to wait after a change, so that typing doesn't save every letter. */
const DELAY = 500;

let timer = null;

/** Register the setting. Called on the "init" hook, with the others. */
export function registerDraft() {
  game.settings.register(MODULE_ID, SETTING, { scope: "user", config: false, type: Object, default: {} });
}

async function store(draft) {
  clearTimeout(timer);
  timer = null;
  try {
    await game.settings.set(MODULE_ID, SETTING, draft);
  } catch (error) {
    // The wizard works without it.
    console.error(`${MODULE_ID} | Could not save the unfinished character`, error);
  }
}

/** Save the wizard's answers and its page. Nothing to keep before a role is chosen. */
export function saveDraft({ page, role, kind, stepIndex, data }) {
  if (!role) return null;
  return store(foundry.utils.deepClone({ version: VERSION, page, role: role.id, kind, stepIndex, data }));
}

/** Save it in a moment, with any other change made until then. */
export function saveDraftSoon(wizard) {
  clearTimeout(timer);
  timer = setTimeout(() => saveDraft(wizard), DELAY);
}

/** Forget the unfinished character. */
export function clearDraft() {
  return store({});
}

/**
 * What saveDraft kept, ready to put back in the wizard.
 * @returns {{page: string, role: object, kind: string|null, stepIndex: number, data: object}|null}
 *   null if there is none, or if its role can't be used now
 */
export function loadDraft() {
  const draft = foundry.utils.deepClone(game.settings.get(MODULE_ID, SETTING));
  if (draft?.version !== VERSION) return null;
  const role = ROLES.find(({ id }) => id === draft.role);
  if (!role || !isLineAvailable(role.line)) return null;
  const kind = kindsForRole(role).includes(draft.kind) ? draft.kind : null;
  const page = draft.page === "steps" && !kind ? "kind" : draft.page;
  const last = kind ? FLOWS[kind].steps.length - 1 : 0;
  const stepIndex = Math.clamp(draft.stepIndex, 0, last);
  return { page, role, kind, stepIndex, data: { picks: {}, rolls: {}, ...draft.data } };
}
