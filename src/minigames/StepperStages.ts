import Phaser from 'phaser';
import { createButton } from '../core/UIStyles';
import { TimingBar, TimingBarConfig } from './TimingBar';

export class StepperStages {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private stages: string[];
  private currentStage: number = 0;
  private errors: number = 0;
  private maxErrors: number;
  private onComplete: (success: boolean, errors: number) => void;
  private timingBar?: TimingBar;
  private hasTimingGate: boolean;
  private nextButton?: Phaser.GameObjects.Container;
  private stageTexts: Phaser.GameObjects.Text[] = [];

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    stages: string[],
    maxErrors: number,
    hasTimingGate: boolean,
    onComplete: (success: boolean, errors: number) => void
  ) {
    this.scene = scene;
    this.stages = stages;
    this.maxErrors = maxErrors;
    this.hasTimingGate = hasTimingGate;
    this.onComplete = onComplete;
    this.container = scene.add.container(x, y);

    const title = scene.add.text(0, -250, 'Complete each stage in order', {
      fontSize: '28px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    title.setOrigin(0.5);
    this.container.add(title);

    // Create stage list
    for (let i = 0; i < stages.length; i++) {
      const stageText = scene.add.text(-250, -150 + i * 50, `${i + 1}. ${stages[i]}`, {
        fontSize: '22px',
        color: i === 0 ? '#FFFFFF' : '#666666'
      });
      this.stageTexts.push(stageText);
      this.container.add(stageText);
    }

    this.nextButton = createButton(scene, 0, 200, 180, 50, 'Next Stage', 0x4ECDC4, () => this.nextStage());
    this.container.add(this.nextButton);

    const errorText = scene.add.text(0, 270, `Errors: 0/${maxErrors}`, {
      fontSize: '22px',
      color: '#FFFFFF'
    });
    errorText.setOrigin(0.5);
    this.container.add(errorText);
    (this as any).errorText = errorText;
  }

  private nextStage(): void {
    if (this.currentStage >= this.stages.length - 1) {
      this.complete(true);
      return;
    }

    // Check if we need timing gate for this stage
    if (this.hasTimingGate && this.currentStage === 1 && !this.timingBar) {
      this.startTimingGate();
      return;
    }

    this.currentStage++;
    this.updateStageDisplay();

    if (this.currentStage >= this.stages.length - 1) {
      const btn = this.nextButton?.list[1] as Phaser.GameObjects.Text;
      if (btn) btn.setText('Complete');
    }
  }

  private startTimingGate(): void {
    if (this.nextButton) this.nextButton.setVisible(false);

    const config: TimingBarConfig = {
      speed: 1.0,
      targetHits: 3,
      allowedMistakes: 2,
      duration: 15000
    };

    this.timingBar = new TimingBar(
      this.scene,
      this.container.x,
      this.container.y + 50,
      config,
      (success, errors) => {
        this.timingBar?.destroy();
        this.timingBar = undefined;
        
        if (!success) {
          this.errors += errors;
          this.updateErrorDisplay();
        }
        
        if (this.nextButton) this.nextButton.setVisible(true);
        this.currentStage++;
        this.updateStageDisplay();

        if (this.errors > this.maxErrors) {
          this.complete(false);
        }
      }
    );

    this.timingBar.start();
  }

  private updateStageDisplay(): void {
    for (let i = 0; i < this.stageTexts.length; i++) {
      if (i < this.currentStage) {
        this.stageTexts[i].setColor('#00FF00');
        this.stageTexts[i].setText(`✓ ${i + 1}. ${this.stages[i]}`);
      } else if (i === this.currentStage) {
        this.stageTexts[i].setColor('#FFFFFF');
      } else {
        this.stageTexts[i].setColor('#666666');
      }
    }
  }

  private updateErrorDisplay(): void {
    const errorText = (this as any).errorText as Phaser.GameObjects.Text;
    errorText.setText(`Errors: ${this.errors}/${this.maxErrors}`);
  }

  private complete(success: boolean): void {
    this.scene.time.delayedCall(500, () => {
      this.onComplete(success, this.errors);
    });
  }

  update(): void {
    this.timingBar?.update();
  }

  destroy(): void {
    this.timingBar?.destroy();
    this.container.destroy();
  }
}
