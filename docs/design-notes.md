# Design notes

Mutant Character Generator is a step-by-step wizard that builds a Mutant: Year Zero player character in Foundry VTT. The player clicks a button, picks what kind of character to make, and the wizard walks through the creation steps of the book for that kind of character, one step per page. At the end it creates the Actor.

## Principles

- **One flow per book.** Each character kind follows the creation steps of its own book, in the book's order.
- **The same building blocks.** Steps that look alike across books (pick from a list, spend points, write a text, pick items) share the same code. A book's flow is a list of these blocks.
- **No book text in the module.** The module is public. It stores only names, numbers and rules logic, never descriptions copied from the books. Lists of talents, mutations, animal powers, modules and gear come from the Items that the Mutant: Year Zero system already has in its compendiums, or that the GM has in the world.
- **Rules come from the PDFs.** Every number (points, limits, ranges) is checked in the book before it goes into the code, and the page is noted next to it.

## Wizard pages

1. **Role.** Every role of every book on one page, in blocks per game line: Mutant: Year Zero, Genlab Alpha, Mechatron, Elysium, Ad Astra. Each role is a card with a picture and its name. Clicking a card goes to the next page.
2. **Kind.** What the character is, as big symbols:
   - a flesh-and-blood role (every role except the Mechatron robot models): **Human**, **Mutant** or **Mutant Animal**;
   - a robot model: only **Robot**. A robot always has a robot model as role, and a robot model is always a robot.
   - **Back** returns to the role page.
3. **Steps.** The creation steps of that kind's book, in order (tables below), without the role step, which is already answered: role (core book, Genlab Alpha), profession (Elysium) or robot model (Mechatron).

### Roles

From the books (checked in the PDFs):

| Line | Roles |
| --- | --- |
| Mutant: Year Zero | Enforcer, Gearhead, Stalker, Fixer, Dog Handler, Chronicler, Boss, Grunt (8 roles, p. 26-41; Grunt was called Slave in older printings) |
| Genlab Alpha | Warrior, Seer, Healer, Hunter, Scavenger (5 roles) |
| Mechatron | Battle, Cleaning, Companion, Coordination, Industrial, Protocol, Scrap and Security Robot (8 robot models) |
| Elysium | Investigator, Officer, Procurator, Scholar, Soldier, Technician (6 professions) |
| Ad Astra | Pilot |

- The books allow mixing: Genlab Alpha opens its roles to all mutants and the core roles to animals, Elysium opens its professions to mutants and the core roles to humans, and Ad Astra allows the roles of every Mutant game.
- Mechatron's model table says "Escort Robot" where the model chapter says "Companion Robot". The wizard uses Companion Robot.
- **Pictures:** generic icons only, because the module is public and official Free League art can't be used. White SVGs from [game-icons.net](https://game-icons.net) (CC BY 3.0, credited in the README) in `assets/icons/<author>/`, used as a CSS mask so each one can have any color. `scripts/icons.js` says which icon and color stands for what.
- **Buttons:** a big colored icon with a small label below (`.mutant-chargen-button`, icons in `ICONS.buttons`). Suggestions go in columns of equal width (`.mutant-chargen-ideas`), and what the player must do goes in a `.mutant-chargen-task`, orange until done.
- **Game terms stay in English**, in every language: roles, kinds (Human, Mutant, Mutant Animal, Robot) and step names (Talent, Mutation, Big dream...). Only the interface around them (buttons, titles, messages) is translated.

## Official modules

The generator fills the character sheet in two ways:

- **What the player writes** (name, appearance, relationships, dream, den...) and the numbers (attributes, skills) go straight into the Actor. This works with the Mutant: Year Zero system alone.
- **Items** (talents, mutations, animal powers, chassis parts, modules, gear) are copied into the Actor from the compendiums of Free League's official, paid Foundry modules. The generator never includes these Items itself.

So each game line needs its official module active in the world:

| Line | Official module (title in Foundry) |
| --- | --- |
| Mutant: Year Zero | Mutant Year Zero: Core Book |
| Genlab Alpha | Mutant Year Zero: Genlab Alpha |
| Mechatron | Mutant Year Zero: Mechatron |
| Elysium | Mutant Year Zero: Elysium |
| Ad Astra | Mutant Year Zero: Ad Astra |

