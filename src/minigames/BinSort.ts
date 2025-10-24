import Phaser from 'phaser';
import { createButton } from '../core/UIStyles';

interface Card {
  id: string;
  text: string;
  correct: string;
}

export class BinSort {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private cards: Array<{ card: Phaser.GameObjects.Container; data: Card; bin: number }> = [];
  private bins: Phaser.GameObjects.Rectangle[] = [];
  private correctThreshold: number;
  private onComplete: (success: boolean, errors: number) => void;
  private binLabels: string[];

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    cards: Card[],
    binLabels: [string, string],
    threshold: number,
    onComplete: (success: boolean, errors: number) => void
  ) {
    this.scene = scene;
    this.correctThreshold = threshold;
    this.onComplete = onComplete;
    this.binLabels = binLabels;
    this.container = scene.add.container(x, y);

    const instructionText = scene.add.text(0, -240, `Sort cards into bins: ${binLabels[0]} (left) or ${binLabels[1]} (right)`, {
      fontSize: '22px',
      color: '#FFFFFF'
    });
    instructionText.setOrigin(0.5);
    this.container.add(instructionText);

    // Create bins
    const binWidth = 250;
    const binHeight = 300;
    const bin1 = scene.add.rectangle(-200, 50, binWidth, binHeight, 0x2C3E50, 0.5);
    bin1.setStrokeStyle(4, 0x4ECDC4);
    const bin2 = scene.add.rectangle(200, 50, binWidth, binHeight, 0x2C3E50, 0.5);
    bin2.setStrokeStyle(4, 0xE74C3C);
    
    this.bins = [bin1, bin2];
    
    const label1 = scene.add.text(-200, -80, binLabels[0], {
      fontSize: '24px',
      color: '#4ECDC4',
      fontStyle: 'bold'
    });
    label1.setOrigin(0.5);
    
    const label2 = scene.add.text(200, -80, binLabels[1], {
      fontSize: '24px',
      color: '#E74C3C',
      fontStyle: 'bold'
    });
    label2.setOrigin(0.5);
    
    this.container.add([bin1, bin2, label1, label2]);

    // Create cards
    const cardWidth = 200;
    const cardHeight = 50;
    const cardsPerRow = 4;
    const startY = -200;
    
    for (let i = 0; i < cards.length; i++) {
      const row = Math.floor(i / cardsPerRow);
      const col = i % cardsPerRow;
      const x = -300 + col * 210;
      const y = startY + row * 70;
      
      const card = this.createCard(x, y, cardWidth, cardHeight, cards[i]);
      this.cards.push({ card, data: cards[i], bin: -1 });
    }

    // Validate button
    const validateBtn = createButton(scene, 0, 220, 200, 50, 'Validate', 0x4ECDC4, () => this.validate());
    this.container.add(validateBtn);
  }

  private createCard(x: number, y: number, width: number, height: number, data: Card): Phaser.GameObjects.Container {
    const card = this.scene.add.container(x, y);
    
    const bg = this.scene.add.rectangle(0, 0, width, height, 0x34495E);
    bg.setStrokeStyle(2, 0xFFFFFF);
    
    const label = this.scene.add.text(0, 0, data.text, {
      fontSize: '16px',
      color: '#FFFFFF',
      wordWrap: { width: width - 10 }
    });
    label.setOrigin(0.5);
    
    card.add([bg, label]);
    card.setSize(width, height);
    
    bg.setInteractive({ draggable: true, useHandCursor: true });
    this.scene.input.setDraggable(bg);
    
    bg.on('drag', (pointer: any, dragX: number, dragY: number) => {
      card.x = dragX;
      card.y = dragY;
    });
    
    bg.on('dragend', () => {
      this.snapToBin(card);
    });
    
    this.container.add(card);
    return card;
  }

  private snapToBin(card: Phaser.GameObjects.Container): void {
    let closestBin = -1;
    let closestDist = Infinity;
    
    for (let i = 0; i < this.bins.length; i++) {
      const bin = this.bins[i];
      const dist = Phaser.Math.Distance.Between(card.x, card.y, bin.x, bin.y);
      
      if (dist < closestDist && dist < 200) {
        closestDist = dist;
        closestBin = i;
      }
    }
    
    const cardIndex = this.cards.findIndex(c => c.card === card);
    if (cardIndex >= 0) {
      this.cards[cardIndex].bin = closestBin;
    }
  }

  private validate(): void {
    let correctCount = 0;
    
    for (const cardData of this.cards) {
      const expectedBin = cardData.data.correct === this.binLabels[0] ? 0 : 1;
      if (cardData.bin === expectedBin) {
        correctCount++;
      }
    }
    
    const success = correctCount >= this.correctThreshold;
    const errors = this.cards.length - correctCount;
    
    this.scene.time.delayedCall(500, () => {
      this.onComplete(success, errors);
    });
  }

  destroy(): void {
    this.container.destroy();
  }
}
