import Phaser from 'phaser';

export class PrecisionPath {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private marker: Phaser.GameObjects.Circle;
  private path: Phaser.GameObjects.Rectangle;
  private boundary: Phaser.GameObjects.Rectangle;
  private errors: number = 0;
  private maxErrors: number = 3;
  private onComplete: (success: boolean, errors: number) => void;
  private isDragging: boolean = false;
  private startZone: Phaser.GameObjects.Rectangle;
  private endZone: Phaser.GameObjects.Circle;
  private instructionText: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    onComplete: (success: boolean, errors: number) => void
  ) {
    this.scene = scene;
    this.onComplete = onComplete;
    this.container = scene.add.container(x, y);

    this.instructionText = scene.add.text(0, -200, 'Drag marker through the corridor without hitting edges', {
      fontSize: '22px',
      color: '#FFFFFF'
    });
    this.instructionText.setOrigin(0.5);
    this.container.add(this.instructionText);

    // Create corridor
    this.boundary = scene.add.rectangle(0, 0, 500, 120, 0xFF0000, 0.3);
    this.boundary.setStrokeStyle(4, 0xFF0000);
    
    this.path = scene.add.rectangle(0, 0, 500, 60, 0x00FF00, 0.3);
    this.path.setStrokeStyle(3, 0x00FF00);
    
    this.container.add([this.boundary, this.path]);

    // Start zone
    this.startZone = scene.add.rectangle(-240, 0, 40, 60, 0x4ECDC4);
    this.startZone.setStrokeStyle(3, 0xFFFFFF);
    this.container.add(this.startZone);
    
    // End zone
    this.endZone = scene.add.circle(240, 0, 25, 0xFFD700);
    this.endZone.setStrokeStyle(3, 0xFFFFFF);
    this.container.add(this.endZone);

    // Marker
    this.marker = scene.add.circle(-240, 0, 15, 0xFFFFFF);
    this.marker.setInteractive({ draggable: true, useHandCursor: true });
    this.container.add(this.marker);
    
    scene.input.setDraggable(this.marker);
    
    this.marker.on('dragstart', () => {
      this.isDragging = true;
    });
    
    this.marker.on('drag', (pointer: any, dragX: number, dragY: number) => {
      const localX = dragX - this.container.x;
      const localY = dragY - this.container.y;
      
      // Check bounds
      if (Math.abs(localY) > 30 || localX < -250 || localX > 250) {
        this.errors++;
        this.marker.setFillStyle(0xFF0000);
        this.updateStatus();
        
        if (this.errors >= this.maxErrors) {
          this.marker.disableInteractive();
          this.scene.time.delayedCall(500, () => {
            this.onComplete(false, this.errors);
          });
          return;
        }
        
        this.scene.time.delayedCall(200, () => {
          if (this.marker) this.marker.setFillStyle(0xFFFFFF);
        });
      }
      
      this.marker.x = localX;
      this.marker.y = localY;
      
      // Check end zone
      if (Phaser.Math.Distance.Between(localX, localY, this.endZone.x, this.endZone.y) < 30) {
        this.marker.disableInteractive();
        this.marker.setFillStyle(0x00FF00);
        this.scene.time.delayedCall(500, () => {
          this.onComplete(true, this.errors);
        });
      }
    });

    const statusText = scene.add.text(0, 100, `Boundary hits: ${this.errors}/${this.maxErrors}`, {
      fontSize: '22px',
      color: '#FFFFFF'
    });
    statusText.setOrigin(0.5);
    this.container.add(statusText);
    (this as any).statusText = statusText;
  }

  private updateStatus(): void {
    const statusText = (this as any).statusText as Phaser.GameObjects.Text;
    statusText.setText(`Boundary hits: ${this.errors}/${this.maxErrors}`);
  }

  destroy(): void {
    this.container.destroy();
  }
}
