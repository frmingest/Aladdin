import type { ReactNode } from "react";
import { PAGE_WORDS } from "../../worldPagesWordsV1";
import { HALL_WORDS } from "../../hallPagesWordsV1";
import { SHELL_VARS } from "../shell";
import { Again } from "./RollCallWorld";
import "../worldWindow.css";
import "./worldPages.css";
import "./hall.css";

/** What every town hall page (#606) gets: the way to its plain list, which is the normal page with every number and form. */
export interface HallProps { onPlain: () => void }

interface Query { data: unknown; error: string | null; reload: () => void }

/** Not here yet, or could not be read. Null when there is something to draw. */
export function waiting(q: Query): ReactNode {
  if (q.data) return null;
  return q.error ? <Again line={HALL_WORDS.unread} onRetry={() => q.reload()} /> : <p className="wp-line" role="status">{HALL_WORDS.loading}</p>;
}

/** The scene, then one way out to the plain list. `act` is the page's own main button and opens the same list. */
export function Hall({ onPlain, act, children }: HallProps & { act?: string; children: ReactNode }) {
  return (
    <section style={SHELL_VARS} className="wp">
      {children}
      <footer className="wp-top">
        <button type="button" className={act ? "ww-btn big" : "ww-btn"} onClick={onPlain}>{act ?? PAGE_WORDS.plain}</button>
      </footer>
    </section>
  );
}
