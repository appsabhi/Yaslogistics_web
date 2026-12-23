# Container Reveal Asset Mapping Report

## Supplied assets

| Asset | Dimensions | Approximate non-transparent bounds | Visual role |
|---|---:|---|---|
| Emerald Green Shipping Container Render.png | 1536 x 1024 | ~144,160-1416,888 | Closed container reference with front doors/hardware |
| Open Green Shipping Container.png | 1536 x 1024 | ~56,120-1480,944 | Open-container reference, both doors swung outward |
| Emerald Green Shipping Container Door.png | 1024 x 1536 | ~232,48-816,1480 | One vertical composition containing both front door panels/hardware, not two separate handed PNGs |
| Green Shipping Container Door Hardware.png | 1024 x 1536 | ~232,56-768,1488 | Hardware-only/full-door reference, not an isolated independent panel |
| Industrial Crane Spreader Rig.png | 1201 x 1310 | ~48,0-1152,1256 | Spreader rig |
| Soft Elliptical Ground Shadow.png | 2172 x 724 | ~88,376-2040,560 | Ground shadow |
| about-hanging-container.png | 1575 x 998 | ~248,0-1304,960 | Existing hero container; intentionally untouched |

Approximate alpha bounds were sampled on an 8 px grid in System.Drawing. Final asset boundaries may differ and should be verified at full pixel resolution before production polish.

## Door identification

The Emerald Green Shipping Container Door asset visually contains two door panels in one portrait composition. It is not a separate left-door PNG plus separate right-door PNG, and its geometry/camera is not a clean isolated-panel export. The implementation therefore cannot promise production-grade independent physical hinge motion from these exports.

## Implementation approach

- Closed container: Emerald Green Shipping Container Render.png.
- Open-state reference: Open Green Shipping Container.png.
- Door panels: geometrically cropped halves of Emerald Green Shipping Container Door.png for a best-effort left/right hinge reveal.
- Crane continuity: Industrial Crane Spreader Rig.png.
- Landing: Soft Elliptical Ground Shadow.png.
- Existing hero: about-hanging-container.png remains unchanged.

The scroll sequence uses the open-container asset as the final reference/state and should be treated as a best-effort integration until separate, alpha-isolated left/right door exports are available. A convincing industrial hinge result will require two independently exported door panels with matching camera/perspective and isolated transparent bounds.
