# 🌌 霓虹奧德賽 | Neon Odyssey

一款以 HTML5 Canvas 驅動的現代霓虹美學太空射擊與生存網頁遊戲。

🎮 **[點此線上遊玩](https://koumin8530.github.io/neon-odyssey/)** *(部署後生效)*

---

## 🚀 遊戲特色

- **現代霓虹美學 (Neon Aesthetics)**：深色科技背景搭配高對比的發光青色、洋紅色與紫色粒子線條，給予極佳的視覺震撼。
- **純程式碼音效合成 (Web Audio API Synth)**：完全免下載音效檔案，透過瀏覽器音訊引擎即時合成雷射、爆炸與拾取道具的電子音效。
- **動態粒子系統 (Dynamic Particles)**：不論是引擎推進器噴射、彈道軌跡，還是隕石爆炸，皆有物理模擬的衰減粒子火花。
- **自適應操控 (Responsive & Lerp Controls)**：支援滑鼠與觸控（行動裝置），玩家飛船在指針或指尖處採用平滑插值運動（Lerp），操作絲滑流暢。
- **隨機道具與難度攀升**：
  - `S (Shield)`：補給防護罩
  - `H (Health)`：修復能量
  - `D (Double Shot)`：雙重彈道射擊 (限時)
  - `L (Heavy Laser)`：雷射與散射子彈 (限時)
  - 難度會隨分數遞增，考驗玩家極限。

---

## 🛠️ 技術棧

- **核心**：HTML5 + Javascript (ES6)
- **渲染**：HTML5 Canvas API
- **音訊**：Web Audio API
- **樣式**：Vanilla CSS (玻璃擬態、霓虹發光、Keyframe 動態轉場)
- **部署**：GitHub Pages
