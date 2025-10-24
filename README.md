# Roots Beneath the Smile

A browser-based educational game that helps dental students discover their ideal specialty through interactive simulation. Built with Phaser 3, TypeScript, and Vite.

## 🎮 Game Overview

**Roots Beneath the Smile** is a comprehensive dental career exploration game featuring:

- **4 Dental Specialties**: General Dentistry, Orthodontics, Pediatric Dentistry, and Endodontics
- **5 Reusable Minigames**: TimingBar, OrderPuzzle, PrecisionPath, BinSort, and StepperStages
- **7 Trait Systems**: Communication, Empathy, Dexterity, DetailOrientation, HandsOn, StressTolerance, Teamwork
- **3 Difficulty Levels**: Bronze, Silver, Gold (affects speed, rounds, and allowed mistakes)
- **Smart Recommendation Engine**: Analyzes your performance to suggest the best specialty fit

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The game will open at `http://localhost:5173`

### Production Build

```bash
npm run build
```

This creates an optimized build in the `dist/` folder.

### Preview Build

```bash
npm run preview
```

Preview the production build locally.

## 🎯 How to Play

### Controls

- **Mouse**: Click buttons, drag cards and markers
- **Keyboard Navigation**:
  - `Arrow Keys`: Navigate between buttons in Hub
  - `Enter/Space`: Activate selected button or timing actions
  - `P`: Pause/Resume during gameplay
  - `Tab`: Focus navigation (standard web accessibility)

### Gameplay Flow

1. **Hub**: Select difficulty level and choose a specialty to explore
2. **Specialty Encounters**: Complete 3 encounters per specialty:
   - Make ethical/clinical choices
   - Complete minigame challenges
   - Earn trait points based on performance
3. **Debrief**: Receive mentor feedback and review your stats
4. **Results**: View your trait profile and recommended specialty

### Minigames

1. **TimingBar**: Press Space when the indicator is in the green zone
2. **OrderPuzzle**: Drag cards to arrange them in the correct sequence
3. **PrecisionPath**: Guide a marker through a corridor without hitting boundaries
4. **BinSort**: Sort cards into two categories (drag to bins)
5. **StepperStages**: Complete multi-stage procedures with optional timing checks

## 🏗️ Project Structure

```
/workspace
├── public/
│   └── favicon.svg
├── src/
│   ├── main.ts              # Entry point
│   ├── types.d.ts           # TypeScript type definitions
│   ├── core/
│   │   ├── GameConfig.ts    # Phaser configuration
│   │   ├── GlobalState.ts   # State management & save/load
│   │   ├── Traits.ts        # Trait system definitions
│   │   ├── Difficulty.ts    # Difficulty configurations
│   │   ├── UIStyles.ts      # UI components & styling
│   │   └── Audio.ts         # WebAudio sound effects
│   ├── scenes/
│   │   ├── Boot.ts
│   │   ├── Preload.ts
│   │   ├── Hub.ts
│   │   ├── UIOverlay.ts     # HUD (timer, errors, progress)
│   │   ├── GeneralDentistry.ts
│   │   ├── Orthodontics.ts
│   │   ├── PediatricDentistry.ts
│   │   ├── Endodontics.ts
│   │   └── Outcome.ts
│   ├── minigames/
│   │   ├── TimingBar.ts
│   │   ├── OrderPuzzle.ts
│   │   ├── PrecisionPath.ts
│   │   ├── BinSort.ts
│   │   └── StepperStages.ts
│   └── data/
│       ├── encounters.ts    # Encounter configurations
│       └── dialogue.ts      # Mentor feedback
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

## 🎨 Features

### Accessibility

- **High Contrast**: All text is 22px+ on dark backgrounds
- **Keyboard Support**: Full keyboard navigation and control
- **Focus Indicators**: Gold rings highlight focused elements
- **Hover Effects**: 1.05x scale on interactive elements
- **Pause Function**: Press P to pause gameplay anytime

### State Management

- **LocalStorage Persistence**: Progress and traits auto-save
- **Difficulty Scaling**: Speed, rounds, and error tolerance adjust by level
- **Global Traits**: Accumulate across all specialties

### Audio

- **WebAudio Beeps**: Simple click, success, and error tones
- **Non-intrusive**: Light feedback without requiring audio

## 📊 Specialty Recommendation Logic

The game calculates composite scores:

- **PedsScore** = Empathy + Communication
- **TechScore** = Dexterity + DetailOrientation
- **HandsScore** = HandsOn + Dexterity
- **StressScore** = StressTolerance

**Decision Rules:**

1. If PedsScore is highest → **Pediatric Dentistry**
2. If TechScore is highest:
   - If StressScore ≥ max(HandsScore, PedsScore) + 2 → **Endodontics**
   - Otherwise → **Orthodontics**
3. If HandsScore is highest → **General Dentistry**
4. Default → **General Dentistry**

## 🌐 Deployment (GitHub Pages)

1. Update `vite.config.ts` with your repository name:

```typescript
export default defineConfig({
  base: '/your-repo-name/',
  // ... rest of config
});
```

2. Build the project:

```bash
npm run build
```

3. Deploy the `dist/` folder to GitHub Pages:

```bash
# Using gh-pages package
npm install -g gh-pages
gh-pages -d dist
```

4. Enable GitHub Pages in repository settings (source: gh-pages branch)

## 🛠️ Technical Details

- **Resolution**: 1280×720 (landscape)
- **Scaling**: FIT mode with auto-centering (responsive letterboxing)
- **Framework**: Phaser 3.80+ with TypeScript 5.3+
- **Build Tool**: Vite 5.0+
- **No External Assets**: All graphics are generated shapes
- **Save System**: localStorage JSON serialization

## 📝 Development Notes

### Adding New Encounters

1. Define encounter in `src/data/encounters.ts`
2. Add trait logic in the specialty scene
3. Test with all difficulty levels

### Creating New Minigames

1. Implement class in `src/minigames/`
2. Include: constructor, start(), update(), destroy()
3. Use callbacks for success/fail events

### Modifying Traits

1. Update trait list in `src/core/Traits.ts`
2. Adjust recommendation logic in `src/scenes/Outcome.ts`
3. Update encounter trait awards

## 🐛 Troubleshooting

**Game won't load:**
- Check browser console for errors
- Ensure Node.js 18+ is installed
- Run `npm install` again

**Minigame not responding:**
- Verify keyboard focus is on game canvas
- Check that scene is not paused (press P)

**Save data lost:**
- Check localStorage is enabled in browser
- Inspect localStorage in DevTools: `rootsBeneathTheSmile` key

## 📜 License

This project is for educational purposes. Feel free to modify and extend!

## 🙏 Credits

Developed as an autonomous build for dental education.

- **Phaser 3**: Game framework
- **TypeScript**: Type-safe development
- **Vite**: Fast build tooling
