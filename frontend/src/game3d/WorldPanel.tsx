import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { readWorldMessage } from "../lib/worldFrame";
import { FRAME_WORDS } from "./frameWordsV1";
import { boardTitle, embedUrl, flatUrl } from "./parity3d";
import type { Door, PlaceId } from "./parity3d";
import { Awning, CrossArt, SHELL_VARS, type Cloth } from "./windows/shell";
import "./windows/worldWindow.css";
import { BACK_TO_MENU, CLOSE_PAGE, OPEN_FLAT } from "./worldWordsV2";

interface Props {
  door: Door;
  onBack: () => void;
  onClose: () => void;
}

/** Each place hangs its own cloth. Ornament: it says where you are, never how things are going. */
const CLOTH_OF: Partial<Record<PlaceId, Cloth>> = { market: "teal", fortress: "teal", keep: "teal" };

/**
 * A page shown inside the world, in the same stall front as Sal's counter. It is the page itself, loaded in a frame with
 * `?embed=world` (no sidebar, on dark wood: `world-paper.css`), so every number comes from the same code as the normal
 * route and nothing is copied. A shutter covers the frame until the page is there, so nothing flashes white. The board
 * takes the title of the page you walk on to. "Open in Plain view" leaves the world for the full page.
 */
export default function WorldPanel({ door, onBack, onClose }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [sub, setSub] = useState<string | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const back = useRef(onBack);
  back.current = onBack;

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const m = readWorldMessage(e.data);
      if (m?.aladdinWorld === "close") back.current();
      else if (m?.aladdinWorld === "ready") setLoaded(true);
      else if (m) setSub(boardTitle(m.path, m.title));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <aside aria-label={door.title} data-loaded={loaded} style={SHELL_VARS} className="ww-host absolute inset-x-2 bottom-2 top-12 z-40 flex justify-center md:inset-x-[5%]">
      <div className="ww ww-frame">
        <header className="ww-head">
          <Awning cloth={CLOTH_OF[door.place] ?? "yellow"} />
          <h2 className="ww-board" title={door.plainName ? `Plain view name: ${door.plainName}` : undefined}>{sub ?? door.title}</h2>
          <button type="button" className="ww-x" aria-label={CLOSE_PAGE} onClick={onClose}><CrossArt /></button>
        </header>
        <div className="ww-body">
          <iframe key={door.route} ref={frame} title={door.title} src={embedUrl(door)} onLoad={() => setLoaded(true)} className="ww-page" />
          {!loaded && <div className="ww-shutter ww-over"><p className="ww-tag" role="status">{FRAME_WORDS.loading}</p></div>}
        </div>
        <footer className="ww-foot">
          <div className="ww-lip">
            <button type="button" className="ww-btn" onClick={onBack}>{BACK_TO_MENU}</button>
            <span className="ww-foot-note" />
            <Link to={flatUrl(door)} className="ww-quiet inline-flex items-center">{OPEN_FLAT}</Link>
          </div>
        </footer>
      </div>
    </aside>
  );
}
