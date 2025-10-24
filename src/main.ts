import Phaser from 'phaser';
import { GameConfig } from './core/GameConfig';
import { Boot } from './scenes/Boot';
import { Preload } from './scenes/Preload';
import { Hub } from './scenes/Hub';
import { UIOverlay } from './scenes/UIOverlay';
import { GeneralDentistry } from './scenes/GeneralDentistry';
import { Orthodontics } from './scenes/Orthodontics';
import { PediatricDentistry } from './scenes/PediatricDentistry';
import { Endodontics } from './scenes/Endodontics';
import { Outcome } from './scenes/Outcome';

const config: Phaser.Types.Core.GameConfig = {
  ...GameConfig,
  scene: [
    Boot,
    Preload,
    Hub,
    UIOverlay,
    GeneralDentistry,
    Orthodontics,
    PediatricDentistry,
    Endodontics,
    Outcome
  ]
};

window.addEventListener('load', () => {
  new Phaser.Game(config);
});
