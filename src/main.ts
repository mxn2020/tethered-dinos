import Phaser from "phaser";
import { nullAds } from "./ads/nullAds";
import { gameConfig } from "./game/config";
import { PlayScene } from "./game/scene";
import { localPlatform } from "./platform/localPlatform";

const ads = nullAds();
const platform = localPlatform();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "stage",
  backgroundColor: "#8ecae6",
  banner: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: gameConfig.worldW,
    height: gameConfig.viewH,
  },
  scene: [PlayScene],
});

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    game.scene.pause("play");
  }
});
