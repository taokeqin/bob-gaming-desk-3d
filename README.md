# Bob RGB Gaming Room 3D Configurator

Live demo / 在线演示: https://hacken.fun/bob-gaming-desk-3d/
X Player Card embed / 嵌入页: https://hacken.fun/bob-gaming-desk-3d/player.html

An interactive 3D RGB Gaming Room configurator built with **13 real, watertight `.glb` modules** compiled directly from parametric `bob/*.bob` scripts using the [Bob](https://github.com/Bndrwe/bob) 3D engine and rendered live in the browser with **Three.js** + `UnrealBloomPass`.

## Features
- **Bilingual UI (English default + Simplified Chinese)**: `EN / 中文` toggle, `?lang=zh` URL parameter, and `localStorage` persistence.
- **5 Chroma RGB Lighting Themes**: Venom Green, Cyber Purple, Ice Cyan, Crimson Red, and spatial phase-shifted **Chroma Wave** across the Nanoleaf hex panels, ceiling cove, desk strips, PC fans, and PS5 collar lights.
- **Modular Room & Battlestation**:
  - **Desk & Peripherals**: 120 / 150 / 180 cm desk widths, Carbon Fiber / Matte Obsidian / Dark Walnut finishes, ultrawide curved monitor with live HUD, tempered-glass RGB PC tower, RGB mechanical KB/mouse + glow mat, headset & stand, dual desktop speakers.
  - **Room & Consoles**: Corner gaming room with acoustic walnut slat wall + 9 Nanoleaf-style hexagonal RGB panels + left-wall diagonal neon bars, IKEA Skadis-style wall pegboard (2 hanging controllers, headset, bin) + floating display shelf (figurine case + PS5/Switch game cases), PS5 + DualSense + docked Nintendo Switch OLED (Neon Blue & Red Joy-Cons), and a Razer-style racing gaming chair.
- **Interactive Camera & Shopify Demo**: 5 camera presets (Room Overview, Desk View, Console Corner, Wall & Gear, Player POV), Auto Rotate, Exploded View, live SKU & demo pricing, Shopify Variant JSON preview, and current-configuration `.glb` export.

## Bob-Compiled 3D Modules (`./scripts/build-models.sh`)

| Module | Parts | Watertight | Size | Bob Eval |
| --- | ---: | --- | ---: | ---: |
| `desk_120.glb` | 10 | all | 65.3 KB | 2.5 ms |
| `desk_150.glb` | 10 | all | 65.2 KB | 2.5 ms |
| `desk_180.glb` | 10 | all | 65.2 KB | 2.4 ms |
| `monitor_ultrawide.glb` | 7 | all | 401.2 KB | 2.0 ms |
| `keyboard_mouse.glb` | 9 | all | 475.9 KB | 10.4 ms |
| `pc_tower.glb` | 14 | all | 2,294.1 KB | 23.4 ms |
| `headset_stand.glb` | 10 | all | 1,874.5 KB | 12.8 ms |
| `speakers.glb` | 10 | all | 782.8 KB | 2.5 ms |
| `room_shell.glb` | 10 | all | 47.8 KB | 1.5 ms |
| `wall_rgb.glb` | 13 | all | 46.2 KB | 2.4 ms |
| `wall_pegboard.glb` | 18 | all | 301.7 KB | 16.2 ms |
| `consoles.glb` | 16 | all | 132.4 KB | 5.1 ms |
| `gaming_chair.glb` | 7 | all | 161.7 KB | 8.0 ms |
| **Total (13 modules)** | **144** | **100%** | **6.6 MB** | **~90 ms** |

## Rebuild Models
```bash
./scripts/build-models.sh
```
