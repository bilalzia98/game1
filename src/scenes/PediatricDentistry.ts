import Phaser from 'phaser';
import { TEXT_STYLES, createButton } from '../core/UIStyles';
import GlobalState from '../core/GlobalState';
import { getDifficultyConfig } from '../core/Difficulty';
import { TimingBar } from '../minigames/TimingBar';
import { BinSort } from '../minigames/BinSort';
import { OrderPuzzle } from '../minigames/OrderPuzzle';
import { getMentorFeedback } from '../data/dialogue';
import Audio from '../core/Audio';

export class PediatricDentistry extends Phaser.Scene {
  private step: number = 0;
  private errors: number = 0;
  private currentMinigame?: any;
  private choiceData: Record<string, any> = {};

  constructor() {
    super({ key: 'PediatricDentistry' });
  }

  create(): void {
    this.step = 0;
    this.errors = 0;
    this.choiceData = {};

    this.scene.launch('UIOverlay', { parentScene: 'PediatricDentistry' });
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

    if (this.step >= 3) {
      this.showDebrief();
      return;
    }

    const titles = [
      'Tell-Show-Do Technique',
      'Caries Risk Assessment',
      'Fluoride Varnish Application'
    ];
    
    const descriptions = [
      '6-year-old patient is scared. Use Tell-Show-Do to build trust.',
      'Review patient history. Sort factors into high-risk vs low-risk.',
      'Apply fluoride varnish safely. Arrange steps in correct order.'
    ];

    const title = this.add.text(640, 80, titles[this.step], TEXT_STYLES.heading);
    title.setOrigin(0.5);

    const description = this.add.text(640, 140, descriptions[this.step], {
      ...TEXT_STYLES.body,
      wordWrap: { width: 1000 }
    });
    description.setOrigin(0.5);

    if (this.step === 0) {
      const choices = [
        { text: 'A) Show instrument, explain gently, praise bravery', id: 'empathy' },
        { text: 'B) Just do it quickly, less time to worry', id: 'quick' }
      ];
      
      const choiceY = 220;
      choices.forEach((choice, i) => {
        const btn = createButton(this, 640, choiceY + i * 70, 700, 50, choice.text, 0x34495E, () => {
          this.handleChoice(choice.id);
          this.children.each(child => {
            if (child.type === 'Container' && child.y >= 220 && child.y < 360) {
              child.destroy();
            }
          });
        });
        this.add.existing(btn);
      });
    } else if (this.step === 1) {
      const btn = createButton(this, 640, 220, 400, 50, 'Offer sticker and set goals?', 0x34495E, () => {
        GlobalState.getInstance().addTrait('Empathy', 1);
        this.choiceData.sticker = true;
        btn.destroy();
      });
      this.add.existing(btn);
    }

    const startBtn = createButton(this, 640, 600, 200, 50, 'Start', 0xE74C3C, () => {
      startBtn.destroy();
      this.startMinigame();
    });
    this.add.existing(startBtn);
  }

  private handleChoice(choiceId: string): void {
    const state = GlobalState.getInstance();
    
    if (this.step === 0) {
      if (choiceId === 'empathy') {
        state.addTrait('Empathy', 1);
        state.addTrait('Communication', 1);
      } else if (choiceId === 'quick') {
        state.addTrait('Empathy', -1);
        state.addTrait('HandsOn', 1);
      }
    }
  }

  private startMinigame(): void {
    const config = getDifficultyConfig(GlobalState.getInstance().difficulty);

    switch (this.step) {
      case 0: // Timing bar (calm meter)
        this.currentMinigame = new TimingBar(
          this,
          640,
          400,
          {
            speed: config.speed * 0.8,
            targetHits: config.rounds * 3,
            allowedMistakes: config.allowedMistakes,
            duration: 25000
          },
          (success, errors) => this.handleMinigameComplete(success, errors)
        );
        this.currentMinigame.start();
        break;

      case 1: // Bin sort
        this.currentMinigame = new BinSort(
          this,
          640,
          320,
          [
            { id: 'sugar', text: 'Frequent sugar intake', correct: 'high' },
            { id: 'fluoride', text: 'Fluoride exposure', correct: 'low' },
            { id: 'hygiene', text: 'Poor oral hygiene', correct: 'high' },
            { id: 'sealants', text: 'Has sealants', correct: 'low' },
            { id: 'cavities', text: 'Prior cavities', correct: 'high' },
            { id: 'water', text: 'Drinks water', correct: 'low' },
            { id: 'sippy', text: 'Bedtime bottle', correct: 'high' },
            { id: 'checkup', text: 'Regular checkups', correct: 'low' },
            { id: 'snacks', text: 'Frequent snacking', correct: 'high' }
          ],
          ['Low Risk', 'High Risk'],
          7,
          (success, errors) => this.handleMinigameComplete(success, errors)
        );
        break;

      case 2: // Order puzzle
        this.currentMinigame = new OrderPuzzle(
          this,
          640,
          380,
          ['Dry teeth', 'Apply thin layer', 'No spitting', 'No eating 30min', 'Brush tomorrow morning'],
          ['Dry teeth', 'Apply thin layer', 'No spitting', 'No eating 30min', 'Brush tomorrow morning'],
          (success, errors) => this.handleMinigameComplete(success, errors)
        );
        break;
    }

    const hud = this.scene.get('UIOverlay') as any;
    hud.showMessage('You can do it!');
  }

  private handleMinigameComplete(success: boolean, errors: number): void {
    this.errors += errors;
    const state = GlobalState.getInstance();
    
    switch (this.step) {
      case 0: // Calm meter
        if (success) {
          state.addTrait('Teamwork', 1);
          state.addTrait('Communication', 1);
        } else {
          state.addTrait('Communication', -1);
        }
        break;

      case 1: // Caries risk
        if (success) {
          state.addTrait('DetailOrientation', 1);
          state.addTrait('Communication', 1);
        } else {
          state.addTrait('DetailOrientation', -1);
        }
        break;

      case 2: // Fluoride varnish
        if (success) {
          state.addTrait('DetailOrientation', 1);
          state.addTrait('HandsOn', 1);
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
      hud.showMessage('Great job!');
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
    
    const feedback = getMentorFeedback('rivera', this.errors, 10);
    
    const title = this.add.text(640, 150, 'Debrief - Dr. Rivera', TEXT_STYLES.heading);
    title.setOrigin(0.5);

    const feedbackText = this.add.text(640, 280, feedback, {
      ...TEXT_STYLES.body,
      wordWrap: { width: 900 },
      align: 'center'
    });
    feedbackText.setOrigin(0.5);

    const summaryText = this.add.text(640, 400, 'Working with children requires patience, empathy, and creativity.\nYou made a difference in a young patient\'s life today.', {
      ...TEXT_STYLES.body,
      align: 'center'
    });
    summaryText.setOrigin(0.5);

    const state = GlobalState.getInstance();
    state.setProgress('peds', true);
    state.save();

    const hubBtn = createButton(this, 640, 550, 200, 50, 'Back to Hub', 0xE74C3C, () => {
      this.scene.stop('UIOverlay');
      this.scene.start('Hub');
    });
    this.add.existing(hubBtn);
  }
}
