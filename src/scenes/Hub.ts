import Phaser from 'phaser';
import { GlobalState } from '../core/GlobalState';
import { createButton } from '../core/UIStyles';
import { TextStyles } from '../core/UIStyles';
import { Audio } from '../core/Audio';

export default class Hub extends Phaser.Scene {
  private buttons: any[] = [];
  private selectedIndex: number = 0;
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys | null = null;
  private enterKey: Phaser.Input.Keyboard.Key | null = null;
  private difficultyButtons: any[] = [];

  constructor() {
    super('Hub');
  }

  create() {
    const { width, height } = this.cameras.main;

    // Title
    const title = this.add.text(width / 2, 80, 'Roots Beneath the Smile', TextStyles.title);
    title.setOrigin(0.5);

    // Subtitle
    const subtitle = this.add.text(
      width / 2,
      140,
      'Discover Your Dental Specialty',
      TextStyles.heading
    );
    subtitle.setOrigin(0.5);
    subtitle.setFontSize(28);

    // Difficulty selector
    this.add.text(width / 2, 220, 'Difficulty:', TextStyles.body).setOrigin(0.5);

    const difficulties = ['Bronze', 'Silver', 'Gold'];
    const diffY = 270;
    const diffSpacing = 140;
    const startX = width / 2 - diffSpacing;

    difficulties.forEach((diff, index) => {
      const btn = createButton(
        this,
        startX + index * diffSpacing,
        diffY,
        120,
        45,
        diff,
        () => this.setDifficulty(diff as any),
        diff === GlobalState.difficulty ? 0xffd700 : 0x555555
      );
      this.difficultyButtons.push(btn);
    });

    // Specialty buttons
    const buttonY = 380;
    const buttonSpacing = 100;

    const generalBtn = createButton(
      this,
      width / 2 - 220,
      buttonY,
      200,
      80,
      'General\nDentistry',
      () => this.startSpecialty('GeneralDentistry')
    );
    this.buttons.push(generalBtn);

    const orthoBtn = createButton(
      this,
      width / 2 + 20,
      buttonY,
      200,
      80,
      'Orthodontics',
      () => this.startSpecialty('Orthodontics')
    );
    this.buttons.push(orthoBtn);

    const pedsBtn = createButton(
      this,
      width / 2 - 220,
      buttonY + buttonSpacing,
      200,
      80,
      'Pediatric\nDentistry',
      () => this.startSpecialty('PediatricDentistry')
    );
    this.buttons.push(pedsBtn);

    const endoBtn = createButton(
      this,
      width / 2 + 20,
      buttonY + buttonSpacing,
      200,
      80,
      'Endodontics',
      () => this.startSpecialty('Endodontics')
    );
    this.buttons.push(endoBtn);

    // Results button
    const resultsBtn = createButton(
      this,
      width / 2,
      580,
      180,
      60,
      'View Results',
      () => this.viewResults(),
      0x9b59b6
    );
    this.buttons.push(resultsBtn);

    // New Run button
    const newRunBtn = createButton(
      this,
      width / 2,
      660,
      180,
      50,
      'New Run',
      () => this.newRun(),
      0xe74c3c
    );
    this.add.existing(newRunBtn);

    // Keyboard setup
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    }

    this.updateButtonFocus();

    // Instructions
    const instructions = this.add.text(
      width / 2,
      height - 20,
      'Use Arrow Keys to navigate, Enter to select',
      TextStyles.small
    );
    instructions.setOrigin(0.5);
  }

  update() {
    if (!this.cursors || !this.enterKey) return;

    if (Phaser.Input.Keyboard.JustDown(this.cursors.up!)) {
      this.selectedIndex = Math.max(0, this.selectedIndex - 2);
      this.updateButtonFocus();
      Audio.playClick();
    }

    if (Phaser.Input.Keyboard.JustDown(this.cursors.down!)) {
      this.selectedIndex = Math.min(this.buttons.length - 1, this.selectedIndex + 2);
      this.updateButtonFocus();
      Audio.playClick();
    }

    if (Phaser.Input.Keyboard.JustDown(this.cursors.left!)) {
      this.selectedIndex = Math.max(0, this.selectedIndex - 1);
      this.updateButtonFocus();
      Audio.playClick();
    }

    if (Phaser.Input.Keyboard.JustDown(this.cursors.right!)) {
      this.selectedIndex = Math.min(this.buttons.length - 1, this.selectedIndex + 1);
      this.updateButtonFocus();
      Audio.playClick();
    }

    if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
      this.buttons[this.selectedIndex].activate();
    }
  }

  private updateButtonFocus() {
    this.buttons.forEach((btn, index) => {
      btn.setFocus(index === this.selectedIndex);
    });
  }

  private setDifficulty(level: 'Bronze' | 'Silver' | 'Gold') {
    GlobalState.setDifficulty(level);
    Audio.playClick();

    // Update button colors
    this.difficultyButtons.forEach((btn) => {
      const btnLabel = btn.list[1].text;
      if (btnLabel === level) {
        btn.list[0].setFillStyle(0xffd700);
      } else {
        btn.list[0].setFillStyle(0x555555);
      }
    });
  }

  private startSpecialty(specialty: string) {
    Audio.playClick();
    this.scene.start(specialty);
    this.scene.launch('UIOverlay');
  }

  private viewResults() {
    Audio.playClick();
    this.scene.start('Outcome');
  }

  private newRun() {
    Audio.playClick();
    GlobalState.resetTraits();
    const text = this.add.text(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      'Progress Reset!',
      { fontSize: '32px', color: '#2ecc71' }
    );
    text.setOrigin(0.5);
    this.time.delayedCall(1000, () => {
      text.destroy();
    });
  }
}
