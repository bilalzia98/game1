import Phaser from 'phaser';

export const TEXT_STYLES = {
  title: {
    fontSize: '64px',
    color: '#FFFFFF',
    fontStyle: 'bold',
    stroke: '#000000',
    strokeThickness: 4
  },
  heading: {
    fontSize: '32px',
    color: '#FFFFFF',
    fontStyle: 'bold'
  },
  body: {
    fontSize: '22px',
    color: '#FFFFFF'
  },
  button: {
    fontSize: '28px',
    color: '#FFFFFF',
    fontStyle: 'bold'
  },
  small: {
    fontSize: '18px',
    color: '#CCCCCC'
  }
};

export function createButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  color: number = 0x4ECDC4,
  callback?: () => void
): Phaser.GameObjects.Container {
  const container = scene.add.container(x, y);
  
  // Background
  const bg = scene.add.rectangle(0, 0, width, height, color);
  bg.setStrokeStyle(4, 0xFFFFFF);
  
  // Text
  const label = scene.add.text(0, 0, text, TEXT_STYLES.button);
  label.setOrigin(0.5);
  
  container.add([bg, label]);
  container.setSize(width, height);
  
  // Interactive
  bg.setInteractive({ useHandCursor: true })
    .on('pointerover', () => {
      container.setScale(1.05);
      bg.setFillStyle(color + 0x222222);
    })
    .on('pointerout', () => {
      container.setScale(1);
      bg.setFillStyle(color);
    })
    .on('pointerdown', () => {
      if (callback) callback();
    });
  
  // Store callback for keyboard access
  (container as any).callback = callback;
  (container as any).bgRect = bg;
  (container as any).normalColor = color;
  
  return container;
}

export function setButtonFocus(button: Phaser.GameObjects.Container, focused: boolean): void {
  const bg = (button as any).bgRect;
  const color = (button as any).normalColor;
  if (focused) {
    bg.setStrokeStyle(6, 0xFFFF00);
    button.setScale(1.05);
  } else {
    bg.setStrokeStyle(4, 0xFFFFFF);
    button.setScale(1);
    bg.setFillStyle(color);
  }
}

export function activateButton(button: Phaser.GameObjects.Container): void {
  const callback = (button as any).callback;
  if (callback) callback();
}
