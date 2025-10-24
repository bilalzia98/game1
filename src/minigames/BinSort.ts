import Phaser from 'phaser';
import type { MinigameCallbacks } from '../types';
import { Audio } from '../core/Audio';
import { createButton } from '../core/UIStyles';

export interface BinSortCard {
  label: string;
  correctBin: 'left' | 'right';
}

export class BinSort {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private callbacks: MinigameCallbacks;
  
  private cards: BinSortCard[];
  private cardObjects: Phaser.GameObjects.Container[] = [];
  private leftBin: Phaser.GameObjects.Rectangle;
  private rightBin: Phaser.GameObjects.Rectangle;
  private threshold: number;
  
  private validateButton: any;
  
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    cards: BinSortCard[],
    threshold: number,
    leftLabel: string,
    rightLabel: string,
    callbacks: MinigameCallbacks
  ) {
    this.scene = scene;
    this.callbacks = callbacks;
    this.cards = cards;
    this.threshold = threshold;
    
    this.container = scene.add.container(x, y);
    
    // Instructions
    const instructions = scene.add.text(0, -220, 'Drag cards to the correct bin', {
      fontSize: '22px',
      color: '#ffffff',
    });
    instructions.setOrigin(0.5);
    this.container.add(instructions);
    
    // Left bin
    this.leftBin = scene.add.rectangle(-250, 0, 200, 250, 0x2ecc71, 0.3);
    this.leftBin.setStrokeStyle(3, 0x2ecc71);
    this.leftBin.setData('type', 'left');
    this.leftBin.setData('cards', []);
    this.container.add(this.leftBin);
    
    const leftText = scene.add.text(-250, -150, leftLabel, {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    leftText.setOrigin(0.5);
    this.container.add(leftText);
    
    // Right bin
    this.rightBin = scene.add.rectangle(250, 0, 200, 250, 0x4a90e2, 0.3);
    this.rightBin.setStrokeStyle(3, 0x4a90e2);
    this.rightBin.setData('type', 'right');
    this.rightBin.setData('cards', []);
    this.container.add(this.rightBin);
    
    const rightText = scene.add.text(250, -150, rightLabel, {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    rightText.setOrigin(0.5);
    this.container.add(rightText);
    
    this.createCards();
    this.createValidateButton();
  }
  
  private createCards(): void {
    const cardWidth = 140;
    const cardHeight = 50;
    const cols = 4;
    const spacing = 160;
    const rowSpacing = 70;
    
    for (let i = 0; i < this.cards.length; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = -240 + col * spacing;
      const y = 200 + row * rowSpacing;
      
      const card = this.scene.add.container(x, y);
      
      const bg = this.scene.add.rectangle(0, 0, cardWidth, cardHeight, 0x555555);
      card.add(bg);
      
      const text = this.scene.add.text(0, 0, this.cards[i].label, {
        fontSize: '16px',
        color: '#ffffff',
        wordWrap: { width: cardWidth - 10 },
        align: 'center',
      });
      text.setOrigin(0.5);
      card.add(text);
      
      card.setSize(cardWidth, cardHeight);
      card.setInteractive({ draggable: true, useHandCursor: true });
      card.setData('cardData', this.cards[i]);
      card.setData('homeX', x);
      card.setData('homeY', y);
      card.setData('bin', null);
      
      this.scene.input.setDraggable(card);
      
      this.container.add(card);
      this.cardObjects.push(card);
    }
    
    this.setupDragListeners();
  }
  
  private setupDragListeners(): void {
    this.scene.input.on('drag', (pointer: any, gameObject: any, dragX: number, dragY: number) => {
      gameObject.x = dragX - this.container.x;
      gameObject.y = dragY - this.container.y;
    });
    
    this.scene.input.on('dragend', (pointer: any, gameObject: any) => {
      let placed = false;
      
      const bins = [this.leftBin, this.rightBin];
      
      for (const bin of bins) {
        const binBounds = bin.getBounds();
        const cardBounds = gameObject.getBounds();
        
        if (Phaser.Geom.Intersects.RectangleToRectangle(binBounds, cardBounds)) {
          // Remove from previous bin
          const prevBin = gameObject.getData('bin');
          if (prevBin) {
            const prevCards = prevBin.getData('cards');
            const index = prevCards.indexOf(gameObject);
            if (index > -1) prevCards.splice(index, 1);
          }
          
          // Add to new bin
          const binCards = bin.getData('cards');
          binCards.push(gameObject);
          gameObject.setData('bin', bin);
          
          // Position in bin
          const binX = bin.x;
          const binY = bin.y - 100 + binCards.length * 30;
          gameObject.x = binX;
          gameObject.y = binY;
          
          placed = true;
          Audio.playClick();
          break;
        }
      }
      
      if (!placed) {
        // Return to home
        const prevBin = gameObject.getData('bin');
        if (prevBin) {
          const prevCards = prevBin.getData('cards');
          const index = prevCards.indexOf(gameObject);
          if (index > -1) prevCards.splice(index, 1);
          gameObject.setData('bin', null);
        }
        
        gameObject.x = gameObject.getData('homeX');
        gameObject.y = gameObject.getData('homeY');
      }
    });
  }
  
  private createValidateButton(): void {
    this.validateButton = createButton(
      this.scene,
      0,
      -180,
      180,
      50,
      'Validate',
      () => this.validate(),
      0x2ecc71
    );
    this.container.add(this.validateButton);
  }
  
  private validate(): void {
    let correct = 0;
    
    for (const cardObj of this.cardObjects) {
      const bin = cardObj.getData('bin');
      const cardData = cardObj.getData('cardData') as BinSortCard;
      
      if (bin) {
        const binType = bin.getData('type');
        if (binType === cardData.correctBin) {
          correct++;
        }
      }
    }
    
    if (correct >= this.threshold) {
      Audio.playSuccess();
      if (this.callbacks.onSuccess) {
        this.callbacks.onSuccess();
      }
      if (this.callbacks.onComplete) {
        this.callbacks.onComplete(true);
      }
    } else {
      Audio.playError();
      if (this.callbacks.onFail) {
        this.callbacks.onFail();
      }
      if (this.callbacks.onComplete) {
        this.callbacks.onComplete(false);
      }
    }
  }
  
  public destroy(): void {
    this.scene.input.off('drag');
    this.scene.input.off('dragend');
    this.container.destroy();
  }
}
