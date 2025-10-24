import Phaser from 'phaser';
import { TEXT_STYLES, createButton, setButtonFocus, activateButton } from '../core/UIStyles';
import GlobalState from '../core/GlobalState';
import { DifficultyLevel } from '../types';
import { getDifficultyColor } from '../core/Difficulty';
import Audio from '../core/Audio';

export class Hub extends Phaser.Scene {
  private buttons: Phaser.GameObjects.Container[] = [];
  private selectedIndex: number = 0;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private enterKey?: Phaser.Input.Keyboard.Key;
  private difficultyButtons: Phaser.GameObjects.Container[] = [];

  constructor() {
    super({ key: 'Hub' });
  }

  create(): void {
    const state = GlobalState.getInstance();
    state.load();

    // Title
    const title = this.add.text(640, 120, 'Roots Beneath the Smile', TEXT_STYLES.title);
    title.setOrigin(0.5);

    const subtitle = this.add.text(640, 180, 'Explore Dental Specialties', TEXT_STYLES.body);
    subtitle.setOrigin(0.5);

    // Difficulty selector
    const diffLabel = this.add.text(640, 260, 'Select Difficulty:', TEXT_STYLES.heading);
    diffLabel.setOrigin(0.5);

    const difficulties: DifficultyLevel[] = ['Bronze', 'Silver', 'Gold'];
    const diffY = 320;
    const spacing = 180;
    
    difficulties.forEach((level, i) => {
      const x = 640 - spacing + i * spacing;
      const color = getDifficultyColor(level);
      const btn = createButton(this, x, diffY, 150, 50, level, color, () => {
        state.setDifficulty(level);
        state.save();
        Audio.playClick();
        this.updateDifficultySelection();
      });
      this.difficultyButtons.push(btn);
      this.add.existing(btn);
    });

    this.updateDifficultySelection();

    // Specialty buttons
    const buttonY = 460;
    const buttonSpacing = 240;
    const startX = 640 - buttonSpacing * 1.5;

    const generalBtn = createButton(this, startX, buttonY, 200, 60, 'General', 0x4ECDC4, () => this.startSpecialty('GeneralDentistry'));
    const orthoBtn = createButton(this, startX + buttonSpacing, buttonY, 200, 60, 'Orthodontics', 0x9B59B6, () => this.startSpecialty('Orthodontics'));
    const pedsBtn = createButton(this, startX + buttonSpacing * 2, buttonY, 200, 60, 'Pediatrics', 0xE74C3C, () => this.startSpecialty('PediatricDentistry'));
    const endoBtn = createButton(this, startX + buttonSpacing * 3, buttonY, 200, 60, 'Endodontics', 0xF39C12, () => this.startSpecialty('Endodontics'));

    this.buttons = [generalBtn, orthoBtn, pedsBtn, endoBtn];
    this.buttons.forEach(btn => this.add.existing(btn));

    // Results button
    const resultsBtn = createButton(this, 640, 580, 200, 60, 'View Results', 0x2ECC71, () => this.viewResults());
    this.add.existing(resultsBtn);
    this.buttons.push(resultsBtn);

    // New run button
    const newRunBtn = createButton(this, 640, 660, 180, 50, 'New Run', 0x95A5A6, () => this.newRun());
    this.add.existing(newRunBtn);
    this.buttons.push(newRunBtn);

    // Keyboard controls
    this.cursors = this.input.keyboard?.createCursorKeys();
    this.enterKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    this.updateFocus();
  }

  update(): void {
    if (!this.cursors || !this.enterKey) return;

    if (Phaser.Input.Keyboard.JustDown(this.cursors.left!)) {
      this.selectedIndex = Math.max(0, this.selectedIndex - 1);
      this.updateFocus();
      Audio.playClick();
    } else if (Phaser.Input.Keyboard.JustDown(this.cursors.right!)) {
      this.selectedIndex = Math.min(this.buttons.length - 1, this.selectedIndex + 1);
      this.updateFocus();
      Audio.playClick();
    } else if (Phaser.Input.Keyboard.JustDown(this.cursors.down!)) {
      this.selectedIndex = Math.min(this.buttons.length - 1, this.selectedIndex + 4);
      this.updateFocus();
      Audio.playClick();
    } else if (Phaser.Input.Keyboard.JustDown(this.cursors.up!)) {
      this.selectedIndex = Math.max(0, this.selectedIndex - 4);
      this.updateFocus();
      Audio.playClick();
    } else if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
      activateButton(this.buttons[this.selectedIndex]);
      Audio.playClick();
    }
  }

  private updateFocus(): void {
    this.buttons.forEach((btn, i) => {
      setButtonFocus(btn, i === this.selectedIndex);
    });
  }

  private updateDifficultySelection(): void {
    const state = GlobalState.getInstance();
    const current = state.difficulty;
    const difficulties: DifficultyLevel[] = ['Bronze', 'Silver', 'Gold'];
    
    this.difficultyButtons.forEach((btn, i) => {
      const bg = (btn as any).bgRect as Phaser.GameObjects.Rectangle;
      if (difficulties[i] === current) {
        bg.setStrokeStyle(6, 0xFFFF00);
        btn.setScale(1.1);
      } else {
        bg.setStrokeStyle(4, 0xFFFFFF);
        btn.setScale(1);
      }
    });
  }

  private startSpecialty(scene: string): void {
    Audio.playClick();
    this.scene.start(scene);
  }

  private viewResults(): void {
    Audio.playClick();
    this.scene.start('Outcome');
  }

  private newRun(): void {
    const state = GlobalState.getInstance();
    state.reset();
    Audio.playClick();
    
    const text = this.add.text(640, 360, 'Starting new run...', TEXT_STYLES.heading);
    text.setOrigin(0.5);
    
    this.time.delayedCall(1000, () => {
      text.destroy();
    });
  }
}
