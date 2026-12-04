# Humanity Archive — Break the Walls

A cyberpunk brick-breaker game built with **React** and **Vite**. In **2046**, humanity's archive has gone offline—shatter corrupted sector walls tile by tile to uncover hidden pixel art and recover lost historical records.

## Sectors & Features

- **Three Archive Sectors:** Progress through **Environment**, **Technology**, and **Space**, each hiding a `16 x 8` pixel picture revealed as tiles break.
- **Special Tiles:**
  - `?` **Record Tiles:** Recover archive entries from `archiveBricks.js` and update your discovery progress and breached years.
  - `2x` **Bolted Tiles:** Require two hits—watch them crack before breaking.
  - `◆` **Amber Blast Tiles:** Detonate on impact and clear neighbouring tiles.
- **Archive Dump & Target Inspector:** Track unlocked records, sector progress, and breached site/year modules alongside the arena.

## Controls

- **Move paddle:** `<-` / `->`, `A` / `D`, or pointer / touch
- **Launch ball:** `Space` or click
- **Pause / Resume:** `P`, `Esc`, or click while paused

## Getting Started

1. Install dependencies: `npm install`
2. Start dev server: `npm run dev`
3. Build for production: `npm run build`
