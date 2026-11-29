/**
 * The quest-1 cheer as a still line (#546), for reduced motion: the same plate as the yard's notes, but read out once by
 * screen readers (role "status"), since nothing else on screen says it.
 */
export default function CheerNote({ text }: { text: string }) {
  return (
    <p
      role="status"
      data-testid="cheer-note"
      className="g3d-panel pointer-events-none absolute bottom-16 left-1/2 z-20 -translate-x-1/2 px-4 py-2 text-base font-semibold"
    >
      {text}
    </p>
  );
}
