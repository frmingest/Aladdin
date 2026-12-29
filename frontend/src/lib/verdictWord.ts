import { VERDICT_WORLD, VERDICT_WORLD_NONE } from "../game3d/frameWordsV1";
import { useInWorld } from "./worldFrame";

const exact = (rating: string): string => rating;
const world = (rating: string): string => VERDICT_WORLD[rating] ?? VERDICT_WORLD_NONE;

/** How to write an analyst rating on this page: the exact word in the app, the world's word inside a window of the 3D world. */
export const useVerdictWord = (): ((rating: string) => string) => (useInWorld() ? world : exact);
