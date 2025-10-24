import Phaser from 'phaser';
import { TEXT_STYLES, createButton } from '../core/UIStyles';
import GlobalState from '../core/GlobalState';
import { ALL_TRAITS, getTraitDisplay } from '../core/Traits';
import Audio from '../core/Audio';

export class Outcome extends Phaser.Scene {
  constructor() {
    super({ key: 'Outcome' });
  }

  create(): void {
    const state = GlobalState.getInstance();
    const traits = state.traits;

    // Calculate scores
    const pedsScore = traits.Empathy + traits.Communication;
    const techScore = traits.Dexterity + traits.DetailOrientation;
    const handsScore = traits.HandsOn + traits.Dexterity;
    const stressScore = traits.StressTolerance;

    // Determine recommendation
    let recommendation = 'General Dentistry';
    let description = 'You have a balanced foundation suited to comprehensive patient care.';
    let color = 0x4ECDC4;

    if (pedsScore > techScore && pedsScore > handsScore) {
      recommendation = 'Pediatric Dentistry';
      description = 'Your empathy and communication skills shine. You connect naturally with young patients.';
      color = 0xE74C3C;
    } else if (techScore > pedsScore && techScore > handsScore) {
      if (stressScore >= Math.max(handsScore, pedsScore) + 2) {
        recommendation = 'Endodontics';
        description = 'Your precision under pressure and technical mastery make you ideal for complex cases.';
        color = 0xF39C12;
      } else {
        recommendation = 'Orthodontics';
        description = 'Your detail orientation and technical skill are perfect for long-term transformative care.';
        color = 0x9B59B6;
      }
    } else if (handsScore > techScore && handsScore > pedsScore) {
      recommendation = 'General Dentistry';
      description = 'Your hands-on approach and versatility suit the breadth of general practice.';
      color = 0x4ECDC4;
    }

    // Title
    const title = this.add.text(640, 80, 'Your Specialty Profile', TEXT_STYLES.title);
    title.setOrigin(0.5);

    // Recommendation
    const recTitle = this.add.text(640, 180, 'Recommended Specialty:', TEXT_STYLES.heading);
    recTitle.setOrigin(0.5);

    const recText = this.add.text(640, 240, recommendation, {
      fontSize: '48px',
      color: `#${color.toString(16).padStart(6, '0')}`,
      fontStyle: 'bold'
    });
    recText.setOrigin(0.5);

    const descText = this.add.text(640, 310, description, {
      ...TEXT_STYLES.body,
      wordWrap: { width: 900 },
      align: 'center'
    });
    descText.setOrigin(0.5);

    // Show trait breakdown
    const traitTitle = this.add.text(640, 380, 'Your Trait Profile:', TEXT_STYLES.heading);
    traitTitle.setOrigin(0.5);

    const col1X = 320;
    const col2X = 960;
    let yPos = 440;

    ALL_TRAITS.forEach((trait, i) => {
      const x = i < 4 ? col1X : col2X;
      if (i === 4) yPos = 440;

      const value = traits[trait];
      const valueColor = value > 0 ? '#00FF00' : value < 0 ? '#FF6B6B' : '#FFFFFF';
      
      const traitText = this.add.text(x, yPos, `${getTraitDisplay(trait)}: `, {
        fontSize: '22px',
        color: '#FFFFFF'
      });
      traitText.setOrigin(1, 0);

      const valueText = this.add.text(x + 10, yPos, `${value > 0 ? '+' : ''}${value}`, {
        fontSize: '22px',
        color: valueColor,
        fontStyle: 'bold'
      });
      valueText.setOrigin(0, 0);

      yPos += 35;
    });

    // Buttons
    const playAgainBtn = createButton(this, 500, 640, 200, 50, 'Play Again', 0x2ECC71, () => {
      state.reset();
      Audio.playClick();
      this.scene.start('Hub');
    });
    this.add.existing(playAgainBtn);

    const hubBtn = createButton(this, 780, 640, 200, 50, 'Back to Hub', 0x4ECDC4, () => {
      Audio.playClick();
      this.scene.start('Hub');
    });
    this.add.existing(hubBtn);

    // Note about progress
    const progressCount = [state.progress.general, state.progress.ortho, state.progress.peds, state.progress.endo]
      .filter(p => p).length;
    
    if (progressCount < 4) {
      const note = this.add.text(640, 700, `You've completed ${progressCount}/4 specialties. Try them all for a complete profile!`, {
        fontSize: '18px',
        color: '#CCCCCC',
        align: 'center'
      });
      note.setOrigin(0.5);
    }
  }
}