- On the role page, a line whose module is not active is greyed out, with a message asking to activate the module. The other lines keep working, so a table that owns only some books can still use the generator.
- The modules go in `module.json` as **recommends**, not **requires**: requiring them would force every user to own all five.
- Package ids (`scripts/steps.js`, `LINE_MODULES`): `myz-core-book`, `myz-genlab-alpha`, `myz-mechatron`, `myz-elysium` and `myz-ad-astra`, confirmed in a real world. A module is also found by its title, in case an id changes.

## Names, Houses and animal types

Order after the kind page: humans choose their **House** first and animals their **animal type** first, because the name depends on it. Mutants and robots go straight to the name.

| Kind | Naming rule (from the book) | Name on the sheet |
| --- | --- | --- |
| Mutant | Any name (core book: each role suggests typical names) | `Krin` |
| Human | Last name is the House (Elysium, profession pages) | `Pandora Kilgore` |
| Mutant Animal | Lab name in the tradition of the animal type, plus a two-digit number (Genlab Alpha, "Name") | `Salieri 67` |
| Robot | Human-like nickname plus a unique serial number, three letters and three digits; junk robots name themselves freely (Mechatron, "Name") | `Rani NON-836` |

- **Houses** (Elysium): Warburg (blue, Strength), Fortescue (grey, Agility), Morningstar (green, Empathy), Kilgore (red, Wits). The color and predisposition are shown on the card. The human sheet has a "Choose House Attribute" field for the predisposition.
- **Animal types** (Genlab Alpha): Dog, Cat, Rat, Bear, Ape, Rabbit, Badger, Reptile, Moose, each with its species and key attribute.
- **Example names:** all the typical names from each book first (role pages, robot model pages, animal type lab names), then some of our own for more variety. The GM chose to include the book names. The descriptions of Houses and naming rules are in our own words.
- The Scrap Robot is treated as the junk robot of the naming rule (no serial number).
- Not built yet: the Genlab Alpha "resistance names", an optional alternative to the lab name.

## Appearance

- Free text, flavor only (goes to the sheet as information). The suggestions are the author's own (`Ideas` in the lang files, read by `story.js`): the module must not carry text from the books. A click adds one to the line of its category ("Face: freckles, long hair").
- **Humans** also see their House color: judicators wear it on the uniform (Elysium).
- **Robots:** the look comes mostly from the chassis parts, so the descriptions of the chosen parts are shown as buttons. They are read from the player's own Items.

### Chassis

Mechatron, "Chassis parts" (rules p. 16-17, tables p. 18-19):

- A robot picks three parts: one **head**, one **torso** and one **undercarriage**, eight options each.
- Each part has points in Servos, Stability, Processor and Network, a number of module slots, an Armor Rating and a short description.
- **Everything adds up:** each attribute is the sum of the three parts, and so are the module slots and the Armor Rating. Book example: Odessa VEGA 1.5 + Modessi RK "UNA" + LBM Dyno-Q = Servos 5, Stability 4, Processor 3, Network 2, two modules, Armor Rating 6 (the module data reproduces this).
- Attributes go from 1 to 6. Some combinations give 0 in an attribute: the wizard warns but doesn't block.
- The book says two players can't take the same part, except the three scrap parts (marked in the wizard), because parts are limited in Mechatron-7. The GM decided not to enforce it: the hint asks the group and the GM to agree on it in a Mechatron-7 campaign, and says to choose freely in others, such as Ad Astra.
- The table (names and numbers) is in `scripts/data.js`. The descriptions come from the matching Items, and are simply missing if there are none.

## Age and attributes

Age is a choice step, for humans and mutant animals only. It sets the points of the next two steps:

| Kind | Age | Attribute points | Skill points | Source |
| --- | --- | --- | --- | --- |
| Human | Young (18-31) | 16 | 8 | Elysium p. 17-19 |
| Human | Middle Aged (31-50) | 15 | 11 | |
| Human | Old (50+) | 14 | 14 | |
| Mutant Animal | Youngster | 15 | 8 | Genlab Alpha p. 18-19 |
| Mutant Animal | Mature | 14 | 10 | |
| Mutant Animal | Elder | 13 | 12 | |
| Mutant | no age table | 14 | 10 | Core book p. 18-19 |
| Robot | no age, no attributes step | sum of the chassis parts | - | Mechatron p. 16-17 |

Human ages also set the starting Reputation (3, 4, 5, Elysium p. 20), for a later step. Elysium's age table has 31 in both Young and Middle Aged; the wizard shows it as printed.

