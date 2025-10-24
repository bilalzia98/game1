import Phaser from 'phaser';
import { GlobalState } from '../core/GlobalState';
import { createButton, TextStyles } from '../core/UIStyles';
import { Audio } from '../core/Audio';
import { TraitList, getTraitColor } from '../core/Traits';

export default class Outcome extends Phaser.Scene {
  constructor() {
    super('Outcome');
  }

  create() {
    const { width, height } = this.cameras.main;
    
    // Background
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);
    
    // Title
    const title = this.add.text(width / 2, 40, 'Your Results', TextStyles.title);
    title.setOrigin(0.5);
    
    // Get traits
    const traits = GlobalState.getAllTraitTotals();
    
    // Calculate recommendation
    const recommendation = this.calculateRecommendation(traits);
    
    // Display recommendation
    const recBox = this.add.rectangle(width / 2, 130, 700, 100, 0x4a90e2, 0.3);
    recBox.setStrokeStyle(3, 0x4a90e2);
    
    const recTitle = this.add.text(width / 2, 110, 'Recommended Specialty:', TextStyles.body);
    recTitle.setOrigin(0.5);
    
    const recText = this.add.text(width / 2, 145, recommendation.specialty, TextStyles.heading);
    recText.setOrigin(0.5);
    recText.setFontSize(32);
    recText.setColor('#ffd700');
    
    // Display reasoning
    const reasonText = this.add.text(width / 2, 185, recommendation.reason, {
      fontSize: '20px',
      color: '#cccccc',
      wordWrap: { width: 650 },
      align: 'center',
    });
    reasonText.setOrigin(0.5);
    
    // Display trait bars
    const traitStartY = 260;
    const traitSpacing = 50;
    const barMaxWidth = 200;
    
    this.add.text(width / 2 - 300, traitStartY - 30, 'Your Trait Profile:', TextStyles.heading)
      .setFontSize(24);
    
    TraitList.forEach((trait, index) => {
      const y = traitStartY + index * traitSpacing;
      const value = traits[trait];
      const barWidth = Math.max(0, Math.min(barMaxWidth, value * 20));
      
      // Trait name
      this.add.text(width / 2 - 300, y, trait, TextStyles.body).setFontSize(18);
      
      // Bar background
      this.add.rectangle(width / 2 - 50, y, barMaxWidth, 30, 0x333333);
      
      // Bar fill
      const color = getTraitColor(trait);
      this.add.rectangle(
        width / 2 - 50 - (barMaxWidth - barWidth) / 2,
        y,
        barWidth,
        30,
        color
      );
      
      // Value text
      this.add.text(width / 2 + 160, y, value.toString(), TextStyles.body)
        .setOrigin(0, 0.5)
        .setFontSize(20);
    });
    
    // Buttons
    const playAgainBtn = createButton(
      this,
      width / 2 - 110,
      height - 80,
      200,
      60,
      'Play Again',
      () => {
        GlobalState.resetTraits();
        Audio.playClick();
        this.scene.start('Hub');
      },
      0x2ecc71
    );
    
    const hubBtn = createButton(
      this,
      width / 2 + 110,
      height - 80,
      200,
      60,
      'Back to Hub',
      () => {
        Audio.playClick();
        this.scene.start('Hub');
      },
      0x4a90e2
    );
  }

  private calculateRecommendation(traits: Record<string, number>): { specialty: string; reason: string } {
    // Calculate composite scores
    const pedsScore = (traits.Empathy || 0) + (traits.Communication || 0);
    const techScore = (traits.Dexterity || 0) + (traits.DetailOrientation || 0);
    const handsScore = (traits.HandsOn || 0) + (traits.Dexterity || 0);
    const stressScore = traits.StressTolerance || 0;
    
    // Determine highest score
    const maxScore = Math.max(pedsScore, techScore, handsScore);
    
    // Apply decision rules
    if (pedsScore === maxScore && pedsScore > 0) {
      return {
        specialty: 'Pediatric Dentistry',
        reason: 'Your empathy and communication skills shine! Children need dentists who can connect with them.',
      };
    } else if (techScore === maxScore && techScore > 0) {
      // Choose between Endo and Ortho based on stress tolerance
      const techThreshold = Math.max(handsScore, pedsScore) + 2;
      
      if (stressScore >= techThreshold) {
        return {
          specialty: 'Endodontics',
          reason: 'Your precision, attention to detail, and ability to handle complex cases make you ideal for root canal therapy.',
        };
      } else {
        return {
          specialty: 'Orthodontics',
          reason: 'Your technical skills and meticulous nature are perfect for creating beautiful smiles over time.',
        };
      }
    } else if (handsScore === maxScore && handsScore > 0) {
      return {
        specialty: 'General Dentistry',
        reason: 'Your well-rounded hands-on skills and dexterity make you versatile for comprehensive patient care.',
      };
    }
    
    // Default fallback
    return {
      specialty: 'General Dentistry',
      reason: 'Your balanced skill set makes you a great fit for the broad scope of general practice.',
    };
  }
}
