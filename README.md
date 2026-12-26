# ISLAND RUN · Sunny Isle Courier — Open World Delivery Adventure

![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg) ![rank](https://make.fun/badge/best-open-world-game-20261224-0000/senfreg/sunny-isle-courier/rank.svg) ![reward](https://make.fun/badge/best-open-world-game-20261224-0000/senfreg/sunny-isle-courier/reward.svg)

96 parcels before sunset — battery dies, you walk! Near / mid / far, you choose. One island, one scooter. A bright hand-written WebGL open world
(no libraries, offline): 5 districts + central plaza, 12 giant landmarks
(lighthouse, ferris wheel, clock tower, market dome, palm arch, coral bridge,
windmill, giant tree, waterfall, observatory, sun castle, volcano), 150 houses,
260 trees and a real road graph — 2 ring roads + 12 spokes (24 directed main
lines) sampled and junction-merged into exactly **590 navigation nodes**.
The golden route ribbon is a Dijkstra shortest path over that graph, drawn
identically in the 3D world and on the minimap / full island map.

Gameplay: walk (7.6 m/s, +1.4 battery/s) or ride (24 m/s, -1.15/s; Shift boost
34 m/s, -8/s), charge +26/s at any landmark courier kiosk, follow the cyan
90 m beacon, pick up and deliver across a 96-parcel chain (48 stars), then
choose the next contract from three cards — NEAR save-battery / MID balanced /
FAR ★challenge — with distance-based pay, battery bonuses and a 45 s combo
multiplier. Camera has speed FOV (60→70°) and occlusion pull-back.

Play: open `game/index.html`. WASD/arrows move, mouse drag camera, E scooter,
F pick up / deliver, Shift boost/sprint, Space hop, 1/2/3 contract, M map.
Screenshot staging: `?shot=1` ride, `?shot=2` contracts, `?shot=3` on foot,
`?shot=4` map, `?shot=5` volcano.
Source split: `config` (data) / `world` (scatter+colliders) / `nav` (590-node
graph+route) / `scene3d` (WebGL) / `quests` (contracts) / `hud` (maps) / `main`.
Bounty: https://make.fun/bounty/best-open-world-game-20261224-0000