**Attributes:**

- Each one starts between 2 and 4. The key attribute can be 5.
- **Human, Mutant:** the key attribute is the role's.
- **Mutant Animal:** the role's OR the animal type's, and no more than one attribute at 5 (Genlab Alpha p. 18).
- **House predisposition** (Elysium p. 43) is about pushing rolls, not about starting scores, so it doesn't allow a 5. The wizard only marks the attribute.
- **Roles from another book:** animals have Instinct instead of Empathy (Mechatron p. 17), so an animal Fixer's key attribute is Instinct, and a human or mutant Healer's is Empathy. The books don't spell this out for roles: it is our reading of that equivalence.
- All points must be spent before going on. Going back to change the role, animal type or age checks the limits again: a 5 that is no longer allowed becomes 4, and with too many points spent the wizard asks to lower an attribute.
- A mutant who takes a second mutation lowers one attribute by 1 (core book p. 18-19), in the Mutation step.

## Skills and talents

**Skills** (`scripts/skills.js`), called programs for robots. Same page as the attributes, as a list:

- Thirteen rows: the specialist skill of the role first, then the twelve basic skills of the **kind** (not of the role's book), in the order of the books.
- Points: by age for humans and mutant animals (table above), 10 for mutants (core book p. 19) and robots (Mechatron p. 20).
- No skill starts above 3. The specialist skill needs at least 1, so it starts with 1, which counts against the points and can't be removed. It can still be raised to 3.
- Skills that have another name in Mutant: Year Zero show it in parentheses, from the equivalence table of Mechatron (chapter 3): ten of the twelve robot programs, and Know Nature and Dominate for animals.
- Each skill has the `skillKey` of the Mutant: Year Zero system, to fill the sheet. The system adds the twelve basic skills to a new Actor by itself; the specialist skill has to be added.
- Elysium lists Scout with Wits (p. 43) but its description says Agility (p. 48). We use Wits, like the other books, the character sheet and the system.

**Talents** (`scripts/talents.js`): the three starting talents on each role page, and the three secondary functions on each robot model page.

- The module only has their **names**. Picture and text are read from the Item when the page opens, from the compendiums and the world, as far as the user can see them. Secondary functions are also Items of type `talent` in the system.
- Some names are in two books (Commander: core book and Elysium). The Item from the official module of the role's line wins, then the one for that line's kind of creature.
- Without an Item the talent is still listed by name, with a warning.
- The Officer's page lists "Icy Voice", but the talents chapter (p. 56) and the index call it "Leader from the Front". The wizard accepts both and shows the Item's.
- A Soldier or Technician with Biomechatronic also chooses an implant (Elysium p. 139), on the same page. A Scrap Robot with Dummy Module chooses the extra module in the Modules step.
- The Pilot's page says "Droner Pilot", the talents chapter (Ad Astra p. 106) and the index "Drone Pilot". Both names are accepted.

## The other steps

Each step from the talent onwards is a function in `scripts/pages.js` that returns a list of blocks: note, toggle, rolls, items, text, party, sum. The template and the wizard only know the blocks, not the steps.

| Step | Rule | Data |
| --- | --- | --- |
| Mutation | One random (D66 in the core book), a second one for one attribute point (core book p. 19, 71). It should be unique in the group: the table agrees on it | `powers.js` |
| Animal powers | Two of the animal type; tainted: one, a random mutation and Rank -2 (Genlab Alpha p. 20-21) | `powers.js` |
| Contacts | 1, 2 or 3 by age, unique in the group; psionic: none, a random mental mutation and Reputation -2 (Elysium p. 19-20) | `powers.js` |
| Modules | As many as the chassis has slots, unique in the group (Mechatron p. 21) | `powers.js` |
| Rank, Reputation, Hierarchy | Age and role, or robot model (Genlab Alpha p. 21, Elysium p. 20 and 250, Mechatron p. 22) | `standing.js` |
| Gear | From each role page; Elysium professions in the Zone, Elysium p. 250 | `gear.js` |
| Relationships, dream, personality | Free text. The ideas are the author's own, not from the books, and translated | `story.js`, `lang/` |
| Den, home, Ark, patrol, patrol leader | Free text, all optional | - |

- **Contacts** isn't in Elysium's summary of steps. We put it after the talent, because it depends on the age and comes before the Reputation that the psionic option lowers.
- **Influence Points** come from the House's total Control, which the strategic game sets, so the player only writes the number the GM gives.
- **How to get a mutation:** roll on the core table (D66), on every mutation known (D666, our own table: the books don't have one), on the psionic table, or choose from the list. Supplement mutations: Cryokinesis and Human Toad (Zone Compendium 2, p. 5), Beastmaster, Clairvoyance, Electric and Telekinesis (Zone Compendium 5, p. 34-35) and Vacuum Hardened (Ad Astra, p. 106). Any other Item of type `ability` with creatureType `mutant` is added to the list and to the D666 table.
- **Psionic mutations:** the nine of the D66 table in Zone Compendium 5 (p. 35), for a human psionic and for a mutant who chooses to be a psi-mutant.
- **Dice:** the system's own: `db` (base), `ds` (skill) and `dg` (gear). Amounts use `db`, a D66 is `db` and `ds`, a D666 is `db`, `ds` and `dg`.
- **Rank and Reputation** of a role that isn't in the table: 0.
- **Rolls** are kept in `data.rolls` and posted to the chat. Only the GM can roll again.
- **Required to go on:** choices and rolls. Texts and group steps can stay empty.
- **Finding Items** (`items.js`): by name, without case, accents, punctuation or a final note in parentheses (the official modules have Huge (E/R) and Video Camera (Metaplot)); an exact name wins; the line's official module first, then the kind of creature, the Item type, and compendiums before the world. Mutations, animal powers, contacts and modules are all Items of type `ability`, told apart by `creatureType`: there is an Amphibian mutation and an Amphibian animal power.
- **Item check** (`check.js`): looks up every name the wizard uses with the same search, and suggests the closest names for the missing ones.

## Generic Items

For tables without the official modules (`scripts/generic.js`). The role page (while a book can't be used) and the Item check offer the GM to create the missing Items in the world.

- **Only names and options of the system**, never text or numbers of the books: not even a weapon's damage, which keeps the system's default.
- Type and options: talent and secondary function are `talent` with `creatureType` and `roleType: "role"`; mutation, animal power, contact and module are `ability` with `creatureType`; skill has `creatureType`, `attribute` and `skillKey` (the system keeps every kind's attributes as strength, agility, wits and empathy); chassis has `location`; weapon has `category`. Implants and random artifacts are `artifact`.
- One Item per thing: the Scrap Knife of two books is created once, but Commander is created twice, as a mutant and as a human talent.
- Folders are found by a flag, so the GM can rename them. Default ownership is Observer, or the players' wizard wouldn't find the Items.
- **Greyed lines:** the GM's check saves which lines have all their Items (`completeLines` setting). Those lines are open without the official module.
- An official Item always wins over a generic one, because the line's official module has the highest score.

## System data (from the character sheets in Foundry)

The Mutant: Year Zero system (14.0.4) has one Actor type per kind, each with its own sheet:

| Kind | Header fields | Attributes | Right column |
| --- | --- | --- | --- |
| Mutant | Role, Rank, Mutant, XP, Age | Strength, Agility, Wits, Empathy | Mutation Points, Mutations, Talents |
| Animal | Role, Rank, Animal/Specie, XP, Age | Strength, Agility, Wits, Instinct | Feral Points, Animal Powers, Talents |
| Human | Profession, Reputation, House, XP, Age | Strength, Agility, Wits, Empathy, House attribute | Influence Points, Contacts, Talents |
| Robot | Model, Hierarchy, Personality, XP, Age | Servos, Stability, Processor, Network | Energy Points, Modules, Secondary Functions, Chassis |

### Creating the Actor (`scripts/actor.js`)

- **Where the answers come from:** every page is built again and its blocks are read, so only what still counts gets to the sheet. A page with a missing answer (after a change in an earlier step) is opened instead.
- **Fields:** `role`, `rank` (Rank, Reputation or Hierarchy), `age`, `specificType` (House, animal type or personality), `houseAttribute`, `attributes.*.value` and `.max`, `resources`, `resource_points.value`, `party` (name and text in one line, `isBuddy`), `hate`, `protect`, `dream`, `myHome`, `description` (appearance), `notes` (the rest).
- **Attributes:** every kind is stored as strength, agility, wits and empathy. A robot's are the totals of its chassis: the system doesn't add the parts up.
- **Skills:** all thirteen are created with the Actor. The system's own hook only adds the basic ones that are missing.
- **Items** are copies of the player's Items, with the owner's `creatureType`, as the system does. One that wasn't found is created as a generic Item. A chassis part without numbers gets the ones of `data.js`.
- **Ammunition:** arrows and rockets are one Item with a quantity (`AMMO_NAMES` in `gear.js`), generic if there is none. An Officer or Technician chooses one E-Pack or D6 rockets with any weapon, as the book says (Elysium p. 31, 39).
- **Unique things:** the wizard doesn't check what other characters have. A world can have several groups, so the table decides.
- **Psionic humans and tainted animals:** the sheet has one counter, so their Mutation Point goes to the notes.
- **Permission:** without ACTOR_CREATE, the player asks the active GM's Foundry by socket, which makes the player the owner.

### The unfinished character (`scripts/draft.js`)

The answers, the page and the rolls are kept in the `draft` setting, with Foundry's `user` scope: one per player and world, on any computer. It is saved half a second after a change, at once after a roll and when the window closes, and erased when the character is created. Raise `VERSION` if the shape of `data` changes: older drafts are then ignored.

### Choosing an Item

The `chosenItems` world setting keeps `category|line|name` to uuid (the line only for talents). `findEntry` in `items.js` looks there first, for the wizard and the Item check.

## Character kinds and their steps

Step lists from the creation summaries of each book. Step kinds:

- **choice:** pick one option from a list.
- **text:** write freely (name, appearance, dream...).
- **points:** spread a number of points with limits.
- **items:** pick one or more Items (talents, mutations, gear...).
- **derived:** calculated from earlier steps, the wizard only shows it.
- **group:** about the whole group, not one character (Ark, patrol). Probably out of the wizard, or optional.

### Mutant (Mutant: Year Zero core book)

| # | Step | Kind |
| --- | --- | --- |
| 1 | Role | choice |
| 2 | Name | text |
| 3 | Appearance | text |
| 4 | Attributes: 14 points across the four attributes | points |
| 5 | Skills: 10 points across skill levels | points |
| 6 | Talent | items |
| 7 | Mutation (drawn) | items |
| 8 | Relationships to the other PCs and NPCs | text |
| 9 | Big dream | text |
| 10 | Gear | items |
| 11 | Create the Ark | group |
| 12 | Den | text |

### Human (Elysium)

| # | Step | Kind |
| --- | --- | --- |
| 1 | House | choice |
| 2 | Profession | choice |
| 3 | Name | text |
| 4 | Appearance | text |
| 5 | Age | choice |
| 6 | Attribute points | points |
| 7 | Skill points | points |
| 8 | Talent | items |
| 9 | Starting Reputation | derived |
| 10 | Relationships to the other PCs and NPCs | text |
| 11 | Big dream | text |
| 12 | Gear | items |
| 13 | Home | text |
| 14 | Patrol designation | group |
| 15 | Strategic turn and patrol leader | group |

### Mutant Animal (Genlab Alpha)

| # | Step | Kind |
| --- | --- | --- |
| 1 | Animal type | choice |
| 2 | Role | choice |
| 3 | Name | text |
| 4 | Appearance | text |
| 5 | Age | choice |
| 6 | Attribute points | points |
| 7 | Skill points | points |
| 8 | Talent | items |
| 9 | Two animal powers | items |
| 10 | Rank | derived |
| 11 | Relationships to the other PCs and NPCs | text |
| 12 | Big dream | text |
| 13 | Gear | items |
| 14 | Den | text |

### Robot (Mechatron)

| # | Step | Kind |
| --- | --- | --- |
| 1 | Robot model | choice |
| 2 | Name | text |
| 3 | Chassis parts, then attributes | items + derived |
| 4 | Program points | points |
| 5 | Secondary function | choice |
| 6 | Modules | items |
| 7 | Hierarchy score | derived |
| 8 | Appearance | text |
| 9 | Personality | text |
| 10 | Relationships to the other PCs and NPCs | text |
| 11 | Big dream | text |
| 12 | Item | items |

### Ad Astra

Ad Astra has no creation flow of its own. New characters for an Ad Astra campaign use the flow of any book above. The book says the roles of Mutant: Year Zero and of the other Mutant games can all be used, some with a bit of tweaking, and adds one new role: **Pilot**.

For the wizard this means:

- **Pilot** is a role in its own Ad Astra block on the role page, open to humans, mutants and animals.
- The Pilot's key attribute is Agility (Ad Astra p. 103).
