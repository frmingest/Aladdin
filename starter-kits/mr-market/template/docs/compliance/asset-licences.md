# Asset licences (Mr Market)

Starting version, 2026-12-02, built from Aladdin files opened that day. Add a row in the same PR that adds a file. No file enters `public/` or `src/assets/` without a row.

Columns for every row: source, author, licence, licence text file, date fetched, what we changed.

## 1. Recorded in Aladdin: carry across with the CREDITS pattern

| Asset | Author | Licence | Licence text (Aladdin path) | Credits file |
|---|---|---|---|---|
| KayKit Character Pack: Adventurers (Knight, Mage, Rogue, Rogue_Hooded, Barbarian) | Kay Lousberg | CC0 1.0 | `frontend/public/models/LICENSE-KayKit-Adventurers.txt` | `frontend/public/models/CREDITS.md` |
| KayKit Character Pack: Skeletons (four skeletons, clips) | Kay Lousberg | CC0 1.0 | `LICENSE-KayKit-Skeletons.txt` | same |
| KayKit Medieval Hexagon Pack | Kay Lousberg | CC0 1.0 | `LICENSE-KayKit-Medieval-Hexagon.txt` | same |
| KayKit Dungeon Remastered | Kay Lousberg | CC0 1.0 | `LICENSE-KayKit-Dungeon-Remastered.txt` | same |
| KayKit Medieval Builder Pack | Kay Lousberg | CC0 1.0 | `LICENSE-KayKit-Medieval-Builder.txt` | same |
| KayKit RPG Tools Bits, Resource Bits, Fantasy Weapons Bits, Restaurant Bits, Forest Nature | Kay Lousberg | CC0 1.0 | `LICENSE-KayKit-RPG-Tools-Bits.txt`, `-Resource-Bits.txt`, `-Fantasy-Weapons-Bits.txt`, `-Restaurant-Bits.txt`, `-Forest-Nature.txt` | same |
| Kenney Fantasy Town Kit 2.0 and Castle Kit 2.0 (palette retinted by us) | Kenney | CC0 1.0 | `LICENSE-Kenney-Fantasy-Town-Kit.txt`, `LICENSE-Kenney-Castle-Kit.txt` | same |
| Kenney Impact Sounds 1.0, RPG Audio (9 `.ogg` files, unmodified, renamed) | Kenney | CC0 1.0 | `frontend/public/audio/LICENSE-Kenney-Impact-Sounds.txt`, `LICENSE-Kenney-RPG-Audio.txt` | `frontend/public/audio/CREDITS.md` |
| Kenney Particle Pack (fx sprites) | Kenney | CC0 1.0 (per file name; CREDITS not opened) | `frontend/public/fx/LICENSE-Kenney-Particle-Pack.txt` | `frontend/public/fx/CREDITS.md` (not opened) |

Record quality: good. Each model table names source URL, fetch date and modifications (`frontend/public/models/CREDITS.md`). The import script `scripts/import-pack.mjs` is said to stop when a pack has no CC0 text (CREDITS.md); I did not open the script.

Note: the "free packs assessment" (`docs/game/game3d-free-3d-packs-assessment-2026-10-31.md`) set the rule "CC0 or equivalent, free, no AI-generation". It also lists Quaternius as unresolved (its licence needed a check before use) and the De Alpe Siege Engine Pack as blocked (no licence line). I saw no Quaternius or De Alpe file in `frontend/public/models/`. Re-check before anyone adds them.

## 2. Not recorded: the gaps

| Asset group | Where | Count | What is missing |
|---|---|---|---|
| 2D pictures: backdrops, crests, badges, bastions, book covers, council, market, map, props, room, siege, vault, spire and more | `frontend/src/assets/art/*.webp` (180 entries in the folder) | about 180 | source tool, terms, ownership, date. Docs call some of them "Stitch pictures" (`docs/game/game-art-dde-2026-10-16.md`) and "Faiz's Stitch designs" (`frontend/public/models/CREDITS.md`). No licence row |
| Map scene pictures | `frontend/src/assets/map/scenes/` (bank, clinic, exchange, farm, forge, mill, mines, tech, workshop) and `map-base.webp` | 10 | same |
| 3D backdrop | `frontend/src/assets/game3d/backdrop.webp` | 1 | same |
| Stitch screens | `frontend/public/art/New folder/*/screen.png` | 17 | same; folder is untracked in git (`git ls-files frontend/public/art` shows 0). Do not copy it |
| Fonts: Inter, JetBrains Mono, Space Grotesk, Marcellus, IM Fell English SC | loaded from Google Fonts in `frontend/index.html:13` | 5 | licence text and a self-hosted copy. I believe they are open-licence fonts, not checked |
| `frontend/public/models/town-palette.png` | our retint of Kenney's palette | 1 | covered by Kenney CC0 above; fine |
| `frontend/public/favicon.svg` | UNKNOWN - owner: Faiz | 1 | author and licence not recorded (file not opened) |
| Raw KayKit packs | `frontend/src/assets/art/3D/KayKit_*_FREE` (untracked) | 9 folders | not part of the app; each has `License.txt` in the folder I saw. Leave out of the new repo |

## 3. Rules for new assets

1. CC0 or equivalent, with a licence text file next to the asset. Anything else needs Faiz to decide, in writing.
2. AI-generated or tool-generated images: write the tool, plan, date and the terms link. In many places a purely AI-made image may have no copyright owner and the tool's terms may restrict use. UNKNOWN - owner: Faiz. A lawyer is needed before selling or publishing.
3. No asset from a source that shows no licence line (the De Alpe pack was blocked for this).
4. Attribution is given even when CC0 does not require it.
5. A modified asset says what was changed and by which script.
6. The CI asset gate (Spec 903) fails when a file in `public/` or `src/assets/` has no row here.

## 4. Open decisions for Faiz

- Which tool made the 2D pictures, on which plan, and do its terms allow the use? UNKNOWN - owner: Faiz.
- Keep, redraw or replace the 2D art in Mr Market? Recommendation: bring over only pictures whose source is written down; make new ones from CC0 or hand-drawn.
- Self-host the five fonts after reading each licence.
