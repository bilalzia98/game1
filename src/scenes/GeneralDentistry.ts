import Phaser from 'phaser';
import { GlobalState } from '../core/GlobalState';
import { createButton, TextStyles } from '../core/UIStyles';
import { Audio } from '../core/Audio';
import { TimingBar } from '../minigames/TimingBar';
import { OrderPuzzle } from '../minigames/OrderPuzzle';
import { BinSort } from '../minigames/BinSort';
import { generalEncounters, generalBinSortCards } from '../data/encounters';
import { getMentorFeedback } from '../data/dialogue';

export default class GeneralDentistry extends Phaser.Scene {
  private currentStep: number = 1;
  private totalSteps: number = 4;
  private errorCount: number = 0;
  private elapsedTime: number = 0;
  
  private currentMinigame: any = null;
  private headerText!: Phaser.GameObjects.Text;
  private descriptionText!: Phaser.GameObjects.Text;
  private choiceButtons: any[] = [];
  private actionButtons: any[] = [];

  constructor() {
    super('GeneralDentistry');
  }

  create() {
    const { width, height } = this.cameras.main;
    
    // Background
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);
    
    // Title
    const title = this.add.text(width / 2, 40, 'General Dentistry', TextStyles.heading);
    title.setOrigin(0.5);
    
    // Update UI Overlay
    const overlay = this.scene.get('UIOverlay');
    if (overlay) {
      (overlay as any).reset();
      (overlay as any).setProgress(this.currentStep, this.totalSteps);
    }
    
    // Header for encounter
    this.headerText = this.add.text(width / 2, 120, '', TextStyles.heading);
    this.headerText.setOrigin(0.5);
    this.headerText.setFontSize(28);
    
    // Description
    this.descriptionText = this.add.text(width / 2, 170, '', TextStyles.body);
    this.descriptionText.setOrigin(0.5);
    this.descriptionText.setWordWrapWidth(1000);
    
    // Start first encounter
    this.startEncounter();
    
