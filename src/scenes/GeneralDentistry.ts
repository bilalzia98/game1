import Phaser from 'phaser';
import { TEXT_STYLES, createButton } from '../core/UIStyles';
import GlobalState from '../core/GlobalState';
import { getDifficultyConfig } from '../core/Difficulty';
import { TimingBar } from '../minigames/TimingBar';
import { OrderPuzzle } from '../minigames/OrderPuzzle';
import { BinSort } from '../minigames/BinSort';
import { ENCOUNTERS } from '../data/encounters';
import { getMentorFeedback } from '../data/dialogue';
import Audio from '../core/Audio';

export class GeneralDentistry extends Phaser.Scene {
  private step: number = 0;
  private errors: number = 0;
  private currentMinigame?: any;
  private encounterData = ENCOUNTERS.general;
  private choiceData: Record<string, any> = {};

  constructor() {
    super({ key: 'GeneralDentistry' });
  }

  create(): void {
    this.step = 0;
    this.errors = 0;
    this.choiceData = {};

    // Launch HUD
    this.scene.launch('UIOverlay', { parentScene: 'GeneralDentistry' });
    const hud = this.scene.get('UIOverlay') as any;
    hud.reset();
    hud.setProgress(0, 3);

    this.showEncounter();
  }

  update(): void {
    this.currentMinigame?.update?.();
  }

  private showEncounter(): void {
    this.children.removeAll();

    const encounter = this.encounterData[this.step];
    if (!encounter) {
      this.showDebrief();
      return;
    }

    // Title
    const title = this.add.text(640, 80, encounter.title, TEXT_STYLES.heading);
    title.setOrigin(0.5);

    const description = this.add.text(640, 140, encounter.description, {
      ...TEXT_STYLES.body,
      wordWrap: { width: 1000 }
    });
    description.setOrigin(0.5);

    // Show choices if available
    if (encounter.choices) {
      const choiceY = 220;
      encounter.choices.forEach((choice, i) => {
        const btn = createButton(this, 640, choiceY + i * 70, 700, 50, choice.text, 0x34495E, () => {
          this.handleChoice(choice.id);
          btn.destroy();
        });
        this.add.existing(btn);
      });
    }

    // Start minigame button
    const startBtn = createButton(this, 640, 600, 200, 50, 'Start', 0x4ECDC4, () => {
      startBtn.destroy();
      this.startMinigame();
    });
    this.add.existing(startBtn);
  }

  private handleChoice(choiceId: string): void {
    const state = GlobalState.getInstance();
    
    switch (this.step) {
      case 0: // E1 consent choices
        if (choiceId === 'empathy') {
          state.addTrait('Empathy', 1);
          state.addTrait('Communication', 1);
        } else if (choiceId === 'stress') {
          state.addTrait('StressTolerance', 1);
          state.addTrait('Empathy', -1);
        } else if (choiceId === 'handson') {
          state.addTrait('Communication', -1);
          state.addTrait('HandsOn', 1);
        }
        break;
    }
    
    this.choiceData[`e${this.step}_choice`] = choiceId;
  }

