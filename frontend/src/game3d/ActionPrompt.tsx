import { promptParts } from "./actionPromptLogic";
import { touchAction } from "./touchInput";
import { forTouch, keyWords } from "./touchWordsV2";

/**
 * The one HUD prompt, bottom centre: a key cap and the action ("[E] Talk to Barren Wuffet"), with an
 * optional small note under it. Only one shows at a time. It is also a button, so a tap does what E does.
 * It has no place of its own: the page stacks it above the controls hint (HudBottomStack), so a hint that wraps on a
 * phone pushes the prompt up instead of sliding under it (#524).
 *
 * On a touch screen (#485) the wax seal is the one button for the action, so the prompt is a plain plate with the words
 * only: no key cap (E means nothing on a phone) and no second button doing the same thing.
 */
export default function ActionPrompt({
  text,
  note,
  onPress,
  touch = false,
  aside,
}: {
  text: string;
  note?: string | null;
  onPress?: () => void;
  touch?: boolean;
  /**
   * A second, separate button under the plate (the newcomer's "Skip practice" at an "After practice" door, #497). It is a
   * deliberate tap of its own, never what E or the seal does, so pressing E by habit cannot trigger it.
   */
  aside?: { label: string; onPress: () => void } | null;
}) {
  const { key, action } = promptParts(text);
  return (
    <div className="pointer-events-none w-max max-w-[90%]">
      {touch ? (
        // A status, so a screen reader hears what the seal will do when it appears (a plain paragraph is not announced).
        <p className="g3d-prompt" role="status">
          <span>{touchAction(text)?.label ?? forTouch(action)}</span>
        </p>
      ) : (
        <button type="button" onClick={onPress} className="g3d-prompt" aria-label={key ? `${key}: ${action}` : action}>
          {key && (
            <kbd className="g3d-keycap" aria-hidden="true">
              {key}
            </kbd>
          )}
          <span>{action}</span>
        </button>
      )}
      {note && <span className="g3d-prompt-note">{keyWords(note, touch)}</span>}
      {aside && (
        <button type="button" onClick={aside.onPress} className="g3d-worldtag btn mx-auto mt-1 block [@media(pointer:coarse)]:min-h-[44px]">
          {aside.label}
        </button>
      )}
    </div>
  );
}
