import Phaser from 'phaser';
import { TEXT_STYLES, createButton } from '../core/UIStyles';
import GlobalState from '../core/GlobalState';
import { getDifficultyConfig } from '../core/Difficulty';
import { PrecisionPath } from '../minigames/PrecisionPath';
import { StepperStages } from '../minigames/StepperStages';
import { TimingBar } from '../minigames/TimingBar';
import { getMentorFeedback } from '../data/dialogue';
import Audio from '../core/Audio';

export class Orthodontics extends Phaser.Scene {
  private step: number = 0;
  private errors: number = 0;
  private currentMinigame?: any;
  private choiceData: Record<string, any> = {};

  constructor() {
    super({ key: 'Orthodontics' });
  }

  create(): void {
    this.step = 0;
    this.errors = 0;
    this.choiceData = {};

    this.scene.launch('UIOverlay', { parentScene: 'Orthodontics' });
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
      'Bracket Positioning',
      'Archwire Seating',
      'Patient Expectations'
    ];
    
    const descriptions = [
      'Position brackets on anterior teeth. Keep marker in the safe zone.',
      'Complete the wire sequence: Seat → Cut distal ends → Ligate brackets',
      'Teen patient asks about soreness and diet. What do you say?'
    ];

    const title = this.add.text(640, 80, titles[this.step], TEXT_STYLES.heading);
    title.setOrigin(0.5);

    const description = this.add.text(640, 140, descriptions[this.step], {
      ...TEXT_STYLES.body,
      wordWrap: { width: 1000 }
    });
    description.setOrigin(0.5);

    // Step-specific choices
    if (this.step === 0) {
      const btn = createButton(this, 640, 220, 400, 50, 'Ensure dry field first?', 0x34495E, () => {
        GlobalState.getInstance().addTrait('HandsOn', 1);
        this.choiceData.dryfield = true;
        btn.destroy();
      });
      this.add.existing(btn);
    } else if (this.step === 2) {
      const choices = [
        { text: 'A) Explain soreness timeline, suggest soft foods, offer wax', id: 'communicate' },
        { text: 'B) "Pain means progress—tough it out"', id: 'stress' },
        { text: 'C) Use technical jargon about force systems', id: 'jargon' }
      ];
      
      const choiceY = 220;
      choices.forEach((choice, i) => {
        const btn = createButton(this, 640, choiceY + i * 70, 700, 50, choice.text, 0x34495E, () => {
          this.handleChoice(choice.id);
          // Remove all choice buttons
          this.children.each(child => {
            if (child.type === 'Container' && child.y >= 220 && child.y < 400) {
              child.destroy();
            }
          });
        });
        this.add.existing(btn);
      });
    }

    const startBtn = createButton(this, 640, 600, 200, 50, 'Start', 0x9B59B6, () => {
      startBtn.destroy();
      this.startMinigame();
    });
    this.add.existing(startBtn);
  }

  private handleChoice(choiceId: string): void {
    const state = GlobalState.getInstance();
    
    if (this.step === 2) {
      if (choiceId === 'communicate') {
        state.addTrait('Communication', 1);
        state.addTrait('Empathy', 1);
      } else if (choiceId === 'stress') {
        state.addTrait('StressTolerance', 1);
        state.addTrait('Empathy', -1);
      } else if (choiceId === 'jargon') {
        state.addTrait('Communication', -1);
      }
    }
  }

  private startMinigame(): void {
    const config = getDifficultyConfig(GlobalState.getInstance().difficulty);

    switch (this.step) {
      case 0: // Precision path
        this.currentMinigame = new PrecisionPath(
          this,
          640,
          380,
          (success, errors) => this.handleMinigameComplete(success, errors)
        );
        break;

      case 1: // Stepper stages
        this.currentMinigame = new StepperStages(
          this,
          640,
          350,
          ['Seat wire', 'Cut distal ends', 'Ligate brackets'],
          config.allowedMistakes,
          true,
          (success, errors) => {
            // Teamwork prompt
            GlobalState.getInstance().addTrait('Teamwork', 1);
            this.handleMinigameComplete(success, errors);
          }
        );
        break;

      case 2: // Timing bar (quiz simulation)
        this.currentMinigame = new TimingBar(
          this,
          640,
          400,
          {
            speed: config.speed,
            targetHits: config.rounds * 2,
            allowedMistakes: config.allowedMistakes,
            duration: 20000
          },
          (success, errors) => this.handleMinigameComplete(success, errors)
        );
        this.currentMinigame.start();
        break;
    }

    const hud = this.scene.get('UIOverlay') as any;
    hud.showMessage('Focus!');
  }

  private handleMinigameComplete(success: boolean, errors: number): void {
    this.errors += errors;
    const state = GlobalState.getInstance();
    
    switch (this.step) {
      case 0: // Precision
        if (success) {
          state.addTrait('Dexterity', 1);
          state.addTrait('DetailOrientation', 1);
        } else {
          state.addTrait('Dexterity', -1);
        }
        if (!this.choiceData.dryfield) {
          state.addTrait('DetailOrientation', -1);
        }
        break;

      case 1: // Stepper
        if (success) {
          state.addTrait('HandsOn', 1);
          state.addTrait('Teamwork', 1);
          state.addTrait('StressTolerance', 1);
        } else {
          state.addTrait('DetailOrientation', -1);
          state.addTrait('Empathy', -1);
        }
        break;

      case 2: // Quiz
        if (success) {
          state.addTrait('DetailOrientation', 1);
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
      hud.showMessage('Excellent!');
    } else {
      Audio.playError();
      hud.showMessage('Keep practicing');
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
    
    const feedback = getMentorFeedback('shah', this.errors, 10);
    
    const title = this.add.text(640, 150, 'Debrief - Dr. Shah', TEXT_STYLES.heading);
    title.setOrigin(0.5);

    const feedbackText = this.add.text(640, 280, feedback, {
      ...TEXT_STYLES.body,
      wordWrap: { width: 900 },
      align: 'center'
    });
    feedbackText.setOrigin(0.5);

    const summaryText = this.add.text(640, 400, 'You experienced the precision and patience of orthodontics.\nEvery adjustment brings a patient closer to their ideal smile.', {
      ...TEXT_STYLES.body,
      align: 'center'
    });
    summaryText.setOrigin(0.5);

    const state = GlobalState.getInstance();
    state.setProgress('ortho', true);
    state.save();

    const hubBtn = createButton(this, 640, 550, 200, 50, 'Back to Hub', 0x9B59B6, () => {
      this.scene.stop('UIOverlay');
      this.scene.start('Hub');
    });
    this.add.existing(hubBtn);
  }
}
