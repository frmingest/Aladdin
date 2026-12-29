import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import type { RealmTone } from "../../../lib/realmVerdict";
import DialoguePanel from "../../DialoguePanel";
import { PANEL_WORDS } from "../../panelWordsV1";
import { PLACES } from "../../parity3d";
import type { QuestState, ReviewQuestState } from "../../quest";
import WhereToPanel from "../../WhereToPanel";
import { BookArt, PennantArt, PlaceArt, ScrollArt, ScrollRack } from "./PanelArt";

const none = () => {};
/** The drawing without its colours: two states must still differ. */
const shape = (el: React.ReactElement) => renderToStaticMarkup(el).replace(/(fill|stroke)="[^"]*"/g, "");

describe("the small windows' drawings", () => {
  it("every flag, scroll, book and place has its own shape, not just its own colour", () => {
    const tones: RealmTone[] = ["good", "watch", "bad", "unknown"];
    expect(new Set(tones.map((t) => shape(<PennantArt tone={t} />))).size).toBe(4);
    expect(shape(<ScrollArt written />)).not.toBe(shape(<ScrollArt written={false} />));
    expect(new Set([[true, true], [true, false], [false, true], [false, false]].map(([due, gap]) => shape(<BookArt due={due} gap={gap} />))).size).toBe(4);
    expect(new Set(PLACES.map((p) => shape(<PlaceArt place={p.id} />))).size).toBe(PLACES.length);
  });
  it("the rack has one place per holding", () => {
    const h = renderToStaticMarkup(<ScrollRack written={2} total={7} />);
    expect(h.match(/<svg/g)).toHaveLength(7);
    expect(h.match(/<circle/g)).toHaveLength(2);
  });
});

describe("where the drawings are used", () => {
  it("the Oracle shows the scrolls only while whys are missing, and never a made-up count", () => {
    const talk = (quest: QuestState) => renderToStaticMarkup(<MemoryRouter><DialoguePanel npc="oracle" quest={quest} reviews={{ status: "clear", due: [] } as unknown as ReviewQuestState} onClose={none} onRetry={none} /></MemoryRouter>);
    expect(talk({ status: "open", total: 3, written: 1, missing: [{ name: "A" }, { name: "B" }] } as unknown as QuestState)).toContain('data-written="1" data-total="3"');
    expect(talk({ status: "unreadable", total: 0, written: 0, missing: [] } as unknown as QuestState)).not.toContain("pw-rack");
  });
  it("the signpost marks one place as the one you stand in", () => {
    const at = (here?: "market") => renderToStaticMarkup(<WhereToPanel onPick={none} onClose={none} here={here} />);
    expect(at("market").split(PANEL_WORDS.here)).toHaveLength(2);
    expect(at()).not.toContain(PANEL_WORDS.here);
  });
});
