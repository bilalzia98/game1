import Phaser from 'phaser';
import type { MinigameCallbacks } from '../types';
import { Audio } from '../core/Audio';

export class PrecisionPath {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private callbacks: MinigameCallbacks;
  
  private marker: Phaser.GameObjects.Circle;
  private pathOuter: Phaser.GameObjects.Rectangle;
  private pathInner: Phaser.GameObjects.Rectangle;
  private endZone: Phaser.GameObjects.Circle;
  
  private isDragging: boolean = false;
  private boundaryHits: number = 0;
  private maxHits: number = 3;
  private isComplete: boolean = false;
  
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    callbacks: MinigameCallbacks
  ) {
    this.scene = scene;
    this.callbacks = callbacks;
    
    this.container = scene.add.container(x, y);
    
    // Instructions
    const instructions = scene.add.text(0, -180, 'Drag the marker through the corridor without hitting the edges', {
      fontSize: '22px',
      color: '#ffffff',
    });
    instructions.setOrigin(0.5);
    this.container.add(instructions);
    
    // Path outer boundary
    this.pathOuter = scene.add.rectangle(0, 0, 600, 100, 0x333333);
    this.pathOuter.setStrokeStyle(3, 0xe74c3c);
    this.container.add(this.pathOuter);
    
    // Path inner safe zone
    this.pathInner = scene.add.rectangle(0, 0, 580, 80, 0x555555);
    this.container.add(this.pathInner);
    
    // Start zone
    const startZone = scene.add.circle(-280, 0, 15, 0x2ecc71);
    this.container.add(startZone);
    
    // End zone
    this.endZone = scene.add.circle(280, 0, 15, 0xffd700);
    this.container.add(this.endZone);
    
    // Marker
    this.marker = scene.add.circle(-280, 0, 12, 0xffffff);
    this.marker.setInteractive({ draggable: true, useHandCursor: true });
    this.container.add(this.marker);
    
    // Status
    const statusText = scene.add.text(0, 80, `Boundary Hits: 0/${this.maxHits}`, {
      fontSize: '22px',
      color: '#ffffff',
    });
    statusText.setOrigin(0.5);
    this.container.add(statusText);
    this.container.setData('statusText', statusText);
    
    this.setupDrag();
  }
  
  private setupDrag(): void {
    this.scene.input.on('drag', (pointer: any, gameObject: any, dragX: number, dragY: number) => {
      if (gameObject !== this.marker || this.isComplete) return;
      
      this.isDragging = true;
      
      const localX = dragX - this.container.x;
      const localY = dragY - this.container.y;
      
      // Constrain to path horizontal bounds
      const clampedX = Phaser.Math.Clamp(localX, -280, 280);
      const clampedY = Phaser.Math.Clamp(localY, -40, 40);
      
      this.marker.x = clampedX;
      this.marker.y = clampedY;
      
      // Check boundary
      this.checkBoundary();
      
      // Check end zone
      this.checkEndZone();
    });
    
    this.scene.input.on('dragend', () => {
      this.isDragging = false;
    });
  }
  
  private checkBoundary(): void {
    const markerBounds = this.marker.getBounds();
    const innerBounds = this.pathInner.getBounds();
    
    // Check if marker is outside inner safe zone
    const isOutside = 
      markerBounds.x < innerBounds.x ||
      markerBounds.x > innerBounds.right ||
      markerBounds.y < innerBounds.y ||
      markerBounds.y > innerBounds.bottom;
    
    if (isOutside && this.isDragging) {
      this.boundaryHits++;
      Audio.playError();
      this.updateStatus();
      
      if (this.boundaryHits >= this.maxHits) {
        this.fail();
      }
      
      // Flash marker red
      this.marker.setFillStyle(0xe74c3c);
      this.scene.time.delayedCall(200, () => {
        if (this.marker) {
          this.marker.setFillStyle(0xffffff);
        }
      });
    }
  }
  
  private checkEndZone(): void {
    const dist = Phaser.Math.Distance.Between(
      this.marker.x,
      this.marker.y,
      this.endZone.x,
      this.endZone.y
    );
    
    if (dist < 20 && !this.isComplete) {
      this.isComplete = true;
      Audio.playSuccess();
      if (this.callbacks.onSuccess) {
        this.callbacks.onSuccess();
      }
      if (this.callbacks.onComplete) {
        this.callbacks.onComplete(true);
      }
    }
  }
  
  private fail(): void {
    this.isComplete = true;
    this.marker.disableInteractive();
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
      statusText.setText(`Boundary Hits: ${this.boundaryHits}/${this.maxHits}`);
    }
  }
  
  public destroy(): void {
    this.scene.input.off('drag');
    this.scene.input.off('dragend');
    this.container.destroy();
  }
}
