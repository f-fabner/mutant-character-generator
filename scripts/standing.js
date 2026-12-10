/** Rank, Reputation and Hierarchy: the standing of a character among its own, calculated from earlier steps. */

/** Animals: rank by age, then the role (Genlab Alpha p. 21). Roles of other books don't change it. */
const RANK_AGE = { youngster: 2, mature: 4, elder: 6 };
const RANK_ROLE = { seer: 3, warrior: 2, healer: 1, hunter: 0, scavenger: -1 };
const RANK_TAINTED = -2;

/** Humans: Reputation by age, then the profession (Elysium p. 20) or the role from another book (p. 250). */
const REPUTATION_AGE = { young: 3, middleAged: 4, old: 5 };
const REPUTATION_ROLE = {
  investigator: 0, officer: 2, procurator: 1, scholar: 1, soldier: 0, technician: 0,
  boss: 2, chronicler: 1, grunt: -1, seer: 2, warrior: 1, healer: 1
};
const REPUTATION_PSIONIC = -2;

/** Robots: Hierarchy by model (Mechatron p. 22; the table calls the Companion Robot "Escort Robot"). */
const HIERARCHY_ROLE = {
  battleRobot: 2, cleaningRobot: 1, coordinationRobot: 5, companionRobot: 1,
  industrialRobot: 2, protocolRobot: 3, securityRobot: 4, scrapRobot: 0
};
/** Secondary function that raises it (Mechatron p. 66). */
const HIERARCHY_TOP_TIER = { name: "Top-Tier Unit", value: 2 };

/** Each part of the score: { source: "age" | "role" | "tainted" | "psionic" | "secondaryFunction", value, name? }. */
export function rankParts({ age, role, tainted }) {
  const parts = [{ source: "age", value: RANK_AGE[age] ?? 0 }, { source: "role", value: RANK_ROLE[role] ?? 0 }];
  if (tainted) parts.push({ source: "tainted", value: RANK_TAINTED });
  return parts;
}

export function reputationParts({ age, role, psionic }) {
  const parts = [{ source: "age", value: REPUTATION_AGE[age] ?? 0 }, { source: "role", value: REPUTATION_ROLE[role] ?? 0 }];
  if (psionic) parts.push({ source: "psionic", value: REPUTATION_PSIONIC });
  return parts;
}

export function hierarchyParts({ role, secondaryFunction }) {
  const parts = [{ source: "role", value: HIERARCHY_ROLE[role] ?? 0 }];
  if (secondaryFunction === HIERARCHY_TOP_TIER.name) parts.push({ source: "secondaryFunction", ...HIERARCHY_TOP_TIER });
  return parts;
}

/** The score, never below zero. */
export const total = (parts) => Math.max(0, parts.reduce((sum, part) => sum + part.value, 0));
