# Roots Beneath the Smile - Game Design Document

## 🎯 Core Concept

An interactive educational game that helps dental students discover their ideal specialty through hands-on simulation of real clinical scenarios.

## 🎮 Game Loop

```
Hub → Specialty Selection → 3 Encounters → Debrief → Hub/Results
```

Each specialty takes 8-12 minutes on first playthrough.

## 🏥 Specialties

### 1. General Dentistry
**Mentor:** Dr. Nguyen  
**Focus:** Versatility, patient communication, common procedures

**Encounters:**
1. **Anxious Patient - Routine Prophylaxis**
   - Choice: Communication approach (A/B/C)
   - Minigame: TimingBar (calming technique)
   - Traits: Empathy, Communication, Dexterity, HandsOn

2. **Composite Restoration Sequence**
   - Interactive: Request assistance for teamwork
   - Minigame: OrderPuzzle (8-step sequence)
   - Traits: DetailOrientation, Dexterity, Teamwork

3. **Toothache Differential Diagnosis**
   - Minigame: BinSort (8 cards, need 6+ correct)
   - Traits: DetailOrientation, Communication

### 2. Orthodontics
**Mentor:** Dr. Shah  
**Focus:** Precision, long-term planning, aesthetics

**Encounters:**
1. **Bracket Positioning Precision**
   - Choice: Dry field preparation
   - Minigame: PrecisionPath (navigate corridor)
   - Traits: Dexterity, DetailOrientation, HandsOn

2. **Wire Seating and Ligation**
   - Interactive: Request ligatures
   - Minigame: StepperStages (4 stages, timing on stage 2)
   - Traits: HandsOn, Teamwork, StressTolerance

3. **Patient Education - Expectations**
   - Choice: Communication style (A/B/C)
   - Quiz format
   - Traits: Communication, Empathy

### 3. Pediatric Dentistry
**Mentor:** Dr. Rivera  
**Focus:** Child psychology, behavior management, prevention

**Encounters:**
1. **Tell-Show-Do with Fearful Child**
   - Choice: Approach style (empathetic vs. direct)
   - Minigame: TimingBar (calm meter)
   - Traits: Empathy, Communication, Teamwork

2. **Caries Risk Assessment**
   - Interactive: Offer sticker and goal-setting
   - Minigame: BinSort (9 cards, need 7+ correct)
   - Traits: DetailOrientation, Communication, Empathy

3. **Fluoride Varnish Application**
   - Minigame: OrderPuzzle (5-step protocol)
   - Traits: DetailOrientation, HandsOn

### 4. Endodontics
**Mentor:** Dr. Patel  
**Focus:** Surgical precision, complex diagnostics, stress management

**Encounters:**
1. **Diagnosis and Access Opening**
   - Choice: Rubber dam isolation
   - Minigame: PrecisionPath (access preparation)
   - Traits: Dexterity, StressTolerance, HandsOn, DetailOrientation

2. **Working Length and Canal Prep**
   - Interactive: Mention irrigant safety
   - Minigame: StepperStages (4 stages, timing on stage 3)
   - Traits: DetailOrientation, Dexterity, Teamwork

3. **Obturation and Post-Op Instructions**
   - Minigame: OrderPuzzle (5-step obturation)
   - Traits: Communication, HandsOn

## 🎲 Minigame Mechanics

### TimingBar
- Moving white indicator across a bar
- Green target zone in center
- Press SPACE when indicator is in zone
- Success: targetHits reached (difficulty × 6)
- Failure: errors exceed allowed (4/3/2 for Bronze/Silver/Gold)

### OrderPuzzle
- Cards displayed in random order
- Drag to numbered slots (1→N)
- "Validate" checks exact sequence
- 2 retry attempts
- Success: all cards in correct order

### PrecisionPath
- Drag marker from start (green) to end (gold)
- Corridor with safe zone (inner) and boundaries (outer)
- 3 boundary hits = failure
- Success: reach end zone without failing

### BinSort
- Cards with labels
- Two bins (left/right or category names)
- Drag cards to appropriate bin
- "Validate" counts correct placements
- Success: threshold met (varies by encounter)

### StepperStages
- Sequential stages (3-4 steps)
- "Next" button advances
- Optional timing requirement on certain stages
- Max misses allowed (2)
- Success: complete all stages without exceeding misses

## 📊 Trait System

### 7 Core Traits
1. **Communication** - Patient education, explanations, team coordination
2. **Empathy** - Understanding patient anxiety, child psychology
3. **Dexterity** - Fine motor skills, instrument control
4. **DetailOrientation** - Diagnosis accuracy, protocol adherence
5. **HandsOn** - Practical technique preference, procedural confidence
6. **StressTolerance** - Complex case management, time pressure
7. **Teamwork** - Delegation, assistance requests, collaboration

