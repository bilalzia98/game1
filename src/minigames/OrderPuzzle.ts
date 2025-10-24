import Phaser from 'phaser';
import { createButton } from '../core/UIStyles';

export class OrderPuzzle {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private cards: Array<{ card: Phaser.GameObjects.Container; label: string; slot: number }> = [];
  private slots: Phaser.GameObjects.Rectangle[] = [];
  private correctOrder: string[];
  private attempts: number = 0;
  private maxAttempts: number = 3;
  private onComplete: (success: boolean, errors: number) => void;
  private validateButton?: Phaser.GameObjects.Container;
  private instructionText: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    items: string[],
    correctOrder: string[],
    onComplete: (success: boolean, errors: number) => void
  ) {
    this.scene = scene;
    this.correctOrder = correctOrder;
    this.onComplete = onComplete;
    this.container = scene.add.container(x, y);

    this.instructionText = scene.add.text(0, -200, 'Drag cards into correct order, then click Validate', {
      fontSize: '22px',
      color: '#FFFFFF'
    });
    this.instructionText.setOrigin(0.5);
    this.container.add(this.instructionText);

    // Create slots
    const slotWidth = 150;
    const slotHeight = 60;
    const spacing = 20;
    const totalWidth = items.length * slotWidth + (items.length - 1) * spacing;
    const startX = -totalWidth / 2 + slotWidth / 2;

    for (let i = 0; i < items.length; i++) {
      const slot = scene.add.rectangle(
        startX + i * (slotWidth + spacing),
        0,
        slotWidth,
        slotHeight,
        0x333333
      );
      slot.setStrokeStyle(3, 0xFFFFFF);
      this.slots.push(slot);
      this.container.add(slot);
      
      // Add slot number
      const slotNum = scene.add.text(slot.x, slot.y + 50, `${i + 1}`, {
        fontSize: '18px',
        color: '#888888'
      });
      slotNum.setOrigin(0.5);
      this.container.add(slotNum);
    }

    // Create cards (shuffled)
    const shuffled = [...items].sort(() => Math.random() - 0.5);
    for (let i = 0; i < shuffled.length; i++) {
      const card = this.createCard(
        startX + i * (slotWidth + spacing),
        -100,
        slotWidth - 10,
        slotHeight - 10,
        shuffled[i],
        i
      );
      this.cards.push({ card, label: shuffled[i], slot: -1 });
    }

    // Validate button
    this.validateButton = createButton(scene, 0, 150, 200, 50, 'Validate', 0x4ECDC4, () => this.validate());
    this.container.add(this.validateButton);
  }

  private createCard(x: number, y: number, width: number, height: number, text: string, index: number): Phaser.GameObjects.Container {
    const card = this.scene.add.container(x, y);
    
    const bg = this.scene.add.rectangle(0, 0, width, height, 0x4ECDC4);
    bg.setStrokeStyle(2, 0xFFFFFF);
    
    const label = this.scene.add.text(0, 0, text, {
      fontSize: '18px',
      color: '#FFFFFF',
      wordWrap: { width: width - 10 }
    });
    label.setOrigin(0.5);
    
    card.add([bg, label]);
    card.setSize(width, height);
    
    // Make draggable
    bg.setInteractive({ draggable: true, useHandCursor: true });
    
    this.scene.input.setDraggable(bg);
    
    bg.on('drag', (pointer: any, dragX: number, dragY: number) => {
      card.x = dragX;
      card.y = dragY;
    });
    
    bg.on('dragend', () => {
      this.snapToSlot(card, index);
    });
    
    this.container.add(card);
    return card;
  }

  private snapToSlot(card: Phaser.GameObjects.Container, cardIndex: number): void {
    let closestSlot = -1;
    let closestDist = Infinity;
    
    for (let i = 0; i < this.slots.length; i++) {
      const slot = this.slots[i];
      const globalSlot = this.container.getWorldTransformMatrix().transformPoint(slot.x, slot.y);
      const dist = Phaser.Math.Distance.Between(card.x, card.y, globalSlot.x, globalSlot.y);
      
      if (dist < closestDist && dist < 100) {
        closestDist = dist;
        closestSlot = i;
      }
    }
    
    if (closestSlot >= 0) {
      // Check if slot is occupied
      const occupant = this.cards.find(c => c.slot === closestSlot);
      if (occupant && occupant.card !== card) {
        // Swap
        occupant.slot = this.cards[cardIndex].slot;
        if (occupant.slot >= 0) {
          occupant.card.x = this.slots[occupant.slot].x;
          occupant.card.y = this.slots[occupant.slot].y;
        }
      }
      
      this.cards[cardIndex].slot = closestSlot;
      card.x = this.slots[closestSlot].x;
      card.y = this.slots[closestSlot].y;
    }
  }

  private validate(): void {
    this.attempts++;
    
    // Check order
    const currentOrder: string[] = new Array(this.correctOrder.length);
    for (const cardData of this.cards) {
      if (cardData.slot >= 0) {
        currentOrder[cardData.slot] = cardData.label;
      }
    }
    
    const correct = currentOrder.every((item, i) => item === this.correctOrder[i]);
    
    if (correct) {
      this.instructionText.setText('Correct! Well done.');
      this.instructionText.setColor('#00FF00');
      this.scene.time.delayedCall(1000, () => {
        this.onComplete(true, this.attempts - 1);
      });
    } else if (this.attempts >= this.maxAttempts) {
      this.instructionText.setText('Out of attempts. Try again next time.');
      this.instructionText.setColor('#FF0000');
      this.scene.time.delayedCall(1500, () => {
        this.onComplete(false, this.attempts);
      });
    } else {
      this.instructionText.setText(`Incorrect. ${this.maxAttempts - this.attempts} attempts remaining.`);
      this.instructionText.setColor('#FFA500');
    }
  }

  destroy(): void {
    this.container.destroy();
  }
}
