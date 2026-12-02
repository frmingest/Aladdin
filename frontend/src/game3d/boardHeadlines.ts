/**
 * The headline numbers on the Town Hall boards (3D sprint S18, PR 3 and PR 4; painted on the board face since #573). Pure
 * functions, no three.js, no React.
 *
 * A board shows a number only when the flat page it stands for shows the same number from the same function
 * (`lib/headlines.ts`). While a number is still being read, or the read failed, the board says nothing extra:
 * no placeholder digits, no guess. Every board now has a number (S18 PR 4); Watchlist and Sectors stay words only (see the write-up).
 */
import { metalsValueText, policyRateText, portfolioValueText, rankedCounts, thesisSummaryText, totalReturnText } from "../lib/headlines";
import type { MacroIndicators, MarginOfSafetyBoard, PortfolioOverview, PortfolioPerformance, PreciousMetalsOverview, ThesisMonitor } from "../lib/types";
import type { BoardId } from "./townHallRoomLogic";

export interface HeadlineData {
  overview?: PortfolioOverview;
  performance?: PortfolioPerformance;
  board?: MarginOfSafetyBoard;
  holdingCount?: number;
  macro?: MacroIndicators;
  thesis?: ThesisMonitor;
  metals?: PreciousMetalsOverview;
}

/** One fact on a board: an optional name and its value, both already printed by the flat page's own function. */
export interface BoardFact {
  label: string | null;
  value: string;
}

/** The facts a board paints, or null when none is known yet. Never a placeholder. */
export function boardFacts(id: BoardId, data: HeadlineData): BoardFact[] | null {
  switch (id) {
    case "dashboard":
      return data.overview ? [{ label: "Portfolio value", value: portfolioValueText(data.overview) }] : null;
    case "purse":
      return data.performance ? [{ label: "Total return", value: totalReturnText(data.performance) }] : null;
    case "storm": {
      if (!data.board) return null;
      const { ranked, unavailable } = rankedCounts(data.board);
      return [{ label: null, value: unavailable > 0 ? `${ranked} ranked, ${unavailable} not ranked yet` : `${ranked} ranked` }];
    }
    case "roll":
      return data.holdingCount === undefined ? null : [{ label: null, value: `${data.holdingCount} ${data.holdingCount === 1 ? "holding" : "holdings"}` }];
    case "weather": {
      const rate = data.macro ? policyRateText(data.macro) : null;
      return rate === null ? null : [{ label: "Norway policy rate", value: rate }];
    }
    case "reasons": {
      // Two pages, two numbers, each printed by its own page's function; a number still unknown is left out, not guessed.
      const facts: BoardFact[] = [];
      if (data.thesis) facts.push({ label: "Reasons", value: thesisSummaryText(data.thesis.rows) });
      if (data.metals) facts.push({ label: "Metals", value: metalsValueText(data.metals) });
      return facts.length > 0 ? facts : null;
    }
    default:
      return null;
  }
}

/** One short line of words and one number per fact, or null when no number is known yet (screen readers read this). */
export function boardHeadline(id: BoardId, data: HeadlineData): string | null {
  const facts = boardFacts(id, data);
  return facts ? facts.map((f) => (f.label ? `${f.label}: ${f.value}` : f.value)).join("\n") : null;
}

/** A count drawn as pins: one filled pin per counted thing, one hollow pin per thing not counted yet. Shape, not colour. */
export interface BoardPins {
  filled: number;
  hollow: number;
}

/**
 * The pins a board draws, from the same counts its number uses: Roll Call one pin per holding, Storm and Cushion one
 * filled pin per ranked company and one hollow pin per company not ranked yet. Other boards draw none; unknown draws none.
 */
export function boardPins(id: BoardId, data: HeadlineData): BoardPins | null {
  if (id === "roll") return data.holdingCount === undefined ? null : { filled: data.holdingCount, hollow: 0 };
  if (id === "storm" && data.board) {
    const { ranked, unavailable } = rankedCounts(data.board);
    return { filled: ranked, hollow: unavailable };
  }
  return null;
}
