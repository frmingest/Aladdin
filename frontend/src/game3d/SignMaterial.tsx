import type { Texture } from "three";
import { keepReadable } from "./signLight";

const PROGRAM_KEY = () => "signboard";

/**
 * The one material for words in the world (#612). It takes the room's light and shadow like the wood around it, which is what
 * makes a sign belong there, but never drops under `SIGN_LIGHT.floor` of its painted colour (small print stays readable in a
 * dark corner) and never goes over its painted colour (a lamp cannot bleach it back to a pale board).
 */
export default function SignMaterial({ map, transparent = false }: { map: Texture; transparent?: boolean }) {
  return <meshLambertMaterial map={map} transparent={transparent} toneMapped={false} onBeforeCompile={keepReadable} customProgramCacheKey={PROGRAM_KEY} />;
}
