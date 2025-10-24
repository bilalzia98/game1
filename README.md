# Roots Beneath the Smile

An educational dental specialty exploration game built with Phaser 3, TypeScript, and Vite.

## Overview

"Roots Beneath the Smile" is an interactive simulation that helps aspiring dental professionals explore four major dental specialties through hands-on encounters. The game tracks seven key traits across different scenarios to provide personalized specialty recommendations.

## Features

### 🎮 Four Specialty Paths
- **General Dentistry** - Foundation of comprehensive patient care
- **Orthodontics** - Precision and long-term transformative treatment
- **Pediatric Dentistry** - Communication and empathy with young patients
- **Endodontics** - Technical expertise under pressure

### 🎯 Seven Tracked Traits
- Communication
- Empathy  
- Dexterity
- Detail Orientation
- Hands-On Skills
- Stress Tolerance
- Teamwork

### 🕹️ Five Minigame Mechanics
- **Timing Bar** - Click/press when indicator enters target zone
- **Order Puzzle** - Drag and arrange steps in correct sequence
- **Precision Path** - Navigate marker through corridor without hitting edges
- **Bin Sort** - Categorize items into appropriate bins
- **Stepper Stages** - Complete multi-stage procedures with timing gates

### ⚙️ Three Difficulty Levels
- **Bronze** - Slower speed, more attempts allowed
- **Silver** - Balanced challenge
- **Gold** - Faster pace, precision required

### ♿ Accessibility Features
- High-contrast color schemes
- Minimum 22px font sizes
- Full keyboard navigation (Arrow keys, Enter, Space)
- Visual focus indicators
- Pause functionality

## Installation

```bash
npm install
```

## Development

Run the development server:

```bash
npm run dev
```

The game will open automatically at `http://localhost:5173`

## Build for Production

Create an optimized production build:

```bash
npm run build
```

The built files will be in the `dist/` directory.

Preview the production build locally:

```bash
npm run preview
```

## Controls

### Mouse/Touch
- Click buttons to navigate and make selections
- Drag cards and markers in minigames
- Click or tap at the right moment in timing challenges

### Keyboard
- **Arrow Keys** - Navigate between buttons
- **Enter** - Activate selected button
- **Space** - Trigger timing bar actions
- **Tab** - (Native browser focus navigation)

## Game Flow

1. **Hub** - Select difficulty and choose a specialty to explore
2. **Specialty Scenes** - Complete 3 encounters per specialty
   - Each encounter includes:
     - Context and choices
     - Minigame challenge
     - Retry/Continue options
   - Debrief with mentor feedback
3. **Outcome** - View trait profile and specialty recommendation
4. **Repeat** - Try other specialties or start a new run

## Deployment to GitHub Pages

### One-Time Setup

1. Update `vite.config.ts` to set the correct base path:

```typescript
export default defineConfig({
  base: '/your-repo-name/',  // Replace with your repository name
  // ... rest of config
});
```

2. Create a GitHub Actions workflow at `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Build
        run: npm run build
        
      - name: Setup Pages
        uses: actions/configure-pages@v3
        
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v2
        with:
          path: './dist'
          
      - name: Deploy to GitHub Pages
        uses: actions/deploy-pages@v2
```

3. In your GitHub repository settings:
   - Go to **Settings** > **Pages**
   - Under "Source", select **GitHub Actions**

4. Push to main branch - your game will deploy automatically!

### Alternative: Manual Deployment

```bash
# Build the project
npm run build

# Deploy dist/ folder using gh-pages
npx gh-pages -d dist
```

Your game will be available at: `https://your-username.github.io/your-repo-name/`

## Project Structure

```
/
├── public/
│   └── favicon.svg
├── src/
│   ├── core/               # Core systems
│   │   ├── Audio.ts        # Web Audio sound effects
│   │   ├── Difficulty.ts   # Difficulty configurations
│   │   ├── GameConfig.ts   # Phaser game config
│   │   ├── GlobalState.ts  # State management & persistence
│   │   ├── Traits.ts       # Trait definitions
│   │   └── UIStyles.ts     # Centralized UI styling
│   ├── data/               # Game data
│   │   ├── dialogue.ts     # Mentor feedback
│   │   └── encounters.ts   # Encounter configurations
│   ├── minigames/          # Reusable game mechanics
│   │   ├── BinSort.ts
│   │   ├── OrderPuzzle.ts
│   │   ├── PrecisionPath.ts
│   │   ├── StepperStages.ts
│   │   └── TimingBar.ts
│   ├── scenes/             # Game scenes
│   │   ├── Boot.ts
│   │   ├── Preload.ts
│   │   ├── Hub.ts
│   │   ├── UIOverlay.ts    # HUD overlay
│   │   ├── GeneralDentistry.ts
│   │   ├── Orthodontics.ts
│   │   ├── PediatricDentistry.ts
│   │   ├── Endodontics.ts
│   │   └── Outcome.ts
│   ├── types.d.ts          # TypeScript type definitions
│   └── main.ts             # Entry point
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Recommendation Algorithm

The game calculates specialty recommendations based on trait scores:

```
PedsScore = Empathy + Communication
TechScore = Dexterity + DetailOrientation  
HandsScore = HandsOn + Dexterity
StressScore = StressTolerance

IF PedsScore is highest → Pediatric Dentistry
ELSE IF TechScore is highest:
    IF StressScore ≥ max(HandsScore, PedsScore) + 2 → Endodontics
    ELSE → Orthodontics
ELSE IF HandsScore is highest → General Dentistry
ELSE → General Dentistry (default)
```

## Tech Stack

- **Phaser 3.70** - Game framework
- **TypeScript 5.3** - Type-safe development
- **Vite 5.0** - Fast build tool and dev server
- **Web Audio API** - Simple sound effects
- **LocalStorage** - Progress persistence

## Browser Compatibility

Modern browsers with ES2020 support:
- Chrome/Edge 80+
- Firefox 75+
- Safari 13.1+

## License

Educational project - free to use and modify.

## Credits

Created as an educational tool for exploring dental specialties through interactive simulation.
