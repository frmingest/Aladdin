import { createContext, useContext } from "react";

/**
 * Is this page shown inside a window of the 3D world (`?embed=world`, framed by game3d/WorldPanel.tsx)? `Layout` provides the
 * answer; everywhere else it is false, so the normal app never changes.
 */
export const WorldFrameContext = createContext(false);
export const useInWorld = (): boolean => useContext(WorldFrameContext);

const hasFlag = (search: string): boolean => new URLSearchParams(search).get("embed") === "world";

/** A page that started inside the world's frame stays there when you follow a link that does not carry the flag. */
const startedInFrame = typeof window !== "undefined" && window.self !== window.top && hasFlag(window.location.search);

export const inWorldFrame = (search: string): boolean => hasFlag(search) || startedInFrame;

/** What the framed page tells the window around it. Same origin only, and only these kinds. */
export type WorldMessage = { aladdinWorld: "title"; title: string; path: string } | { aladdinWorld: "close" } | { aladdinWorld: "ready" };

export function tellWorld(m: WorldMessage): void {
  if (typeof window !== "undefined" && window.parent !== window) window.parent.postMessage(m, window.location.origin);
}

export function readWorldMessage(data: unknown): WorldMessage | null {
  if (typeof data !== "object" || data === null) return null;
  const m = data as Record<string, unknown>;
  if (m.aladdinWorld === "close" || m.aladdinWorld === "ready") return { aladdinWorld: m.aladdinWorld };
  if (m.aladdinWorld === "title" && typeof m.title === "string" && typeof m.path === "string") return { aladdinWorld: "title", title: m.title, path: m.path };
  return null;
}
