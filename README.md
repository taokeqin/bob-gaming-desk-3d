# Bob RGB 电竞桌搭 3D 选配器 · Bob RGB Gaming Desk Configurator

在线演示 / Live demo: https://taokeqin.github.io/bob-gaming-desk-3d/
X Player Card 嵌入页 / Embed: https://taokeqin.github.io/bob-gaming-desk-3d/player.html

## 这是什么

一个 Shopify 风格的 **RGB 模块化电竞桌搭 3D 选配器**。所有 3D 零件都由 [Bob](https://github.com/Bndrwe/bob)（用 Anthropic Rattle 编写的轻量参数化 3D 建模 / 路径追踪引擎）从 `bob/*.bob` 脚本编译成真实的 `.glb`，前端用 Three.js 加载这些 `.glb` 做实时交互渲染。

- **RGB 灯效主题**：毒液绿 / 赛博紫 / 极地冰蓝 / 熔岩红 / 幻彩流光（彩虹流动）
- **桌板尺寸**：120 / 150 / 180cm，切换真实的 `desk_*.glb`，两侧外设与主机随之移动
- **桌板材质**：碳纤维纹理（程序化编织贴图）/ 哑光黑铝 / 深胡桃木（程序化木纹）
- **模块化外设**：超宽曲面带鱼屏、侧透 RGB 主机、RGB 机械键鼠 + 发光桌垫、RGB 耳机与支架、电竞音箱一对
- **视角**：自动旋转、爆炸拆解、全局视角 / 玩家第一视角 / 主机特写、重置视角
- **Shopify SKU 卡片**：实时 SKU、尺寸、合计价格（示例定价）、可展开的 Shopify Variant JSON、下载当前组合 GLB

## 架构 / Architecture

```
bob/*.bob  ──bob eval --scene --out──▶  assets/models/*.glb  ──GLTFLoader──▶  Three.js (PBR + RoomEnvironment + UnrealBloomPass)
   参数化源码            Bob 编译              真实网格 + 按零件命名的节点          index.html / player.html
```

Bob 导出的 GLB 中每个零件是一个独立节点，节点名就是 `.bob` 里的变量名。名字里带 `rgb` 的网格（如 `desk_rgb_front`、`pc_rgb_fans`、`kb_underglow`）在 Three.js 中被替换为发光材质，跟随当前灯效主题变色；`monitor_screen` 贴上实时绘制的科幻屏幕画布；`desk_top` 根据材质选项切换程序化贴图；`pc_glass_side` 改为透射玻璃。

Bob → GLB → Three.js / Shopify / X Player Card:
Bob is the backend "3D compiler" that turns parametric scripts into watertight GLB modules; the browser only consumes those GLBs. The same GLBs can be uploaded to Shopify product media for native 3D/AR viewing, and `player.html` is a frameless embed used by the X (Twitter) Player Card tags in `index.html`.

## 目录 / Layout

```
bob/                   Bob 参数化源码（desk_120/150/180、monitor_ultrawide、keyboard_mouse、pc_tower、headset_stand、speakers）
assets/models/*.glb    Bob 编译出的模块
assets/poster.png      Bob 路径追踪渲染的封面图（1200×675，128 spp），用作 og:image / twitter:image
scripts/build-models.sh  一键重新编译全部 GLB 并输出零件数、水密检查、大小与耗时
poster/scene.bob       封面图渲染场景（合并全部模块 + 暗色灯光）
index.html             选配器主页面（含 X Player Card meta）
player.html            X Player Card iframe 用的纯 3D 嵌入页
js/viewer.js           Three.js 场景、交互与 UI 逻辑
```

## 重新编译模型 / Rebuild models

```bash
BOB=/path/to/bob ./scripts/build-models.sh
```

注意：`bob eval --out x.glb` 默认只导出最后一个零件，导出全部零件需要加 `--scene`。

## Bob 编译实测 / Measured build (Bob 0.1.9, this machine)

| GLB | 零件数 | 全部水密 | 大小 |
|---|---|---|---|
| GLB | 零件数 | 全部水密 | 大小 | Bob 内部耗时 |
|---|---|---|---|---|
| `desk_120.glb` | 10 | 是 | 65.3KB | 2.6ms |
| `desk_150.glb` | 10 | 是 | 65.2KB | 2.5ms |
| `desk_180.glb` | 10 | 是 | 65.2KB | 3.2ms |
| `monitor_ultrawide.glb` | 7 | 是 | 401.2KB | 2.0ms |
| `keyboard_mouse.glb` | 9 | 是 | 475.9KB | 10.3ms |
| `pc_tower.glb` | 14 | 是 | 2294.1KB | 23.8ms |
| `headset_stand.glb` | 10 | 是 | 1874.5KB | 13.0ms |
| `speakers.glb` | 10 | 是 | 782.8KB | 2.7ms |

8 个 GLB 合计约 6.2 MB；全部文件的脚本求值 + 导出总耗时约 0.23 秒。

封面 `assets/poster.png`：Bob 路径追踪 1200×675 @ 128 spp，约 21 秒。

## English summary

A Razer-style RGB modular gaming-desk configurator. Every mesh is a real GLB compiled by Bob from the parametric `bob/*.bob` sources; Three.js (loaded from jsDelivr via an import map) renders them with PBR materials, a RoomEnvironment studio, soft shadows and UnrealBloomPass. UI controls switch RGB Chroma themes, desk width (120/150/180 cm), desktop finish, and toggle five add-on modules, with a live demo SKU/price card and Shopify Variant JSON. Hosted on GitHub Pages.
