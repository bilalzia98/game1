import Phaser from 'phaser';

export const TextStyles = {
  title: {
    fontSize: '48px',
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    fontStyle: 'bold',
  },
  heading: {
    fontSize: '32px',
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    fontStyle: 'bold',
  },
  body: {
    fontSize: '22px',
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
  },
  button: {
    fontSize: '24px',
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    fontStyle: 'bold',
  },
  small: {
    fontSize: '18px',
    fontFamily: 'Arial, sans-serif',
    color: '#cccccc',
  },
};

export class UIButton extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Rectangle;
  private text: Phaser.GameObjects.Text;
  private focusRing: Phaser.GameObjects.Rectangle;
  private hasFocus: boolean = false;
  
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    label: string,
    onClick: () => void,
    bgColor: number = 0x4a90e2
  ) {
    super(scene, x, y);
    
    // Focus ring
    this.focusRing = scene.add.rectangle(0, 0, width + 8, height + 8, 0xffd700, 0);
    this.focusRing.setStrokeStyle(3, 0xffd700);
    this.add(this.focusRing);
    
    // Background
    this.bg = scene.add.rectangle(0, 0, width, height, bgColor);
    this.add(this.bg);
    
    // Text
    this.text = scene.add.text(0, 0, label, TextStyles.button);
    this.text.setOrigin(0.5);
    this.add(this.text);
    
    // Interactive
    this.setSize(width, height);
    this.setInteractive({ useHandCursor: true });
    
    this.on('pointerover', () => {
      this.setScale(1.05);
    });
    
    this.on('pointerout', () => {
      this.setScale(1.0);
    });
    
    this.on('pointerdown', () => {
      onClick();
    });
    
    scene.add.existing(this);
  }
  
  public setFocus(focus: boolean): void {
    this.hasFocus = focus;
    this.focusRing.setAlpha(focus ? 1 : 0);
    if (focus) {
      this.setScale(1.05);
    } else {
      this.setScale(1.0);
    }
  }
  
  public activate(): void {
    this.emit('pointerdown');
  }
  
  public setLabel(text: string): void {
    this.text.setText(text);
  }
  
  public setEnabled(enabled: boolean): void {
    this.setAlpha(enabled ? 1 : 0.5);
    if (enabled) {
      this.setInteractive();
    } else {
      this.disableInteractive();
    }
  }
}

export function createButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  label: string,
  onClick: () => void,
  bgColor: number = 0x4a90e2
): UIButton {
  return new UIButton(scene, x, y, width, height, label, onClick, bgColor);
}
