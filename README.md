# Mutant Character Generator

**A character creation module for Mutant: Year Zero, made step by step and easy to follow, to make life easier for players and GMs.**

For the [Mutant: Year Zero](https://foundryvtt.com/packages/mutant-year-zero) system on [Foundry VTT](https://foundryvtt.com/). This module covers all the roles and kinds of character of the books Mutant: Year Zero (core book), Genlab Alpha, Mechatron and Elysium, plus Ad Astra.

What makes this module special is how dynamic and easy it turned out. Even someone who doesn't know the rules, or doesn't have the book at hand, can create a character quickly and intuitively.

> **Free, unofficial fan module.** This module is completely free, it is not sold and it is freely distributed. It was made by a fan, with no connection to Free League. It includes no text by Free League, only names and basic game terms. I just want to make life easier for me and the players at my table. See [Disclaimer](#disclaimer).

Found a bug or have an idea? [Open an issue](https://github.com/f-fabner/mutant-character-generator/issues).

<p align="center">
  <img src="docs/images/full-creation.gif" width="592" alt="Creating a mutant animal from start to finish">
</p>

## Why I made it

I made this module simply to save time for me and my players, so they could fill everything in automatically, without me having to explain every step of character creation.

## How it works

Following the character creation steps of the book, you choose the options or fill in the values, and at the end your sheet comes out ready.

1. Click **Create character** at the bottom of the **Actors** tab.
2. Choose a **role**.
3. Choose **what you are**: human, mutant or mutant animal. The robot roles are for robots only.
4. Follow the pages. Each one explains its rule and only lets you go on when the answer is complete.
5. Click **Generate character**. The sheet is filled in and opens.

<p align="center">
  <img src="docs/images/actors-button.png" width="294" alt="The Create character button at the bottom of the Actors tab">
</p>

## Features

### Every role on one page

The roles are separated by the book they came from: Core Book, Genlab Alpha, Mechatron, Elysium and Ad Astra.

<p align="center">
  <img src="docs/images/role-page.png" width="600" alt="The role page, with the roles grouped by book">
</p>

### The steps of each book

Mutants, mutant animals, humans and robots: each one follows the creation process of its own book.

| Kind | Book | Steps of its own |
| --- | --- | --- |
| **Mutant** | Mutant: Year Zero | Mutation, the Ark, den |
| **Mutant animal** | Genlab Alpha | Animal type, age, animal powers, Rank, den |
| **Robot** | Mechatron | Chassis, programs, secondary function, modules, Hierarchy, personality |
| **Human** | Elysium | House, age, contacts, Reputation, home, patrol |

Name, appearance, talent or function, relationships, big dream and starting gear are there for everyone. The **Pilot** of Ad Astra can be a human, a mutant or a mutant animal.

<p align="center">
  <img src="docs/images/house-page.png" width="410" alt="Choosing a House">
  <img src="docs/images/chassis-page.png" width="410" alt="Choosing the chassis parts of a robot">
</p>

### Points checked as you spend them

The page shows how many points are left and doesn't let anyone go over the limit, so there is no cheating. The limits are the ones defined in each book.

<p align="center">
  <img src="docs/images/attributes-page.png" width="410" alt="Spending attribute points">
  <img src="docs/images/skills-page.png" width="410" alt="Spending skill points">
</p>

### Choose with the Item in front of you

The cards of talents, mutations, gear and everything else come from the Items in your own Foundry. You can open and read each one of them. If the Item has a description, it appears there.

### Dice in the chat

The rolls appear in the chat. The tables use the D66 or D666 standard, and the color of each die shows which one is the hundreds, the tens and the units. Each roll can be made only once, and the GM can roll again.

<p align="center">
  <img src="docs/images/gear-page.png" width="480" alt="Rolling the starting gear">
  <img src="docs/images/roll-card.png" width="240" alt="The rolls in the chat">
</p>

### A finished sheet

When you generate the character, everything you filled in along the way goes to the right place. What has no field on the sheet goes to the notes.

<p align="center">
  <img src="docs/images/sheet-attributes.png" width="410" alt="The finished sheet: attributes, skills and talents">
  <img src="docs/images/sheet-gear.png" width="410" alt="The finished sheet: gear">
</p>

- **Players don't need permission to create Actors.** Those who have it create the sheet by themselves. Those who don't only need a GM connected when generating the character. Either way, the sheet belongs to the player.
- **Nothing is lost.** Accidents happen: sometimes you close the window by mistake, press F5 or lose power. That's why everything is saved automatically until you generate the character or click Restart.

### English and Portuguese

The module is in English, so that the whole world can use it, and in Portuguese, because that is the language my players and I speak. Any Portuguese-speaking country can enjoy it too. Each person chooses the language by clicking the gear in the module's window. Game terms always stay in English.

### Better with Mutant Dices

Also check out another module I made, **[Mutant Dices](https://github.com/f-fabner/mutant-dices)**. It makes the dice faces of Mutant: Year Zero more intuitive and readable, with colorblind modes and much more. With both active, the rolls of the character creation use its faces too. Neither needs the other.

## Installation

In Foundry, go to **Add-on Modules → Install Module**, search for **Mutant Character Generator** and click **Install**. The module is also on the [Foundry website](https://foundryvtt.com/packages/mutant-character-generator).

If you prefer, paste this manifest URL instead:

```
https://github.com/f-fabner/mutant-character-generator/releases/latest/download/module.json
```

Then enable **Mutant Character Generator** in your world under **Game Settings → Manage Modules**.

## Requirements

- Foundry VTT v13 or v14
- The [Mutant: Year Zero](https://foundryvtt.com/packages/mutant-year-zero) system
- Recommended, but not required: the five official modules, sold by Free League (**Core Book**, **Genlab Alpha**, **Mechatron**, **Elysium** and **Ad Astra**). With them you have the descriptions and the best experience. This module has no partnership with Free League and doesn't give you any of their content. Without them, see [Missing Items](#missing-items).

## With or without the official modules

If you have the official modules, this module takes everything from them: names, pictures and descriptions. If you don't, it works too: the GM creates generic Items, which have only the name and the type, without any original text from the publisher. No description from the books is included in this module.

## Missing Items

Only the GM sees the **Check Items** button. It shows which Items are still missing in your world. From there you can point to an Item of yours, or let the module create completely generic ones.

<p align="center">
  <img src="docs/images/find-items.png" width="600" alt="The Item check">
</p>

- **Same Item, another name?** Click **Use this** next to a similar Item, or drag any Item onto the row of the missing one. It works for every player, and the Item itself isn't changed.
- **No official modules?** **Create generic Items**, also on the role page while there are roles you can't use, adds the missing Items to your world with only their name and the right type (human talent, animal power, chassis part, melee weapon...). Nothing from the books is included: write the description, bonus and damage yourself. Once all the Items of a book are found, its roles can be used.
- **In a hurry?** A missing Item doesn't stop anyone: it can be chosen by name, without picture and text.

## Settings

- **Item check:** opens the same window as **Check Items**. GM only.
- **Language options:** show this module in English or Portuguese, or follow Foundry's language. Each player chooses for themselves.
- **Debug mode:** print extra information to the browser console.

## For macro authors

```js
// Open the generator
game.modules.get("mutant-character-generator").api.openWizard();

// Open the Item check
game.modules.get("mutant-character-generator").api.openCheck();
```

## Development

To test locally, create a symbolic link from this folder to `Data/modules/mutant-character-generator` inside your Foundry user data folder.

The cover of the Setup screen is generated by `tools/build-cover.mjs`. After changing it, run `npm run build:cover`.

| Path | Contents |
| --- | --- |
| `module.json` | Module manifest |
| `assets/icons/` | Icons from game-icons.net, one folder per author |
| `scripts/` | JavaScript code (ES modules) |
| `scripts/steps.js` | The creation flow of each character kind |
| `scripts/wizard.js` | The window and the first steps |
| `scripts/pages.js` | The steps from the talent onwards, as lists of blocks |
| `scripts/items.js` | Finds Items by name |
| `scripts/actor.js` | Creates the character at the end |
| `scripts/draft.js` | Keeps the unfinished character of each player |
| `scripts/check.js` | The report of missing Items |
| `scripts/generic.js` | Creates the generic Items |
| `styles/` | CSS |
| `lang/` | Localization files |
| `templates/` | Handlebars templates |
| `docs/` | Design notes and screenshots (not shipped) |
| `tools/` | Development scripts (not shipped) |

To publish a version, create a `vX.Y.Z` tag and publish a GitHub Release. The workflow in `.github/workflows/release.yml` builds `module.zip` and `module.json` with the correct version and URLs.

## Disclaimer

- **Unofficial.** Mutant Character Generator is an unofficial, fan-made module. It is not affiliated with, endorsed, sponsored or approved by Free League Publishing (Fria Ligan AB).
- **Rights.** Mutant: Year Zero and all related names, trademarks and content are the property of Free League Publishing. All rights reserved by their respective owners.
- **Free.** This module is completely free. It is not sold, there is no paid version, and no money or donations are asked for.
- **No book content.** The module doesn't include rules text, descriptions or art from the books. It needs the [Mutant: Year Zero system](https://foundryvtt.com/packages/mutant-year-zero), and takes talents, mutations and gear from the compendiums of the official modules you own. The icons are generic icons from [game-icons.net](https://game-icons.net/), credited in [Icon credits](#icon-credits).
- **Why it exists.** I made this module to make character creation easier at my own table. The code was written by Claude (Anthropic's AI assistant), from my ideas and decisions. I'm sharing it so every Mutant table on Foundry can use it too. No image was generated by AI: all of them come from game-icons.net.
- **Other module.** I also make [Mutant Dices](https://github.com/f-fabner/mutant-dices), free and unofficial like this one. The two work together, but each also works alone.

If you own rights to any of this material and have a concern, please [open an issue](https://github.com/f-fabner/mutant-character-generator/issues) and it will be addressed promptly.

## Icon credits

All icons come from **[game-icons.net](https://game-icons.net/)** and are used under the [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/) license (CC BY 3.0). They are shipped as white SVGs and recolored by the module's CSS; no other change is made to them. The cover on the Setup screen uses some of them, in other colors. Each folder in `assets/icons/` holds the icons of one author, and `assets/icons/license.txt` is the original license file.

Icons made by Lorc, Delapouite, Andy Meneely, Sbed, Skoll and Caro Asercion, all available on [game-icons.net](https://game-icons.net/).

The game-icons.net authors have no connection with this module and do not endorse it.

## License

The code of this module is released under the [MIT license](LICENSE). This license covers only this module's own work, not Mutant: Year Zero or any Free League Publishing content, and not the icons, which keep their own license (see [Icon credits](#icon-credits)).
