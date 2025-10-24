import Phaser from 'phaser';
import type { MinigameCallbacks } from '../types';
import { Audio } from '../core/Audio';
import { createButton } from '../core/UIStyles';

export interface Stage {
  label: string;
  requireTiming?: boolean;
  timingWindow?: number;
}

export class StepperStages {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private callbacks: MinigameCallbacks;
  
  private stages: Stage[];
  private currentStage: number = 0;
  private missCount: number = 0;
  private maxMisses: number;
  
  private nextButton: any;
  private timingBar: Phaser.GameObjects.Rectangle | null = null;
  private timingIndicator: Phaser.GameObjects.Rectangle | null = null;
  private timingActive: boolean = false;
  private timingPos: number = 0;
  private timingDirection: number = 1;
  
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    stages: Stage[],
    maxMisses: number,
    callbacks: MinigameCallbacks
  ) {
    this.scene = scene;
    this.callbacks = callbacks;
    this.stages = stages;
    this.maxMisses = maxMisses;
    
    this.container = scene.add.container(x, y);
    
    // Instructions
    const instructions = scene.add.text(0, -200, 'Complete each stage in order', {
      fontSize: '22px',
      color: '#ffffff',
    });
    instructions.setOrigin(0.5);
    this.container.add(instructions);
    
    // Stage display
    this.createStageDisplay();
    
    // Status
    const statusText = scene.add.text(0, 180, `Stage: 1/${stages.length} | Misses: 0/${maxMisses}`, {
      fontSize: '22px',
      color: '#ffffff',
    });
    statusText.setOrigin(0.5);
    this.container.add(statusText);
    this.container.setData('statusText', statusText);
    
    // Next button
    this.nextButton = createButton(
      this.scene,
      0,
      230,
      150,
      50,
      'Next',
      () => this.nextStage(),
      0x2ecc71
    );
    this.container.add(this.nextButton);
    
    this.showCurrentStage();
  }
  
  private createStageDisplay(): void {
    const stageList = this.scene.add.text(0, -50, '', {
      fontSize: '20px',
      color: '#ffffff',
      align: 'center',
    });
    stageList.setOrigin(0.5);
    this.container.add(stageList);
    this.container.setData('stageList', stageList);
  }
  
  private showCurrentStage(): void {
    const stageList = this.container.getData('stageList') as Phaser.GameObjects.Text;
    
    let text = '';
    for (let i = 0; i < this.stages.length; i++) {
      const prefix = i < this.currentStage ? '✓ ' : i === this.currentStage ? '→ ' : '  ';
      const color = i < this.currentStage ? '#2ecc71' : i === this.currentStage ? '#ffd700' : '#888888';
      text += prefix + this.stages[i].label + '\n';
    }
    
    stageList.setText(text);
    
    // Handle timing if required
    if (this.stages[this.currentStage].requireTiming) {
      this.startTiming();
      this.nextButton.setLabel('Click!');
    } else {
      this.stopTiming();
      this.nextButton.setLabel('Next');
    }
    
    this.updateStatus();
  }
  
  private startTiming(): void {
    if (this.timingBar) return;
    
    const barWidth = 400;
    const barHeight = 40;
    
    this.timingBar = this.scene.add.rectangle(0, 100, barWidth, barHeight, 0x333333);
    this.container.add(this.timingBar);
    
    const targetZone = this.scene.add.rectangle(0, 100, 100, barHeight, 0x2ecc71, 0.5);
    this.container.add(targetZone);
    
    this.timingIndicator = this.scene.add.rectangle(-barWidth / 2, 100, 8, barHeight, 0xffffff);
    this.container.add(this.timingIndicator);
    
    this.timingActive = true;
    this.timingPos = -barWidth / 2;
    this.timingDirection = 1;
  }
  
  private stopTiming(): void {
    if (this.timingBar) {
      this.timingBar.destroy();
      this.timingBar = null;
    }
    if (this.timingIndicator) {
      this.timingIndicator.destroy();
      this.timingIndicator = null;
    }
    this.timingActive = false;
  }
  
  public update(): void {
    if (!this.timingActive || !this.timingIndicator) return;
    
    const barWidth = 400;
    this.timingPos += this.timingDirection * 3;
    
    if (this.timingPos >= barWidth / 2) {
      this.timingPos = barWidth / 2;
      this.timingDirection = -1;
    } else if (this.timingPos <= -barWidth / 2) {
      this.timingPos = -barWidth / 2;
      this.timingDirection = 1;
    }
    
    this.timingIndicator.x = this.timingPos;
  }
  
  private nextStage(): void {
    if (this.stages[this.currentStage].requireTiming) {
      const inTarget = Math.abs(this.timingPos) < 50;
      if (!inTarget) {
        this.missCount++;
        Audio.playError();
        this.updateStatus();
        
        if (this.missCount > this.maxMisses) {
          this.fail();
          return;
        }
        
        // Flash and continue
        return;
      }
    }
    
    Audio.playClick();
    this.currentStage++;
    
    if (this.currentStage >= this.stages.length) {
      this.complete();
    } else {
      this.showCurrentStage();
    }
  }
  
  private complete(): void {
    this.stopTiming();
    Audio.playSuccess();
    if (this.callbacks.onSuccess) {
      this.callbacks.onSuccess();
    }
    if (this.callbacks.onComplete) {
      this.callbacks.onComplete(true);
    }
  }
  
  private fail(): void {
    this.stopTiming();
    if (this.callbacks.onFail) {
      this.callbacks.onFail();
    }
    if (this.callbacks.onComplete) {
      this.callbacks.onComplete(false);
    }
  }
  
  private updateStatus(): void {
    const statusText = this.container.getData('statusText') as Phaser.GameObjects.Text;
    if (statusText) {
      statusText.setText(`Stage: ${this.currentStage + 1}/${this.stages.length} | Misses: ${this.missCount}/${this.maxMisses}`);
    }
  }
  
  public destroy(): void {
    this.stopTiming();
    this.container.destroy();
  }
}
