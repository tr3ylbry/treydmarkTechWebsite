export const labsPath = "/labs";
export const astronautsPath = `${labsPath}/astronauts-vs-aliens`;

export const resumePath = "/documents/HLB3_Resume.pdf";
export const githubProfile = "https://github.com/tr3ylbry";

const gameRepo = `${githubProfile}/TowerDefense`;
const browserRevision = "d890e976c6c3d74e057c2e8a377aad8ef4f7f586";
const browserTree = `${gameRepo}/tree/${browserRevision}/web`;
const browserFiles = `${gameRepo}/blob/${browserRevision}/web`;

export const house = {
  title: "House Assistant",
  play: "https://house.treydmarktech.com/demo/",
  path: `${labsPath}/home-digital-twin`,
  image: {
    name: "canyon-house.jpg", mobile: "canyon-house-mobile.jpg",
    width: 1440, height: 960,
    alt: "A cutaway of a fictional living room and kitchen with four numbered storage locations and a searchable inventory.",
    caption: "Canyon House · Two rooms, four storage locations · Fictional sample",
  },
  study: {
    name: "room-study.jpg", mobile: "room-study-mobile.jpg",
    width: 1440, height: 960,
    alt: "Room Study’s adjustable cutaway with width, depth and rotation controls.",
    caption: "Room Study · Exploring dimensions and floor area",
  },
} as const;

export const astronauts = {
  title: "Astronauts vs Aliens",
  play: "https://expedition.treydmarktech.com/expedition/rc.4/?from=labs",
  browserTree,
  originalTree: `${gameRepo}/tree/school-project-2019`,
  releaseNotes: `${browserFiles}/docs/RELEASE_FINALIZATION.md`,
  image: {
    name: "the-nest.jpg", mobile: "the-nest-mobile.jpg",
    width: 1440, height: 960,
    alt: "The Nest battlefield with Augie and two Astro Joe defenders facing the first wave of aliens.",
    caption: "The Nest · First wave of four · Expedition RC.4",
  },
  engineering: [
    {
      title: "01. Rules independent of rendering",
      description:
        "The TypeScript simulation advances in fixed steps and owns placement, combat, credit income, and enemy waves. Phaser draws the battlefield without deciding the rules. Tests can step the same simulation without loading a browser or a canvas.",
      evidence: `${browserFiles}/tests/simulation.test.ts`,
      label: "Simulation tests",
    },
    {
      title: "02. Economy and combat",
      description:
        "Players spend the same credits on income units and defenders, so every early purchase changes what they can place later. Terrain, armor, and wave composition make different lineups useful across the three maps.",
      evidence: `${browserFiles}/tests/economy.test.ts`,
      label: "Economy tests",
    },
    {
      title: "03. Controls beyond the canvas",
      description:
        "The browser interface gives the battlefield a keyboard-operable grid, text status updates, and touch controls. Players can also reduce motion and control music and effects separately.",
      evidence: `${browserFiles}/tests/browser/phone-polish.spec.ts`,
      label: "Mobile browser tests",
    },
  ],
} as const;

export function labsMediaUrl(name: string) {
  return `/labs/images/${name}`;
}
