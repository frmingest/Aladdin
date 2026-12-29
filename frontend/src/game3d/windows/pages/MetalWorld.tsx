import { api } from "../../../lib/api";
import { formatDecimal, formatNok } from "../../../lib/format";
import { metalsValueText } from "../../../lib/headlines";
import { useCachedQuery } from "../../../lib/queryCache";
import { coinsForOunces, ouncesPerCoin } from "../../../lib/townHall";
import type { PreciousMetalsOverview } from "../../../lib/types";
import { METAL_WORDS as T } from "../../hallPagesWordsV1";
import { Hall, waiting, type HallProps } from "./Hall";
import { CoinPile } from "./HallArt";

const METALS = ["gold", "silver"] as const;

/** Shiny Metal. Visual verb and scene: count the hoard. One coin is one ounce until the piles grow too tall. */
export default function MetalWorld({ onPlain }: HallProps) {
  const q = useCachedQuery<PreciousMetalsOverview>("metals-overview", () => api.getPreciousMetalsOverview());
  const m = q.data;
  if (!m) return waiting(q);
  const oz = METALS.map((k) => Number(m.total_oz_by_metal[k] ?? 0));
  const per = ouncesPerCoin(oz);
  const priced = (k: (typeof METALS)[number]) => m.spots.some((s) => s.metal === k && s.available && s.price_nok_per_oz !== null);
  const held = METALS.filter((_, i) => oz[i] > 0);
  // The server leaves a metal without a price out of the total, so the line says so.
  const without = held.filter((k) => !priced(k));
  return (
    <Hall onPlain={onPlain} act={T.add}>
      <p className="wp-line">{without.length > 0 && without.length === held.length ? T.totalFog : <>{without.length > 0 ? T.without(T.name[without[0]].toLowerCase()) : T.total}: <span className="tabular">{metalsValueText(m)}</span></>}</p>
      <ul className="hall-floor piles">
        {METALS.map((k, i) => {
          const spot = m.spots.find((s) => s.metal === k);
          return (
            <li key={k}>
              <CoinPile metal={k} coins={coinsForOunces(oz[i], per)} />
              <span className="ww-tag"><b>{T.name[k]}</b><span className="tabular">{oz[i] > 0 ? T.ounces(formatDecimal(m.total_oz_by_metal[k], 2)) : T.none}</span><span className="tabular">{spot?.available && spot.price_nok_per_oz !== null ? T.spot(formatNok(spot.price_nok_per_oz)) : T.spotFog}</span></span>
            </li>
          );
        })}
      </ul>
      <p className="wp-key">{T.coin(per)}</p>
    </Hall>
  );
}
