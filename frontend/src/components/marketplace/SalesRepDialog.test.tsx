import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import SalesRepDialog from "./SalesRepDialog";

function render(demoMode = false) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <SalesRepDialog demoMode={demoMode} rows={[]} onClose={() => {}} onAdded={() => {}} />
    </MemoryRouter>,
  );
}

describe("SalesRepDialog first paint", () => {
  it("opens on the shelves (wide), not on the typed form, while the catalogue loads", () => {
    const html = render();
    expect(html).toContain("Stocking the shelves");
    expect(html).toContain("max-w-4xl");
    expect(html).not.toContain("Ticker (Yahoo Finance symbol)");
  });

  it("keeps the flat Marketplace's own words (the 3D window has its own file)", () => {
    const html = render();
    expect(html).toContain("Sal&#x27;s booth");
    expect(html).toContain("fetches filings");
  });

  it("says why in demo mode", () => {
    expect(render(true)).toContain("Demo mode is on");
  });
});
