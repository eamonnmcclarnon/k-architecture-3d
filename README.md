# K-Architecture 3D Design

Interactive, elementary-friendly 3D design studios built for a 3-week course on traditional Korean architecture through CAD and 3D printing.

## Activities

### 1. Sumaksae Designer (`수막새`)
Design round Korean roof-end tiles with real-time 3D sculpting and live symmetry:
- **Starter Templates:** Silla Smile (`미소`), Lotus (`연꽃`), Dokkaebi (`도깨비`), Taegeukgi (`태극기`), Sun & Clouds (`해와 구름`), Blank Tile, plus a **🎲 Surprise Me!** generator with 12 shuffled combinations.
- **26+ 3D Relief Shapes:** Traditional Korean motifs (lotus petals, flames, swirls, clouds, waves, kite diamonds), Taegeukgi (`태극` + `건·곤·감·리` trigrams), expressive face & Dokkaebi parts (snarling fanged mouth, open mouth, fierce brows, swirl whiskers, horns), and basic 3D shapes.
- **Live Symmetry:** `1× Single`, `2× Mirror`, and `4× / 6× / 8× / 12× Radial Ring`.
- **Customizable Base & Rim:** Adjustable diameter (50–90 mm), 5 rim styles (`Smooth`, `Pearl Dots`, `Scalloped`, `Double`, `None`), and optional **Keychain Loop**.

### 2. Changhoji Designer (`창호지`)
Build traditional Korean hanok lattice window screens (*munsal* & glowing *hanji* paper):
- **6 Traditional Lattice Styles (`문살`):** `Grid (정자살)`, `Tti-sal (띠살)`, `Diagonal (빗살)`, `Star Grid`, `Turtle Hex (귀갑살)`, and `Open Frame`, plus optional center medallions (`Circle`, `Diamond`, `Octagon`).
- **12 Draggable 3D Ornaments:** Kkot-sal Lotus (`꽃살 연꽃`), Plum Blossom (`매화`), Taegeuk, Cloud, Swirl, Diamond, Ring, Square Frame, Star, Heart, and custom lattice bars — with `1×`, `L/R`, `T/B`, and `4× All Corners` symmetry.
- **Hanji Paper & Lantern Glow (`🏮`):** Preview translucent hanji paper and toggle warm evening lantern lighting shining through the screen.
- **3D Print Options:** Print as a hollow lattice frame (for gluing real hanji/tissue paper in class) or toggle a **0.6 mm printable backing**, plus an optional **Suncatcher Hanging Loop**.

## Shared Classroom Features
- **🖼️ Inspiration Galleries:** Real historical museum artifacts and current Korean architecture photos via Wikimedia Commons, with zoomable lightbox and local teacher photo upload.
- **⬇️ 2-Option `.STL` Export:** Students enter their **Name**, optional **Class / Group**, and **Design Title (`작품 제목`)** to either:
  1. **💻 Download to Computer** (millimeter-scaled, Z-up, flat-back `.STL` ready for slicing), or
  2. **☁️ Send to Teacher** (uploads directly to a teacher-managed Google Drive folder via Google Apps Script).
- **📸 Snapshot:** Save a PNG photo of any 3D design.
- **↩ Undo / Redo** and kid-friendly camera presets (`3D View`, `Top 2D`, `Side`, `Spin`).

## Local Preview
```bash
python3 -m http.server 8123
```
Then open `http://localhost:8123` in Chrome, Safari, or Edge.

## Hosting & Teacher Upload Setup
- **GitHub Pages:** Push the `main` branch to GitHub and enable **Settings → Pages → Deploy from branch (`main` / root)**.
- **Google Drive Teacher Uploads:** Deploy [google-apps-script/Code.gs](google-apps-script/Code.gs) as a Google Apps Script Web App and paste its `/exec` URL into [js/uploadConfig.js](js/uploadConfig.js).

## License
Copyright © 2026 Eamonn McClarnon. **All Rights Reserved.** See [LICENSE](LICENSE) for full terms.
