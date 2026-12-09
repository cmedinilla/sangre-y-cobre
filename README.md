# Sangre y Bronce: 1847 (POC) 🦅🇲🇽

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![boardgame.io](https://img.shields.io/badge/boardgame.io-white?style=for-the-badge)](https://boardgame.io/)
[![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)](https://vitejs.dev/)

**▶ Play the demo:** https://cmedinilla.github.io/sangre-y-cobre/

## About The Project

**Sangre y Bronce** is a Proof of Concept (POC) for a turn-based tactical strategy game set during the historical **Battle of Chapultepec (1847)**. 

The strategy gaming genre is heavily saturated with WWII and European theaters. This project aims to bring the rich, dramatic, and highly tactical military history of Mexico to the forefront. Players command either the defending Mexican forces holding the high ground of the *Castillo de Chapultepec*, or the invading US Army pushing up the hill.

This demo strictly focuses on validating core tactical mechanics: grid-based movement, terrain elevation advantages, and turn-based combat, inspired by classics like *Final Fantasy Tactics* and *XCOM*.

## Architecture & Tech Stack

This project strictly separates the game state/logic from the rendering layer to ensure maximum scalability.

* **UI & Metagame:** React (optimized via React Compiler) powered by Vite, styled with [Materia UI](https://materia-ui.com) (`@bruceblay/materia-ui`) for windows, menus, dialogs and gauges.
* **Game Engine (Brain):** [boardgame.io](https://boardgame.io/) for deterministic state management, move validation, and turn phases.
* **Rendering:** PixiJS isometric renderer (`src/render/PixiCanvas.js`), driven by the React board.
* **Future Cloud Infrastructure:** The architecture is designed to eventually support asynchronous multiplayer and persistent state via a **Node.js** backend, deployed on **AWS**.

## Getting Started

To run this POC locally, follow these steps:

### Prerequisites
* Node.js (v18 or higher recommended)
* npm or yarn

### Installation

   ```sh
   git clone https://github.com/cmedinilla/sangre-y-bronce.git
   cd sangre-y-bronce
   npm install
   npm run dev   # servidor de desarrollo
   npm test      # pruebas de las reglas (Vitest)
   npm run sim   # balance simulation (AI vs AI, threat map)
   ```
### Roadmap & Features
See [ROADMAP.md](ROADMAP.md) for the full task list toward the Kickstarter demo.

### Directory Structure
```
/src
  ├── /game               # Core logic, state, and rules (boardgame.io)
  │   ├── ChapultepecGame.js  # Game definition: setup, turns, moves, victory
  │   ├── rules.js            # Movement, range, line of sight, damage
  │   ├── grid.js             # Grid helpers (coords, neighbors, distance)
  │   ├── units.js            # Unit templates and stats
  │   └── /maps               # Map data (terrain + elevation)
  ├── /board              # Grid rendering, tile interaction and HUD
  ├── /render             # PixiJS isometric renderer
  ├── /art                # Palette, pixel-art sprites and portraits (see docs/ART_DIRECTION.md)
  └── App.jsx             # Client wrapper and initialization
```

### Contributing

AI agents working on this repo must follow [AGENTS.md](AGENTS.md). Commits and pushes are always made by a human.


Contributions are what make the open-source community such an amazing place to learn, inspire, and create. If you have a suggestion that would make this better, please fork the repo and create a pull request.

- Fork the Project

- Create your Feature Branch (git checkout -b feature/AmazingMechanic)

- Commit your Changes (git commit -m 'Add some AmazingMechanic')

- Push to the Branch (git push origin feature/AmazingMechanic)

- Open a Pull Request

### License

Distributed under the MIT License. See LICENSE for more information.
