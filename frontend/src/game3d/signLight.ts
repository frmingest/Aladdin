import type { WebGLProgramParametersWithUniforms } from "three";
import { SIGN_LIGHT } from "./gameTokens";

/** The clamp, in the shader's own words. It sits just before three writes the pixel, so every light and shadow is already in. */
const CLAMP = `outgoingLight = clamp( outgoingLight, diffuseColor.rgb * ${SIGN_LIGHT.floor.toFixed(2)}, diffuseColor.rgb * ${SIGN_LIGHT.ceiling.toFixed(2)} );`;
const LAST_STEP = "#include <opaque_fragment>";

/** Keep a sign's light between the floor and the ceiling (used by SignMaterial.tsx). */
export function keepReadable(shader: Pick<WebGLProgramParametersWithUniforms, "fragmentShader">): void {
  shader.fragmentShader = shader.fragmentShader.replace(LAST_STEP, `${CLAMP}\n${LAST_STEP}`);
}