  private startMinigame(): void {
    const encounter = this.encounterData[this.step];
    const config = getDifficultyConfig(GlobalState.getInstance().difficulty);

    switch (this.step) {
      case 0: // Timing bar
        this.currentMinigame = new TimingBar(
          this,
          640,
          400,
          {
            speed: config.speed,
            targetHits: config.rounds * 3,
            allowedMistakes: config.allowedMistakes,
            duration: 30000
          },
          (success, errors) => this.handleMinigameComplete(success, errors)
        );
        this.currentMinigame.start();
        break;

      case 1: // Order puzzle
        this.currentMinigame = new OrderPuzzle(
          this,
          640,
          380,
          ['Isolate', 'Etch', 'Rinse', 'Bond', 'Light-cure', 'Composite', 'Contour', 'Polish'],
          ['Isolate', 'Etch', 'Rinse', 'Bond', 'Light-cure', 'Composite', 'Contour', 'Polish'],
          (success, errors) => {
            // Teamwork check
            const askedForHelp = Math.random() > 0.5; // Simulated
            if (askedForHelp) {
              GlobalState.getInstance().addTrait('Teamwork', 1);
            } else {
              GlobalState.getInstance().addTrait('Teamwork', -1);
            }
            this.handleMinigameComplete(success, errors);
          }
        );
        break;

      case 2: // Bin sort
        this.currentMinigame = new BinSort(
          this,
          640,
          320,
          [
            { id: 'duration', text: 'Duration of pain?', correct: 'good' },
            { id: 'trigger', text: 'Hot/cold trigger?', correct: 'good' },
            { id: 'night', text: 'Worse at night?', correct: 'good' },
            { id: 'color', text: 'Favorite color?', correct: 'bad' },
            { id: 'swelling', text: 'Any swelling?', correct: 'good' },
            { id: 'hobbies', text: 'Hobbies?', correct: 'bad' },
            { id: 'bite', text: 'Pain on biting?', correct: 'good' },
            { id: 'weather', text: 'Weather preference?', correct: 'bad' }
          ],
          ['Helpful', 'Less Relevant'],
          6,
          (success, errors) => this.handleMinigameComplete(success, errors)
        );
        break;
    }

    const hud = this.scene.get('UIOverlay') as any;
    hud.showMessage('Good luck!');
  }

  private handleMinigameComplete(success: boolean, errors: number): void {
    this.errors += errors;
    const state = GlobalState.getInstance();
    
    // Award traits based on encounter and success
    switch (this.step) {
      case 0: // Timing bar
        if (success) {
          state.addTrait('Dexterity', 1);
          state.addTrait('DetailOrientation', 1);
          state.addTrait('HandsOn', 1);
        } else {
          state.addTrait('Dexterity', -1);
        }
        break;

      case 1: // Order puzzle
        if (success) {
          state.addTrait('DetailOrientation', 1);
          state.addTrait('Dexterity', 1);
        }
        break;

      case 2: // Bin sort
        if (success) {
          state.addTrait('DetailOrientation', 1);
          state.addTrait('Communication', 1);
        } else {
          state.addTrait('DetailOrientation', -1);
        }
        break;
    }

    state.save();
    
    if (this.currentMinigame?.destroy) {
      this.currentMinigame.destroy();
      this.currentMinigame = null;
    }

    const hud = this.scene.get('UIOverlay') as any;
    hud.setErrors(this.errors);
    
    if (success) {
      Audio.playSuccess();
      hud.showMessage('Success!');
    } else {
      Audio.playError();
      hud.showMessage('Try again');
    }

    this.showContinue();
  }

  private showContinue(): void {
    const retryBtn = createButton(this, 500, 650, 150, 50, 'Retry', 0x95A5A6, () => {
      retryBtn.destroy();
      nextBtn.destroy();
      this.startMinigame();
    });
    this.add.existing(retryBtn);

    const nextBtn = createButton(this, 780, 650, 150, 50, 'Next', 0x2ECC71, () => {
      retryBtn.destroy();
      nextBtn.destroy();
      this.step++;
      const hud = this.scene.get('UIOverlay') as any;
      hud.setProgress(this.step, 3);
      this.showEncounter();
    });
    this.add.existing(nextBtn);
  }

  private showDebrief(): void {
    this.children.removeAll();
    
    const feedback = getMentorFeedback('nguyen', this.errors, 10);
    
    const title = this.add.text(640, 150, 'Debrief - Dr. Nguyen', TEXT_STYLES.heading);
    title.setOrigin(0.5);

    const feedbackText = this.add.text(640, 280, feedback, {
      ...TEXT_STYLES.body,
      wordWrap: { width: 900 },
      align: 'center'
    });
    feedbackText.setOrigin(0.5);

    // Show trait changes
    const state = GlobalState.getInstance();
    const summaryText = this.add.text(640, 400, 'You explored general dentistry fundamentals.\nYour experiences shaped your profile.', {
      ...TEXT_STYLES.body,
      align: 'center'
    });
    summaryText.setOrigin(0.5);

    state.setProgress('general', true);
    state.save();

    const hubBtn = createButton(this, 640, 550, 200, 50, 'Back to Hub', 0x4ECDC4, () => {
      this.scene.stop('UIOverlay');
      this.scene.start('Hub');
    });
    this.add.existing(hubBtn);
  }
}
