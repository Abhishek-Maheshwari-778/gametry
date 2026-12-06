# Chronicles of Aetheria — Infinite Isekai 3D

A **100% offline**, **60 FPS** 3D anime-style open-world isekai RPG inspired by **Genshin Impact** (cel-shaded anime characters, elemental bursts, party switching) and **GTA V/VI** (smart reactive NPCs, guards, karma-driven world reactions), built to run smoothly on integrated GPUs like **AMD Ryzen 3 3250U (Vega 3, 16 GB RAM)**.

---

## Core Features Implemented
1. **World God Reincarnation Roulette (`storyEngine.js`)**:
   - Meet World God Aethelgard in the Astral Realm and roll your **Birth Origin**, **Lucky Cheat Skill**, and **Starting Relic**.
2. **Instant Character Switching (`Tab` or `1 / 2 / 3`) (`characters.js`)**:
   - Switch seamlessly between your **Hero**, **Lyra ♥ (your Silver-Haired Valkyrie Wife)**, and **Seraphina (Archmage)**.
   - Non-active party members follow you in 3D with companion AI.
3. **100% Offline AI System Companion (`ARIA-09`)**:
   - Tracks your World-Line, Karma, Gold, and Romance Affinity, and reacts dynamically to every choice.
4. **Smart GTA-Style Living World AI (`aiAgents.js`)**:
   - **Citizens & Royal Guards**: Patrol, react to your Karma, flee if you become a Demon Lord/Tyrant, or chase you if you attack them.
   - **Elemental Slimes & Shadow Knights**: Patrol, chase, attack, and flee at low HP.
5. **Infinite Endings Generator**:
   - Every choice at the **World God Shrine**, **Lyra**, **Royal Envoy**, and **Crimson Demon Gate** shifts your World-Line to generate unique epilogues.
6. **60 FPS Ryzen 3 3250U Optimization (`world.js`, `main.js`)**:
   - `THREE.MeshToonMaterial` 3-step cel-shading + inverted-hull anime outlines, `BasicShadowMap`, and a live **`Low / Med / High`** graphics toggle.

---

## A-to-Z Technology Stack & Architecture

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **3D Engine** | Three.js (WebGL2) | Cel-shaded 3D rendering, 60 FPS on Vega 3 |
| **Build Tool** | Vite 6 | Instant hot-reload & offline production bundle |
| **Anime Shading** | `MeshToonMaterial` + BackSide Hull | Genshin-style cel-shading & black outlines |
| **World & NPC AI** | Offline Utility AI + FSM | Patrol, chase, flee, karma-reactive guards |
| **Story Engine** | Branching World-Line Graph | Infinite endings from Origin + Karma + Affinity |
| **Persistence** | `localStorage` | 100% offline auto-save |

---

## How to Run Offline
```bash
cd isekai-3d
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

## Controls
- **WASD**: Move | **Space**: Jump | **Shift**: Dash
- **Click / F**: Melee Attack | **Q**: Elemental Burst (AoE)
- **Tab / 1-3**: Switch Character | **E**: Talk / Story Choice
- **Mouse Drag**: Rotate Camera
