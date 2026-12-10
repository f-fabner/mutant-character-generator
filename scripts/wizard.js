import { MODULE_ID, i18n } from "./constants.js";
import { FLOWS, KINDS, LINES, ROLES, isLineAvailable, kindsForRole } from "./steps.js";
import {
  AGES, ANIMAL_TYPES, ATTRIBUTES, ATTRIBUTE_MAX, ATTRIBUTE_MIN, CHASSIS_PARTS, CHASSIS_SLOTS, HOUSES, KEY_ATTRIBUTE_MAX,
  MUTANT_ATTRIBUTE_POINTS, NO_SERIAL_ROLES, ROBOT_ATTRIBUTES, ROLE_NAMES,
  chassisTotals, randomLabNumber, randomSerial, roleAttribute
} from "./data.js";
import { actorData, createCharacter } from "./actor.js";
import { completeItems, openCheck } from "./check.js";
import { clearDraft, loadDraft, saveDraft, saveDraftSoon } from "./draft.js";
import { buttonIcons, iconStyle } from "./icons.js";
import { SKILL_MAX, SPECIALIST_MIN, skillPoints, skillsFor } from "./skills.js";
import { ItemFinder } from "./items.js";
import { PAGES, searchText } from "./pages.js";
import { openModuleSettings } from "./settings.js";
import { lookIdeas } from "./story.js";

