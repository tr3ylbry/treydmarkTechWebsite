import { labsPath } from "./content";

const source = "https://github.com/tr3ylbry/IBMWatson";
const baseline = "9470f51b76684aa646f530525607ac5e4c682f41";

export const browserTrivia = {
  path: `${labsPath}/treydmark-trivia`,
  title: "Treydmark Trivia",
  play: "https://trivia.treydmarktech.com/labs/trivia/v1.0.0-rc.2/",
  source: `${source}/tree/${baseline}`,
  recovery: `${source}/blob/${baseline}/docs/DURABLE-GAMES.md`,
  summary: "Can you beat a search engine at trivia? Play one of four illustrated topics, then see the notes that led your opponent to its answer.",
  capture: {
    name: "trivia-rc2.jpg", mobile: "trivia-rc2-mobile.jpg", width: 1440, height: 960,
    alt: "The first Wildlife clue with a hint open, an answer field and a scoreboard for the player and the Focused Index.",
    caption: "Wildlife · Playing against the Focused Index · Trivia RC.2",
  },
};