### Scoring
- Traits start at 0
- Range: typically -2 to +8 per trait
- Positive actions: +1 point
- Negative actions: -1 point
- Minigame success: +1 to +2 points
- Minigame failure: -1 point

## 🎖️ Difficulty System

| Level | Speed | Rounds | Allowed Mistakes | Description |
|-------|-------|--------|------------------|-------------|
| Bronze | 0.85× | 2 | 4 | Relaxed pace, forgiving |
| Silver | 1.0× | 3 | 3 | Standard challenge |
| Gold | 1.2× | 4 | 2 | Expert mode, precise |

**Effects:**
- TimingBar: indicator speed, required hits
- StepperStages: timing window
- All minigames: error tolerance

## 🏆 Recommendation Algorithm

### Composite Scores
```
PedsScore = Empathy + Communication
TechScore = Dexterity + DetailOrientation  
HandsScore = HandsOn + Dexterity
StressScore = StressTolerance
```

### Decision Tree
1. **IF** PedsScore is highest AND > 0
   - **RECOMMEND:** Pediatric Dentistry

2. **ELSE IF** TechScore is highest AND > 0
   - **IF** StressScore ≥ max(HandsScore, PedsScore) + 2
     - **RECOMMEND:** Endodontics
   - **ELSE**
     - **RECOMMEND:** Orthodontics

3. **ELSE IF** HandsScore is highest AND > 0
   - **RECOMMEND:** General Dentistry

4. **ELSE** (default)
   - **RECOMMEND:** General Dentistry

### Reasoning Examples
- **High Empathy + Communication** → "Children need dentists who connect"
- **High Tech + High Stress** → "Complex cases require precision under pressure"
- **High Tech + Moderate Stress** → "Creating beautiful smiles over time"
- **High Hands-On** → "Versatile for comprehensive patient care"

## 🎨 UI/UX Design

### Color Palette
- **Background:** `#1a1a2e` (dark blue-gray)
- **Primary:** `#4a90e2` (blue)
- **Success:** `#2ecc71` (green)
- **Error:** `#e74c3c` (red)
- **Warning:** `#f39c12` (orange)
- **Highlight:** `#ffd700` (gold)
- **Purple:** `#9b59b6` (special actions)

### Accessibility
- **Text Size:** 22px minimum (body), 48px (titles)
- **Contrast:** White text on dark backgrounds (WCAG AAA)
- **Focus Rings:** 3px gold border on focused elements
- **Keyboard:**
  - Arrow keys: navigation
  - Enter/Space: activate
  - Tab: standard focus
  - P: pause/resume

### Visual Feedback
- **Hover:** 1.05× scale
- **Click:** Color flash
- **Success:** Green flash + audio beep (high pitch)
- **Error:** Red flash + audio beep (low pitch)
- **Focus:** Gold ring (3px stroke)

## 💾 Save System

### LocalStorage Schema
```json
{
  "traits": {
    "Communication": 3,
    "Empathy": 2,
    // ... other traits
  },
  "difficulty": "Silver",
  "progress": {
    "general": true,
    "ortho": false,
    "peds": false,
    "endo": false
  }
}
```

### Save Triggers
- Auto-save after each encounter
- Manual save on "Back to Hub"
- Difficulty change saves immediately
- "New Run" clears traits and progress

## 🎵 Audio Design

### WebAudio Tones
- **Click:** 300 Hz sine wave, 50ms
- **Success:** 523 Hz → 659 Hz sequence, 100ms + 150ms
- **Error:** 200 Hz sawtooth, 200ms

**Note:** Audio is non-intrusive and optional (browser permissions may block)

## 📈 Progression Flow

### Session 1 (20-30 min)
- Hub orientation
- Select Bronze difficulty
- Complete 1-2 specialties
- View initial results

### Session 2 (20-30 min)
- Complete remaining specialties
- View final recommendation
- Try Silver difficulty

### Session 3 (15-20 min)
- Gold difficulty challenge
- Optimize trait scores
- Compare recommendations

## 🎓 Educational Objectives

1. **Specialty Awareness:** Understand different career paths
2. **Self-Assessment:** Identify personal strengths
3. **Clinical Exposure:** Experience realistic scenarios
4. **Decision Support:** Data-driven career guidance
5. **Skill Development:** Practice clinical reasoning

## 🔮 Future Enhancements (Out of Scope)

- Multiplayer leaderboards
- Custom difficulty settings
- Mobile touch optimization
- Additional specialties (Oral Surgery, Periodontics)
- Advanced analytics dashboard
- Mentor video messages
- Certificate generation
- Multi-language support

## 📊 Success Metrics

- **Completion Rate:** % of players finishing all 4 specialties
- **Average Session Time:** 8-12 min per specialty
- **Recommendation Diversity:** Balanced distribution across specialties
- **Retry Rate:** % of encounters retried
- **Difficulty Distribution:** Player choice of Bronze/Silver/Gold

---

**Last Updated:** 2025-10-24  
**Version:** 1.0.0
