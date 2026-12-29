import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import GateArt from "./GateArt";
import { GoodsArt } from "./GoodsArt";
import HypeWindow from "./HypeWindow";
import SalWindow from "./SalWindow";
import { gateLook } from "../../lib/hypeGates";
import type { WatchlistRow } from "../../lib/types";

const none = () => {};
const row = (name: string, ticker: string) => ({ id: ticker, holding_id: ticker, name, ticker, sector: null, price_currency: "NOK", buy_below_currency: null }) as unknown as WatchlistRow;
const page = (el: React.ReactElement) => renderToStaticMarkup(<MemoryRouter>{el}</MemoryRouter>);
const hype = (demoMode: boolean, rows: WatchlistRow[] = []) => page(<HypeWindow demoMode={demoMode} rows={rows} onClose={none} onAdded={none} onEnter={none} />);

describe("stall windows, first paint", () => {
  it("Sal's counter is a named dialog with one close button and no 'Not today'", () => {
    const html = page(<SalWindow demoMode={false} rows={[]} onClose={none} onAdded={none} onEnter={none} />);
    expect(html).toContain("Sal&#x27;s counter");
    expect(html).toContain('aria-modal="true"');
    expect(html.match(/aria-label="Close"/g)).toHaveLength(1);
    expect(html).not.toContain("Not today");
    expect(html).toContain("Stocking the shelves");
  });

  it("the Hype Booth starts with your own street, A to Z, and eight blank gates that claim nothing", () => {
    const html = hype(false, [row("Zeta ASA", "ZET.OL"), row("Alfa ASA", "ALF.OL")]);
    expect(html.indexOf("Alfa ASA")).toBeLessThan(html.indexOf("Zeta ASA"));
    expect(html.match(/data-gate="blank"/g)).toHaveLength(8);
    expect(html).not.toMatch(/data-status="(open|ajar|closed|unknown|na)"/);
  });

  it("nobody is chosen as the whisperer at the start", () => {
    expect(hype(false)).not.toMatch(/class="ww-token" aria-pressed="true"/);
  });

  it("a sample day shuts the booth: no names, and no live field", () => {
    const html = hype(true, [row("Alfa ASA", "ALF.OL")]);
    expect(html).toContain("The booth is shut");
    expect(html).not.toContain("Alfa ASA");
    expect(html).toMatch(/<input[^>]*disabled/);
  });
});

describe("the drawings", () => {
  it("each gate status and each goods shape draws differently", () => {
    const gates = (["open", "ajar", "closed", "unknown", "na"] as const).map((s) => renderToStaticMarkup(<GateArt shape={gateLook(s).shape} />));
    expect(new Set(gates).size).toBe(5);
    const goods = (["chest", "barrel", "sack", "pouch", "covered"] as const).map((s) => renderToStaticMarkup(<GoodsArt shape={s} height={50} mark="drop" />));
    expect(new Set(goods).size).toBe(5);
  });

  it("the cover hides the stamp's category too: it hints nothing", () => {
    const a = renderToStaticMarkup(<GoodsArt shape="covered" height={50} mark="drop" />);
    expect(a).toBe(renderToStaticMarkup(<GoodsArt shape="covered" height={50} mark="coin" />));
  });
});
