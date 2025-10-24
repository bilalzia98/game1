import Phaser from 'phaser';
import type { MinigameCallbacks } from '../types';
import { Audio } from '../core/Audio';
import { createButton } from '../core/UIStyles';

export class OrderPuzzle {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private callbacks: MinigameCallbacks;
  
  private solution: string[];
  private cards: Phaser.GameObjects.Container[] = [];
  private slots: Phaser.GameObjects.Rectangle[] = [];
  private retries: number = 2;
  private currentRetry: number = 0;
  
  private validateButton: any;
  
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    solution: string[],
    callbacks: MinigameCallbacks
  ) {
    this.scene = scene;
    this.callbacks = callbacks;
    this.solution = solution;
    
    this.container = scene.add.container(x, y);
    
    // Instructions
    const instructions = scene.add.text(0, -200, 'Drag cards to slots in the correct order', {
      fontSize: '22px',
      color: '#ffffff',
    });
    instructions.setOrigin(0.5);
    this.container.add(instructions);
    
    this.createSlots();
    this.createCards();
    this.createValidateButton();
  }
  
  private createSlots(): void {
    const slotWidth = 120;
    const slotHeight = 80;
    const spacing = 140;
    const startX = -(this.solution.length - 1) * spacing / 2;
    
    for (let i = 0; i < this.solution.length; i++) {
      const slot = this.scene.add.rectangle(
        startX + i * spacing,
        0,
        slotWidth,
        slotHeight,
        0x555555
      );
      slot.setStrokeStyle(2, 0xffffff);
      slot.setData('index', i);
      slot.setData('card', null);
      this.container.add(slot);
      this.slots.push(slot);
      
      // Slot number
      const label = this.scene.add.text(
        startX + i * spacing,
        -60,
        `${i + 1}`,
        { fontSize: '18px', color: '#cccccc' }
      );
      label.setOrigin(0.5);
      this.container.add(label);
    }
  }
  
  private createCards(): void {
    const cardWidth = 110;
    const cardHeight = 70;
    const spacing = 130;
    const startX = -(this.solution.length - 1) * spacing / 2;
    
    // Shuffle solution for initial card positions
    const shuffled = [...this.solution].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < shuffled.length; i++) {
      const card = this.scene.add.container(startX + i * spacing, 150);
      
      const bg = this.scene.add.rectangle(0, 0, cardWidth, cardHeight, 0x4a90e2);
      card.add(bg);
      
      const text = this.scene.add.text(0, 0, shuffled[i], {
        fontSize: '16px',
        color: '#ffffff',
        wordWrap: { width: cardWidth - 10 },
        align: 'center',
      });
      text.setOrigin(0.5);
      card.add(text);
      
      card.setSize(cardWidth, cardHeight);
      card.setInteractive({ draggable: true, useHandCursor: true });
      card.setData('label', shuffled[i]);
      card.setData('homeX', startX + i * spacing);
      card.setData('homeY', 150);
      
      this.scene.input.setDraggable(card);
      
      this.container.add(card);
      this.cards.push(card);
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
      
      // Check if over a slot
      for (const slot of this.slots) {
        const slotBounds = slot.getBounds();
        const cardBounds = gameObject.getBounds();
        
        if (Phaser.Geom.Intersects.RectangleToRectangle(slotBounds, cardBounds)) {
          // Remove previous card from this slot
          const prevCard = slot.getData('card');
          if (prevCard) {
            prevCard.x = prevCard.getData('homeX');
            prevCard.y = prevCard.getData('homeY');
          }
          
          // Place this card in slot
          gameObject.x = slot.x;
          gameObject.y = slot.y;
          slot.setData('card', gameObject);
          placed = true;
          Audio.playClick();
          break;
        }
      }
      
      if (!placed) {
        // Return to home
        gameObject.x = gameObject.getData('homeX');
        gameObject.y = gameObject.getData('homeY');
      }
    });
  }
  
  private createValidateButton(): void {
    this.validateButton = createButton(
      this.scene,
      0,
      250,
      180,
      50,
      'Validate',
      () => this.validate(),
      0x2ecc71
    );
    this.container.add(this.validateButton);
  }
  
  private validate(): void {
    const order: string[] = [];
    
    for (const slot of this.slots) {
      const card = slot.getData('card');
      if (card) {
        order.push(card.getData('label'));
      } else {
        order.push('');
      }
    }
    
    const isCorrect = order.every((item, idx) => item === this.solution[idx]);
    
    if (isCorrect) {
      Audio.playSuccess();
      if (this.callbacks.onSuccess) {
        this.callbacks.onSuccess();
      }
      if (this.callbacks.onComplete) {
        this.callbacks.onComplete(true);
      }
    } else {
      this.currentRetry++;
      if (this.currentRetry >= this.retries) {
        Audio.playError();
        if (this.callbacks.onFail) {
          this.callbacks.onFail();
        }
        if (this.callbacks.onComplete) {
          this.callbacks.onComplete(false);
        }
      } else {
        Audio.playError();
        // Show retry message
        const retryText = this.scene.add.text(0, 300, `Incorrect! ${this.retries - this.currentRetry} attempts left`, {
          fontSize: '20px',
          color: '#e74c3c',
        });
        retryText.setOrigin(0.5);
        this.container.add(retryText);
        
        this.scene.time.delayedCall(2000, () => {
          retryText.destroy();
        });
      }
    }
  }
  
  public destroy(): void {
    this.scene.input.off('drag');
    this.scene.input.off('dragend');
    this.container.destroy();
  }
}
