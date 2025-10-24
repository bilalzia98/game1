import Phaser from 'phaser';
import Boot from '../scenes/Boot';
import Preload from '../scenes/Preload';
import Hub from '../scenes/Hub';
import UIOverlay from '../scenes/UIOverlay';
import GeneralDentistry from '../scenes/GeneralDentistry';
import Orthodontics from '../scenes/Orthodontics';
import PediatricDentistry from '../scenes/PediatricDentistry';
import Endodontics from '../scenes/Endodontics';
import Outcome from '../scenes/Outcome';

export const gameConfig: Phaser.Types.Core.GameConfiguration = {
  type: Phaser.AUTO,
  width: 1280,
  height: 720,
  backgroundColor: '#1a1a2e',
  parent: 'game-container',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [
    Boot,
    Preload,
    Hub,
    UIOverlay,
    GeneralDentistry,
    Orthodontics,
    PediatricDentistry,
    Endodontics,
    Outcome,
  ],
  physics: {
    default: 'arcade',
    arcade: {
      debug: false,
    },
  },
};
