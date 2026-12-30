/**
 * Inside a holding: the words (version 2, 2026-12-30, #610). Version 1 spoke of an outdoor land; a holding now opens into
 * its library room. Short, game voice. A change to any wording once shown is a NEW version file, never an edit of this one.
 */
export const LAND_WORDS_VERSION = "v2";

export const LAND_WORDS = {
  /** The plate on arrival, with the holding's name. */
  plate: (name: string) => `Into ${name}'s library`,
  plateNoName: "Into the library",
  /** The place's plain name for the page title. */
  title: (name: string) => `${name}'s library`,
  titleNoName: "Holding library",
  /** The prompt when you stand at the door. */
  doorPrompt: "Press E to head back outside",
  /** While the room is still being drawn. */
  loading: (name: string) => `Opening the library of ${name}…`,
  loadingNoName: "Opening the library…",
} as const;