const { ApplicationV2, DialogV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Choice steps: the options they offer to each kind. */
const CHOICES = {
  house: () => HOUSES,
  animalType: () => ANIMAL_TYPES,
  age: (kind) => AGES[kind]
};

/** The steps that spread skill points: skills, or programs for a robot. */
const SKILL_STEPS = ["skills", "programs"];

/** A localized text with values, inside MUTANT_CHARGEN. */
const format = (key, values) => game.i18n.format(`MUTANT_CHARGEN.${key}`, values);

/** The text of an Item's description, without its HTML. */
const plainText = (html) => new DOMParser().parseFromString(html, "text/html").body.textContent.replace(/\s+/g, " ").trim();

/**
 * The character creation wizard. Pages, in order:
 * 1. "role":  every role, grouped by game line. Clicking one goes to the next page.
 * 2. "kind":  human, mutant or animal, or only robot for a robot role.
 * 3. "steps": one page per step of that kind's flow.
 *
 * The first steps (house, animalType, age, name, chassis, appearance, attributes, skills) are drawn here.
 * From the talent onwards each step is a list of blocks, in pages.js.
 */
export class CharacterWizard extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: `${MODULE_ID}-wizard`,
    classes: [`${MODULE_ID}-wizard`],
    window: { title: "MUTANT_CHARGEN.Wizard.Title", icon: "fa-solid fa-user-plus", resizable: true },
    position: { width: 720, height: "auto" },
    actions: {
      pickRole: CharacterWizard.#onPickRole,
      pickKind: CharacterWizard.#onPickKind,
      choose: CharacterWizard.#onChoose,
      useExample: CharacterWizard.#onUseExample,
      addLook: CharacterWizard.#onAddLook,
      pickPart: CharacterWizard.#onPickPart,
      reroll: CharacterWizard.#onReroll,
      changePoint: CharacterWizard.#onChangePoint,
      findItems: () => openCheck(),
      createItems: CharacterWizard.#onCreateItems,
      pickItem: CharacterWizard.#onPickItem,
      unfoldItem: CharacterWizard.#onUnfoldItem,
      openItem: CharacterWizard.#onOpenItem,
      roll: CharacterWizard.#onRoll,
      clearRoll: CharacterWizard.#onClearRoll,
      setOption: CharacterWizard.#onSetOption,
      useText: CharacterWizard.#onUseText,
      addPc: CharacterWizard.#onAddPc,
      togglePicker: CharacterWizard.#onTogglePicker,
      removePc: CharacterWizard.#onRemovePc,
      setBuddy: CharacterWizard.#onSetBuddy,
      useRelationship: CharacterWizard.#onUseRelationship,
      startOver: CharacterWizard.#onStartOver,
      next: CharacterWizard.#onNext,
      back: CharacterWizard.#onBack
    }
  };

  static PARTS = {
    main: { template: `modules/${MODULE_ID}/templates/wizard.hbs` }
  };

  /** Current page: "role", "kind" or "steps". */
  page = "role";

  /** The chosen role (entry of ROLES), or null. */
  role = null;

  /** The chosen character kind (key of FLOWS), or null. */
  kind = null;

  /** Index of the current step in the chosen flow. */
  stepIndex = 0;

  /**
   * Answers collected so far, keyed by step id.
   * - house, animalType, age: the chosen option id
   * - name: { first, number, serial }
   * - appearance: free text (flavor only, goes to the sheet as information)
   * - chassis: { head, torso, undercarriage } chassis part ids (robots)
   * - attributes: { [attribute]: score } (flesh-and-blood kinds)
   * - skills: { [skill key]: level } (programs for robots)
   * - picks: { [list]: [ids] } what was picked in each list of Items (pages.js); the id is the English name
   * - rolls: { [key]: { total, id? } } dice already rolled, with the entry for a roll on a table
   * - party: [{ name, text, buddy }] the other player characters
   * - the rest are texts and options of pages.js: hate, protect, dream, personality, den, home, tainted, psionic...
   */
  data = { picks: {}, rolls: {} };

  /** Finds the player's own Items by name. */
  finder = new ItemFinder();

  /** Ids of the Items whose text is unfolded, in long lists. */
  unfolded = new Set();

  /** Whether the list of existing characters is open, in the relationships page. */
  pickingPc = false;

  /** The blocks of the current page, if the step is one of pages.js. */
  #blocks = [];

  /** The row of the relationships page that a suggestion goes to. */
  #activePc = null;

  /** Whether dice are being rolled, so a double click doesn't roll twice. */
  #rolling = false;

  /** Whether the character is being created, for the same reason. */
  #creating = false;

  /** Whether the character was created: there is nothing unfinished to keep anymore. */
  #created = false;

  /** Go on with the character this user didn't finish, if there is one. */
  resume() {
    const draft = loadDraft();
    if (!draft) return;
    Object.assign(this, draft);
    ui.notifications.info(i18n("Wizard.Resumed"));
  }

  /** A mutated animal that is also "tainted" by a mutation (Genlab Alpha p. 21). */
  get isTainted() {
    return this.kind === "animal" && this.data.tainted === "yes";
  }

  /** A human with a psionic mutation instead of contacts (Elysium p. 20). */
  get isPsionic() {
    return this.kind === "human" && this.data.psionic === "yes";
  }

  get flow() {
    return this.kind ? FLOWS[this.kind] : null;
  }

  get step() {
    return this.flow?.steps[this.stepIndex] ?? null;
  }

  /* -------------------------------------------- */
  /*  Rendering                                   */
  /* -------------------------------------------- */

  async _prepareContext() {
    const context = { isRole: this.page === "role", isKind: this.page === "kind", isSteps: this.page === "steps" };
    context.canStartOver = !!this.role;
    context.icons = buttonIcons();
    if (this.role) context.roleLabel = i18n(`Roles.${this.role.id}`);
    if (this.kind) context.kindLabel = i18n(`Kinds.${this.kind}`);

    if (this.page === "role") Object.assign(context, { lines: this.#roleContext(), isGM: game.user.isGM });
    else if (this.page === "kind") context.kinds = this.#kindContext();
    else Object.assign(context, await this.#stepContext());
    return context;
  }

  /** The roles by book. The first book that can't be used carries the notice about it. */
  #roleContext() {
    const firstMissing = LINES.find((line) => !isLineAvailable(line));
    return LINES.map((line) => ({
      id: line,
      label: i18n(`Lines.${line}`),
      icon: iconStyle("lines", line),
      available: isLineAvailable(line),
      notice: line === firstMissing,
      roles: ROLES.filter((role) => role.line === line).map((role) => ({
        id: role.id,
        label: i18n(`Roles.${role.id}`),
        icon: iconStyle("roles", role.id)
      }))
    }));
  }

  #kindContext() {
    const allowed = kindsForRole(this.role);
    return KINDS.filter((kind) => allowed.includes(kind)).map((id) => ({
      id,
      label: i18n(`Kinds.${id}`),
      icon: iconStyle("kinds", id)
    }));
  }

  async #stepContext() {
    const steps = this.flow.steps;
    const step = this.step;
    const context = {
      step: { ...step, label: i18n(`Steps.${step.id}`) },
      stepNumber: this.stepIndex + 1,
      stepCount: steps.length,
      isLast: this.stepIndex === steps.length - 1,
      isChoice: step.id in CHOICES,
      isName: step.kind === "name",
      isAppearance: step.id === "appearance",
      isChassis: step.id === "chassis",
      isPoints: step.id === "attributes" || this.#isSkills
    };
    this.#blocks = step.id in PAGES ? await PAGES[step.id](this) : [];
    context.blocks = this.#blocks;
    if (context.isPoints) context.points = this.#isSkills ? this.#skillsContext() : this.#attributesContext();
    if (context.isChassis) context.chassis = await this.#chassisContext();
    if (context.isChoice) context.options = this.#choiceOptions(step.id);
    if (context.isName) {
      context.name = this.#nameContext();
    }
    if (context.isAppearance) context.appearance = await this.#appearanceContext();
    return context;
  }

  /** Whether the current step spreads skill points: skills, or programs for a robot. */
  get #isSkills() {
    return SKILL_STEPS.includes(this.step?.id);
  }

  /** The appearance page: free text, plus suggestions to click. A robot's chassis parts come first. */
  async #appearanceContext() {
    const context = {
      text: this.data.appearance ?? "",
      groups: lookIdeas(this.kind).map(([category, items]) => (
        { category, label: i18n(`Appearance.Categories.${category}`), items }))
    };
    if (this.kind === "human") {
      const house = HOUSES.find((h) => h.id === this.data.house);
      if (house) {
        context.note = game.i18n.format("MUTANT_CHARGEN.Appearance.UniformNote", {
          house: i18n(`Houses.${house.id}.Name`),
          color: house.colorName
        });
      }
    }
    if (this.kind === "robot") {
      const items = (await Promise.all(this.#chosenParts().map((part) => this.#partText(part)))).filter(Boolean);
      if (items.length) {
        context.note = i18n("Appearance.ChassisNote");
        context.groups.unshift({ category: "chassis", wide: true, label: i18n("Appearance.Categories.chassis"), items });
      }
    }
    return context;
  }

  /** The chassis parts chosen so far, in slot order. */
  #chosenParts() {
    const choice = this.data.chassis ?? {};
    return CHASSIS_SLOTS.map((slot) => CHASSIS_PARTS[slot].find((p) => p.id === choice[slot])).filter(Boolean);
  }

  /** The description of a chassis part, from the player's own Item. Empty if there is none. */
  async #partText({ name }) {
    return plainText((await this.finder.find(name, "chassis", "mechatron")).description);
  }

  /** The chassis page: three lists of parts (head, torso, undercarriage) and the totals. */
  async #chassisContext() {
    const choice = this.data.chassis ?? {};
    const totals = chassisTotals(choice);
    const complete = CHASSIS_SLOTS.every((slot) => choice[slot]);
    return {
      slots: await Promise.all(CHASSIS_SLOTS.map(async (slot) => ({
        id: slot,
        label: i18n(`Chassis.Slots.${slot}`),
        icon: iconStyle("chassis", slot),
        parts: await Promise.all(CHASSIS_PARTS[slot].map(async (p) => (
          { ...p, description: await this.#partText(p), selected: p.id === choice[slot] })))
      }))),
      attributes: ROBOT_ATTRIBUTES.map((key) => ({
        key,
        label: i18n(`Attributes.${key}`),
        icon: iconStyle("attributes", key),
        value: totals[key]
      })),
      scrapIcon: iconStyle("chassis", "scrap"),
      modulesIcon: iconStyle("chassis", "modules"),
      armorIcon: iconStyle("chassis", "armor"),
      modules: totals.modules,
      armor: totals.armor,
      complete,
      lowAttribute: complete && ROBOT_ATTRIBUTES.some((key) => totals[key] < 1)
    };
  }

  /**
   * Add a suggestion to the appearance text, on the line of its category
   * ("Face: broken nose, dead eyes"). The line is created if it doesn't exist yet.
   */
  #addLook(category, item) {
    const label = i18n(`Appearance.Categories.${category}`);
    const lines = (this.data.appearance ?? "").split("\n").filter((line) => line.trim());
    const index = lines.findIndex((line) => line.startsWith(`${label}:`));
    if (index === -1) lines.push(`${label}: ${item}`);
    else if (!lines[index].includes(item)) lines[index] += `, ${item}`;
    this.data.appearance = lines.join("\n");
  }

  #choiceOptions(stepId) {
    const selected = this.data[stepId];
    const attributeKey = (attribute) => i18n(`Attributes.${attribute}`);
    if (stepId === "house") {
      return HOUSES.map((house) => ({
        id: house.id,
        label: i18n(`Houses.${house.id}.Name`),
        description: i18n(`Houses.${house.id}.Description`),
        detail: `${i18n("Wizard.Predisposition")}: ${attributeKey(house.attribute)}`,
        color: house.color,
        icon: iconStyle("houses", house.id, house.color),
        selected: house.id === selected
      }));
    }
    if (stepId === "age") {
      return AGES[this.kind].map((age) => ({
        id: age.id,
        label: i18n(`Ages.${age.id}.Name`),
        description: i18n(`Ages.${age.id}.Description`),
        detail: age.years ? format("Ages.Years", { years: age.years }) : "",
        points: [
          { value: age.attributePoints, label: i18n("Ages.AttributePoints") },
          { value: age.skillPoints, label: i18n("Ages.SkillPoints") }
        ],
        icon: iconStyle("ages", age.id),
        selected: age.id === selected
      }));
    }
    return ANIMAL_TYPES.map((type) => ({
      id: type.id,
      label: i18n(`AnimalTypes.${type.id}.Name`),
      description: i18n(`AnimalTypes.${type.id}.Species`),
      detail: `${i18n("Wizard.KeyAttribute")}: ${attributeKey(type.attribute)}`,
      icon: iconStyle("animalTypes", type.id),
      selected: type.id === selected
    }));
  }

  /** How many points this character spreads over the attributes: by age, or fixed for a mutant. */
  get attributePoints() {
    if (this.kind === "mutant") return MUTANT_ATTRIBUTE_POINTS;
    return AGES[this.kind]?.find((age) => age.id === this.data.age)?.attributePoints ?? 0;
  }

  /** The attributes that may start at 5: the role's and, for an animal, also the animal type's. */
  get keyAttributes() {
    const keys = new Set([roleAttribute(this.role.id, this.kind)]);
    const type = this.kind === "animal" && ANIMAL_TYPES.find((t) => t.id === this.data.animalType);
    if (type) keys.add(type.attribute);
    return [...keys];
  }

  /**
   * The attribute scores, all at the minimum on first use. An earlier answer may have changed since
   * (role, animal type), so a score above what is allowed now comes down, and its points are free again.
   */
  #attributeScores() {
    const scores = (this.data.attributes ??= {});
    const keys = this.keyAttributes;
    for (const key of ATTRIBUTES[this.kind]) {
      const max = keys.includes(key) ? KEY_ATTRIBUTE_MAX : ATTRIBUTE_MAX;
      scores[key] = Math.min(scores[key] ?? ATTRIBUTE_MIN, max);
    }
    return scores;
  }

  /** Points still to spend. Negative if the age changed to one with fewer points. */
  get attributePointsLeft() {
    const scores = this.#attributeScores();
    return this.attributePoints - ATTRIBUTES[this.kind].reduce((sum, key) => sum + scores[key], 0);
  }

  /** The highest score an attribute can have now. Only one attribute can be at 5. */
  #attributeMax(key) {
    const scores = this.#attributeScores();
    const otherAtFive = ATTRIBUTES[this.kind].some((other) => other !== key && scores[other] === KEY_ATTRIBUTE_MAX);
    return this.keyAttributes.includes(key) && !otherAtFive ? KEY_ATTRIBUTE_MAX : ATTRIBUTE_MAX;
  }

  /** The attributes page: one row per attribute with its score, its limits and why it is a key attribute. */
  #attributesContext() {
    const scores = this.#attributeScores();
    const left = this.attributePointsLeft;
    const keys = this.keyAttributes;
    const names = keys.map((key) => i18n(`Attributes.${key}`));
    return {
      total: this.attributePoints,
      left,
      over: left < 0,
      done: left === 0,
      tooMany: i18n("AttributePoints.TooMany"),
      source: this.kind === "mutant"
        ? format("AttributePoints.MutantSource", { points: MUTANT_ATTRIBUTE_POINTS })
        : format("AttributePoints.AgeSource", { points: this.attributePoints, age: i18n(`Ages.${this.data.age}.Name`) }),
      rule: names.length > 1
        ? format("AttributePoints.RuleTwoKeys", { first: names[0], second: names[1] })
        : format("AttributePoints.RuleOneKey", { key: names[0] }),
      rows: ATTRIBUTES[this.kind].map((key) => ({
        key,
        label: i18n(`Attributes.${key}`),
        icon: iconStyle("attributes", key),
        value: scores[key],
        tags: this.#attributeTags(key),
        pips: Array.from({ length: KEY_ATTRIBUTE_MAX }, (_, i) => ({
          filled: i < scores[key],
          locked: i >= this.#attributeMax(key)
        })),
        canRaise: left > 0 && scores[key] < this.#attributeMax(key),
        canLower: scores[key] > ATTRIBUTE_MIN
      }))
    };
  }

  /** Why an attribute matters to this character: key of the role, key of the animal type, House predisposition. */
  #attributeTags(key) {
    const tags = [];
    if (key === roleAttribute(this.role.id, this.kind)) {
      tags.push({ label: format("AttributePoints.KeyOf", { source: i18n(`Roles.${this.role.id}`) }) });
    }
    if (this.kind === "animal") {
      const type = ANIMAL_TYPES.find((t) => t.id === this.data.animalType);
      if (type?.attribute === key) {
        tags.push({ label: format("AttributePoints.KeyOf", { source: i18n(`AnimalTypes.${type.id}.Name`) }) });
      }
    }
    if (this.kind === "human") {
      const house = HOUSES.find((h) => h.id === this.data.house);
      if (house?.attribute === key) {
        tags.push({
          label: format("AttributePoints.HouseTag", { house: i18n(`Houses.${house.id}.Name`) }),
          tooltip: i18n("AttributePoints.HouseHint"),
          minor: true
        });
      }
    }
    return tags;
  }

  /**
   * The skill levels, 0 on first use and 1 in the specialist skill of the role.
   * Only this role's skills count: after a role change, the points of the old specialist skill are free again.
   */
  #skillLevels() {
    const levels = (this.data.skills ??= {});
    for (const { key, specialist } of skillsFor(this.role.id, this.kind)) {
      levels[key] = Math.max(levels[key] ?? 0, specialist ? SPECIALIST_MIN : 0);
    }
    return levels;
  }

  /** Skill points still to spend. Negative if the age changed to one with fewer points. */
  get skillPointsLeft() {
    const levels = this.#skillLevels();
    const spent = skillsFor(this.role.id, this.kind).reduce((sum, { key }) => sum + levels[key], 0);
    return skillPoints(this.kind, this.data.age) - spent;
  }

  /** The skills page (programs for robots): one row per skill, the specialist skill of the role first. */
  #skillsContext() {
    const levels = this.#skillLevels();
    const left = this.skillPointsLeft;
    const total = skillPoints(this.kind, this.data.age);
    const robot = this.kind === "robot";
    const skills = skillsFor(this.role.id, this.kind);
    const role = i18n(`Roles.${this.role.id}`);
    let source = format(robot ? "SkillPoints.RobotSource" : "SkillPoints.MutantSource", { points: total });
    if (this.data.age) source = format("SkillPoints.AgeSource", { points: total, age: i18n(`Ages.${this.data.age}.Name`) });
    return {
      total,
      left,
      over: left < 0,
      done: left === 0,
      tooMany: i18n("SkillPoints.TooMany"),
      source,
      rule: format(robot ? "SkillPoints.RobotRule" : "SkillPoints.Rule", { role, skill: skills[0].name }),
      compact: true,
      rows: skills.map((skill) => {
        const value = levels[skill.key];
        const min = skill.specialist ? SPECIALIST_MIN : 0;
        return {
          key: skill.key,
          label: skill.name,
          same: skill.same,
          detail: i18n(`Attributes.${skill.attribute}`),
          icon: iconStyle("attributes", skill.attribute),
          specialist: skill.specialist,
          value,
          tags: skill.specialist ? [{ label: format("SkillPoints.SpecialistTag", { role }) }] : [],
          pips: Array.from({ length: SKILL_MAX }, (_, i) => ({ filled: i < value })),
          canRaise: left > 0 && value < SKILL_MAX,
          canLower: value > min
        };
      })
    };
  }

  /** Everything the name page needs: the rule for this kind, the examples and the full name. */
  #nameContext() {
    const name = this.#nameData();
    const context = { first: name.first, kind: this.kind };

    if (this.kind === "animal") {
      const type = ANIMAL_TYPES.find((t) => t.id === this.data.animalType);
      context.rule = i18n("Name.Rules.animal");
      context.typeRule = type ? i18n(`AnimalTypes.${type.id}.Names`) : "";
      context.examples = type?.examples ?? [];
      context.number = name.number;
      context.showNumber = true;
    } else if (this.kind === "human") {
      const house = HOUSES.find((h) => h.id === this.data.house);
      context.rule = i18n("Name.Rules.human");
      context.surname = house ? i18n(`Houses.${house.id}.Name`) : "";
      context.examples = ROLE_NAMES[this.role.id] ?? [];
    } else if (this.kind === "robot") {
      const serial = !NO_SERIAL_ROLES.includes(this.role.id);
      context.rule = i18n(serial ? "Name.Rules.robot" : "Name.Rules.junkRobot");
      context.examples = ROLE_NAMES[this.role.id] ?? [];
      context.showSerial = serial;
      context.serial = name.serial;
    } else {
      context.rule = i18n("Name.Rules.mutant");
      context.examples = ROLE_NAMES[this.role.id] ?? [];
    }
    context.fullName = this.fullName;
    return context;
  }

  /** The name answers, created on first use with a random lab number and serial. */
  #nameData() {
    this.data.name ??= { first: "", number: randomLabNumber(), serial: randomSerial() };
    return this.data.name;
  }

  /** The character's full name, as it will go on the sheet. */
  get fullName() {
    const name = this.data.name;
    const first = name?.first?.trim();
    if (!first) return "";
    if (this.kind === "animal") return `${first} ${name.number}`.trim();
    if (this.kind === "human") {
      const house = HOUSES.find((h) => h.id === this.data.house);
      return house ? `${first} ${i18n(`Houses.${house.id}.Name`)}` : first;
    }
    if (this.kind === "robot" && !NO_SERIAL_ROLES.includes(this.role.id)) return `${first} ${name.serial}`.trim();
    return first;
  }

  /** A gear in the title bar opens the module's settings, where each player chooses the language. */
  _onFirstRender(context, options) {
    super._onFirstRender(context, options);
    const header = this.element.querySelector(".window-header");
    if (!header) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "header-control icon fa-solid fa-gear";
    button.dataset.tooltip = i18n("Settings.Language.Name");
    button.setAttribute("aria-label", button.dataset.tooltip);
    button.addEventListener("click", () => openModuleSettings());
    header.insertBefore(button, header.querySelector('[data-action="close"]'));
  }

  /** Closing the window keeps the answers for the next time. */
  _onClose(options) {
    super._onClose(options);
    if (!this.#created) saveDraft(this);
  }

  /**
   * Keep typed values in this.data, and refresh the full-name preview as the player types.
   * Every other answer draws the window again, so this is also where the draft is saved.
   */
  _onRender(context, options) {
    super._onRender(context, options);
    this.#keepDraft();
    for (const input of this.element.querySelectorAll("input[data-field], [data-bind], input[data-pc]")) {
      input.addEventListener("input", () => this.#keepDraft());
    }
    for (const input of this.element.querySelectorAll("input[data-field]")) {
      input.addEventListener("input", () => {
        const field = input.dataset.field;
        this.#nameData()[field] = field === "serial" ? input.value.toUpperCase() : input.value;
        this.#updatePreview();
      });
    }
    for (const input of this.element.querySelectorAll("[data-bind]")) {
      input.addEventListener("input", () => {
        this.data[input.dataset.bind] = input.value;
      });
    }
    const filter = this.element.querySelector("[data-filter]");
    filter?.addEventListener("input", () => {
      const words = searchText(filter.value).split(" ");
      for (const button of this.element.querySelectorAll("[data-search]")) {
        button.hidden = !words.every((word) => button.dataset.search.includes(word));
      }
    });
    for (const input of this.element.querySelectorAll("input[data-pc]")) {
      const pc = Number(input.dataset.pc);
      input.addEventListener("input", () => {
        this.data.party[pc][input.dataset.key] = input.value;
      });
      input.addEventListener("focus", () => {
        this.#activePc = pc;
      });
    }
  }

  #keepDraft() {
    if (!this.#created) saveDraftSoon(this);
  }

  #updatePreview() {
    const preview = this.element.querySelector(".mutant-chargen-fullname");
    if (preview) preview.textContent = this.fullName || "—";
  }

  /* -------------------------------------------- */
  /*  Actions                                     */
  /* -------------------------------------------- */

  /** Create the generic Items and draw the roles again. */
  static async #onCreateItems(_event, target) {
    target.disabled = true;
    try {
      await completeItems();
    } finally {
      this.finder.reset();
      this.render();
    }
  }

  static #onPickRole(_event, target) {
    const role = ROLES.find((r) => r.id === target.dataset.role);
    if (!role || !isLineAvailable(role.line)) return;
    this.role = role;
    // A role change can rule out the kind picked before (robot vs flesh and blood).
    if (this.kind && !kindsForRole(this.role).includes(this.kind)) this.kind = null;
    this.page = "kind";
    this.render();
  }

  static #onPickKind(_event, target) {
    const kind = target.dataset.kind;
    // Ages, attributes and skills are not the same for every kind.
    if (kind !== this.kind) {
      delete this.data.age;
      delete this.data.attributes;
      delete this.data.skills;
    }
    this.kind = kind;
    this.page = "steps";
    this.#goTo(0);
  }

  /** Pick an option of a choice step (House, animal type, age) and go to the next step. */
  static #onChoose(_event, target) {
    this.data[this.step.id] = target.dataset.value;
    CharacterWizard.#onNext.call(this);
  }

  /** Put an example name in the name field. */
  static #onUseExample(_event, target) {
    this.#nameData().first = target.dataset.value;
    this.render();
  }

  /** Add an appearance suggestion to the text. */
  static #onAddLook(_event, target) {
    this.#addLook(target.dataset.category, target.dataset.value);
    this.render();
  }

  /** Pick a chassis part for one slot (head, torso or undercarriage). */
  static #onPickPart(_event, target) {
    this.data.chassis ??= {};
    this.data.chassis[target.dataset.slot] = target.dataset.value;
    this.render();
  }

  /** One point more or less in an attribute or a skill, within the limits. */
  static #onChangePoint(_event, target) {
    const page = this.#isSkills ? this.#skillsContext() : this.#attributesContext();
    const row = page.rows.find((r) => r.key === target.dataset.key);
    const up = target.dataset.delta === "1";
    if (!(up ? row.canRaise : row.canLower)) return;
    const values = this.#isSkills ? this.#skillLevels() : this.#attributeScores();
    values[row.key] += up ? 1 : -1;
    this.render();
  }

  /** Pick or drop an Item. Stays on the page, so the player can compare. */
  static #onPickItem(_event, target) {
    const { key, id } = target.closest("[data-id]").dataset;
    const { limit } = this.#blocks.find((block) => block.key === key);
    const picks = this.data.picks[key];
    if (picks.includes(id)) picks.splice(picks.indexOf(id), 1);
    else if (limit === 1) this.data.picks[key] = [id];
    else if (picks.length < limit) picks.push(id);
    else {
      ui.notifications.warn(format("Items.Full", { total: limit }));
      return;
    }
    this.render();
  }

  /** Show or hide the text of an Item in a long list. */
  static #onUnfoldItem(_event, target) {
    const { id } = target.closest("[data-id]").dataset;
    if (!this.unfolded.delete(id)) this.unfolded.add(id);
    this.render();
  }

  /** Open the sheet of an Item. */
  static async #onOpenItem(_event, target) {
    const item = await fromUuid(target.closest("[data-uuid]").dataset.uuid);
    item?.sheet.render({ force: true });
  }

  /** Roll the dice of a row and keep the result. */
  static async #onRoll(_event, target) {
    const { key } = target.dataset;
    const row = this.#blocks.flatMap((block) => block.rows ?? []).find((r) => r.key === key);
    if (this.#rolling || (row.done && !row.canReroll)) return;
    this.#rolling = true;
    try {
      this.data.rolls[key] = await row.roll();
      // At once: a roll is not to be lost, or made again, by reloading the page.
      await saveDraft(this);
    } finally {
      this.#rolling = false;
    }
    this.render();
  }

  /** Take back an optional roll (GM only). */
  static #onClearRoll(_event, target) {
    delete this.data.rolls[target.dataset.key];
    this.render();
  }

  /** Pick one value of a toggle. */
  static #onSetOption(_event, target) {
    const { field, value } = target.dataset;
    if (this.#blocks.find((block) => block.field === field)?.locked) return;
    this.data[field] = value;
    this.render();
  }

  /** Put a suggestion in its text field. */
  static #onUseText(_event, target) {
    this.data[target.dataset.field] = target.dataset.value;
    this.render();
  }

  /** Add another player character, by name or empty. An empty row is used first. */
  static #onAddPc(_event, target) {
    const { party } = this.data;
    const name = target.dataset.name ?? "";
    const empty = name && party.find((pc) => !pc.name.trim());
    if (empty) empty.name = name;
    else party.push({ name, text: "", buddy: !party.some((pc) => pc.buddy) });
    this.render();
  }

  /** Show or hide the list of the characters that already exist. */
  static async #onTogglePicker() {
    this.pickingPc = !this.pickingPc;
    await this.render();
    this.element.querySelector("[data-filter]")?.focus();
  }

  static #onRemovePc(_event, target) {
    this.data.party.splice(Number(target.dataset.pc), 1);
    this.#activePc = null;
    this.render();
  }

  /** Mark the closest of the player characters. Only one. */
  static #onSetBuddy(_event, target) {
    this.data.party.forEach((pc, index) => {
      pc.buddy = index === Number(target.dataset.pc);
    });
    this.render();
  }

  /** Put a suggested relationship in the row being edited, or the first one without a text. */
  static #onUseRelationship(_event, target) {
    const { party } = this.data;
    if (!party.length) party.push({ name: "", text: "", buddy: true });
    const pc = party[this.#activePc] ?? party.find((other) => !other.text.trim()) ?? party.at(-1);
    pc.text = target.dataset.value;
    this.#activePc = null;
    this.render();
  }

  /** New random lab number or serial number. */
  static #onReroll(_event, target) {
    const name = this.#nameData();
    if (target.dataset.field === "number") name.number = randomLabNumber();
    else name.serial = randomSerial();
    this.render();
  }

  /** Show another step, from its top. Items are looked up again, in case they changed. */
  async #goTo(index) {
    this.stepIndex = index;
    this.#activePc = null;
    this.pickingPc = false;
    this.unfolded.clear();
    this.finder.reset();
    await this.render();
    const content = this.element.querySelector(".window-content");
    if (content) content.scrollTop = 0;
  }

  static #onNext() {
    const missing = this.#missingAnswer(this.step, this.#blocks);
    if (missing) {
      ui.notifications.warn(i18n(missing));
      return;
    }
    if (this.stepIndex < this.flow.steps.length - 1) this.#goTo(this.stepIndex + 1);
    else this.#create();
  }

  /** The warning to show if a step still needs an answer, or null. */
  #missingAnswer(step, blocks) {
    if (step.id in CHOICES && !CHOICES[step.id](this.kind).some((o) => o.id === this.data[step.id])) return "Wizard.ChooseOne";
    if (step.kind === "name" && !this.fullName) return "Name.Missing";
    if (step.id === "chassis" && !CHASSIS_SLOTS.every((slot) => this.data.chassis?.[slot])) return "Chassis.Missing";
    if (step.id === "attributes" && this.attributePointsLeft > 0) return "AttributePoints.Missing";
    if (step.id === "attributes" && this.attributePointsLeft < 0) return "AttributePoints.TooMany";
    const isSkills = SKILL_STEPS.includes(step.id);
    if (isSkills && this.skillPointsLeft > 0) return "SkillPoints.Missing";
    if (isSkills && this.skillPointsLeft < 0) return "SkillPoints.TooMany";
    return blocks.find((block) => block.missing)?.missing ?? null;
  }

  /**
   * Make the character's sheet, and open it. Every step is checked again first: a change in an earlier one
   * (role, age, animal type) may have left a later one without an answer.
   */
  async #create() {
    if (this.#creating) return;
    this.#creating = true;
    try {
      const steps = {};
      for (const [index, step] of this.flow.steps.entries()) {
        steps[step.id] = step.id in PAGES ? await PAGES[step.id](this) : [];
        const missing = this.#missingAnswer(step, steps[step.id]);
        if (missing) {
          await this.#goTo(index);
          ui.notifications.warn(i18n(missing));
          return;
        }
      }
      const actor = await createCharacter(await actorData(this, steps));
      if (!actor) return;
      this.#created = true;
      clearDraft();
      ui.notifications.info(format("Create.Done", { name: actor.name }));
      this.close();
      actor.sheet.render({ force: true });
    } catch (error) {
      console.error(`${MODULE_ID} | Could not create the character`, error);
      ui.notifications.error(i18n("Create.Error"));
    } finally {
      this.#creating = false;
    }
  }

  /** Drop every answer and go back to the roles, after asking. */
  static async #onStartOver() {
    const confirmed = await DialogV2.confirm({
      window: { title: "MUTANT_CHARGEN.Wizard.StartOver" },
      content: `<p>${i18n("Wizard.StartOverText")}</p>`,
      rejectClose: false
    });
    if (!confirmed || this.#creating || this.#created) return;
    Object.assign(this, { page: "role", role: null, kind: null, stepIndex: 0, data: { picks: {}, rolls: {} } });
    this.#activePc = null;
    this.unfolded.clear();
    await clearDraft();
    this.render();
  }

  static #onBack() {
    if (this.page === "steps" && this.stepIndex > 0) {
      this.#goTo(this.stepIndex - 1);
      return;
    }
    if (this.page === "kind") this.page = "role";
    else if (this.page === "steps") this.page = "kind";
    this.render();
  }
}

/** Open the wizard, where the user left it. Exposed in the module API for macros. */
export async function openWizard() {
  const open = foundry.applications.instances.get(`${MODULE_ID}-wizard`);
  if (open?.rendered) {
    if (open.minimized) await open.maximize();
    open.bringToFront();
    return open;
  }
  const wizard = new CharacterWizard();
  wizard.resume();
  return wizard.render({ force: true });
}