    // Timer
    this.time.addEvent({
      delay: 1000,
      callback: () => {
        this.elapsedTime++;
        if (overlay) {
          (overlay as any).setTimer(this.elapsedTime);
        }
      },
      loop: true,
    });
  }

  update() {
    if (this.currentMinigame && this.currentMinigame.update) {
      this.currentMinigame.update();
    }
  }

  private startEncounter() {
    this.clearChoices();
    this.clearMinigame();
    
    if (this.currentStep === 1) {
      this.loadEncounter1();
    } else if (this.currentStep === 2) {
      this.loadEncounter2();
    } else if (this.currentStep === 3) {
      this.loadEncounter3();
    } else if (this.currentStep === 4) {
      this.showDebrief();
    }
  }

  private loadEncounter1() {
    const encounter = generalEncounters[0];
    this.headerText.setText(encounter.title);
    this.descriptionText.setText(encounter.description);
    
    // Show consent choices
    if (encounter.choices) {
      const startY = 230;
      encounter.choices.forEach((choice, index) => {
        const btn = createButton(
          this,
          640,
          startY + index * 70,
          800,
          60,
          choice.text,
          () => this.selectChoice1(index),
          0x4a90e2
        );
        this.choiceButtons.push(btn);
      });
    }
  }

  private selectChoice1(index: number) {
    const encounter = generalEncounters[0];
    if (!encounter.choices) return;
    
    const choice = encounter.choices[index];
    
    // Apply traits
    Object.entries(choice.traits).forEach(([trait, value]) => {
      GlobalState.addTrait(trait as any, value as number);
    });
    
    Audio.playClick();
    this.clearChoices();
    
    // Start timing minigame
    this.currentMinigame = new TimingBar(
      this,
      640,
      420,
      {
        onComplete: (success: boolean) => this.completeEncounter1(success),
      }
    );
    this.currentMinigame.start();
    
    // Add Next button
    const nextBtn = createButton(
      this,
      640,
      650,
      150,
      50,
      'Continue',
      () => this.advanceStep(),
      0x2ecc71
    );
    nextBtn.setEnabled(false);
    nextBtn.setData('type', 'next');
    this.actionButtons.push(nextBtn);
  }

  private completeEncounter1(success: boolean) {
    const encounter = generalEncounters[0];
    
    if (success && encounter.traits && encounter.traits.pass) {
      Object.entries(encounter.traits.pass).forEach(([trait, value]) => {
        GlobalState.addTrait(trait as any, value as number);
      });
    } else if (!success && encounter.traits && encounter.traits.fail) {
      Object.entries(encounter.traits.fail).forEach(([trait, value]) => {
        GlobalState.addTrait(trait as any, value as number);
      });
      this.errorCount++;
    }
    
    const overlay = this.scene.get('UIOverlay');
    if (overlay) {
      (overlay as any).setErrors(this.errorCount);
      (overlay as any).showMessage(success ? 'Success!' : 'Try again next time');
    }
    
    // Enable next button
    const nextBtn = this.actionButtons.find((btn) => btn.getData('type') === 'next');
    if (nextBtn) {
      nextBtn.setEnabled(true);
    }
  }

  private loadEncounter2() {
    const encounter = generalEncounters[1];
    this.headerText.setText(encounter.title);
    this.descriptionText.setText(encounter.description);
    
    // Add teamwork prompt
    const teamworkBtn = createButton(
      this,
      640,
      230,
      300,
      50,
      'Ask Leo for etch now?',
      () => this.handleTeamwork(),
      0x9b59b6
    );
    this.choiceButtons.push(teamworkBtn);
    
    // Start OrderPuzzle
    this.time.delayedCall(500, () => {
      if (encounter.config && encounter.config.solution) {
        this.currentMinigame = new OrderPuzzle(
          this,
          640,
          450,
          encounter.config.solution,
          {
            onComplete: (success: boolean) => this.completeEncounter2(success),
          }
        );
      }
      
      // Add Next button
      const nextBtn = createButton(
        this,
        640,
        650,
        150,
        50,
        'Continue',
        () => this.advanceStep(),
        0x2ecc71
      );
      nextBtn.setEnabled(false);
      nextBtn.setData('type', 'next');
      this.actionButtons.push(nextBtn);
    });
  }

  private handleTeamwork() {
    // Simple check - if clicked before minigame completes, it's timely
    GlobalState.addTrait('Teamwork', 1);
    Audio.playSuccess();
    
    const btn = this.choiceButtons[0];
    if (btn) {
      btn.setEnabled(false);
      btn.setLabel('Asked! ✓');
    }
  }

  private completeEncounter2(success: boolean) {
    const encounter = generalEncounters[1];
    
    if (success && encounter.traits && encounter.traits.pass) {
      Object.entries(encounter.traits.pass).forEach(([trait, value]) => {
        GlobalState.addTrait(trait as any, value as number);
      });
    } else if (!success && encounter.traits && encounter.traits.fail) {
      Object.entries(encounter.traits.fail).forEach(([trait, value]) => {
        GlobalState.addTrait(trait as any, value as number);
      });
      this.errorCount++;
    }
    
    const overlay = this.scene.get('UIOverlay');
    if (overlay) {
      (overlay as any).setErrors(this.errorCount);
      (overlay as any).showMessage(success ? 'Perfect sequence!' : 'Incorrect order');
    }
    
    // Enable next button
    const nextBtn = this.actionButtons.find((btn) => btn.getData('type') === 'next');
    if (nextBtn) {
      nextBtn.setEnabled(true);
    }
  }

  private loadEncounter3() {
    const encounter = generalEncounters[2];
    this.headerText.setText(encounter.title);
    this.descriptionText.setText(encounter.description);
    
    // Start BinSort
    this.time.delayedCall(500, () => {
      if (encounter.config) {
        this.currentMinigame = new BinSort(
          this,
          640,
          450,
          generalBinSortCards,
          encounter.config.threshold,
          encounter.config.leftLabel,
          encounter.config.rightLabel,
          {
            onComplete: (success: boolean) => this.completeEncounter3(success),
          }
        );
      }
      
      // Add Next button
      const nextBtn = createButton(
        this,
        640,
        680,
        150,
        50,
        'Continue',
        () => this.advanceStep(),
        0x2ecc71
      );
      nextBtn.setEnabled(false);
      nextBtn.setData('type', 'next');
      this.actionButtons.push(nextBtn);
    });
  }

  private completeEncounter3(success: boolean) {
    const encounter = generalEncounters[2];
    
    if (success && encounter.traits && encounter.traits.pass) {
      Object.entries(encounter.traits.pass).forEach(([trait, value]) => {
        GlobalState.addTrait(trait as any, value as number);
      });
    } else if (!success && encounter.traits && encounter.traits.fail) {
      Object.entries(encounter.traits.fail).forEach(([trait, value]) => {
        GlobalState.addTrait(trait as any, value as number);
      });
      this.errorCount++;
    }
    
    const overlay = this.scene.get('UIOverlay');
    if (overlay) {
      (overlay as any).setErrors(this.errorCount);
      (overlay as any).showMessage(success ? 'Excellent diagnosis!' : 'Review your picks');
    }
    
    // Enable next button
    const nextBtn = this.actionButtons.find((btn) => btn.getData('type') === 'next');
    if (nextBtn) {
      nextBtn.setEnabled(true);
    }
  }

  private showDebrief() {
    this.headerText.setText('Debriefing with Dr. Nguyen');
    
    const feedback = getMentorFeedback('general', this.errorCount);
    this.descriptionText.setText(feedback);
    this.descriptionText.setWordWrapWidth(900);
    
    // Show stats
    const statsY = 300;
    this.add.text(640, statsY, `Time: ${Math.floor(this.elapsedTime / 60)}:${(this.elapsedTime % 60).toString().padStart(2, '0')}`, TextStyles.body).setOrigin(0.5);
    this.add.text(640, statsY + 40, `Errors: ${this.errorCount}`, TextStyles.body).setOrigin(0.5);
    
    // Mark complete
    GlobalState.markSpecialtyComplete('general');
    GlobalState.save();
    
    // Back to hub button
    const backBtn = createButton(
      this,
      640,
      500,
      200,
      60,
      'Back to Hub',
      () => {
        this.scene.stop('UIOverlay');
        this.scene.start('Hub');
      },
      0x4a90e2
    );
    this.actionButtons.push(backBtn);
  }

  private advanceStep() {
    Audio.playClick();
    this.currentStep++;
    
    const overlay = this.scene.get('UIOverlay');
    if (overlay) {
      (overlay as any).setProgress(this.currentStep, this.totalSteps);
    }
    
    this.startEncounter();
  }

  private clearChoices() {
    this.choiceButtons.forEach((btn) => btn.destroy());
    this.choiceButtons = [];
  }

  private clearMinigame() {
    if (this.currentMinigame && this.currentMinigame.destroy) {
      this.currentMinigame.destroy();
      this.currentMinigame = null;
    }
    
    this.actionButtons.forEach((btn) => btn.destroy());
    this.actionButtons = [];
  }
}
