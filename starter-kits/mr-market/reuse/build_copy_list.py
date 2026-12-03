"""Merge the three role copy lists into reuse/copy-list.tsv (ruling R16).

Run from the kit root: python3 -I reuse/build_copy_list.py
Keeps the first row for each destination and appends the note of any duplicate. Standard library only.
"""
import pathlib

PARTS = ["reuse/copy-list-3d.tsv", "reuse/copy-list-backend.tsv", "reuse/copy-list-quality.tsv"]
# Tests of the tier-M2 Brain code (found 2026-12-03 by grepping test imports for M2 modules). They wait with that code.
M2_TESTS = {
    "test_analysis_pipeline.py", "test_analysis_queue.py", "test_analysis_readiness.py", "test_budget.py",
    "test_evidence_packet.py", "test_gemini_retry.py", "test_llm_errors.py", "test_llm_ledger.py",
    "test_llm_prompt_log.py", "test_mistral_provider.py", "test_mistral_retry.py", "test_packet_budget.py",
    "test_then_and_now.py",
}
# v1 tests that import one M2 module in passing: they come along, and the import is cut.
V1_TESTS_TOUCHING_M2 = {"test_job_status.py", "test_portfolio_overview.py", "test_valuation_guardrails.py"}
HEADER = [
    "# Mr Market reuse list: source<TAB>destination<TAB>note. Built by reuse/build_copy_list.py from the three role lists.",
    "# Source: path relative to the Aladdin root, or kit:<path> for a file in this kit. Destination: path in the new repo.",
    "# A note starting with M2 marks a file for tier M2 (the LLM Brain): bootstrap.sh skips it unless --include-later.",
]


def main() -> None:
    rows: dict[str, list[str]] = {}
    order: list[str] = []
    for part in PARTS:
        for line in pathlib.Path(part).read_text(encoding="utf-8").splitlines():
            if not line.strip() or line.startswith("#"):
                continue
            cells = line.split("\t")
            src, dest = cells[0].strip(), cells[1].strip()
            note = cells[2].strip() if len(cells) > 2 else ""
            # The 3D list writes destinations relative to frontend/ (as handbook/03-3d-tech section 4.1 draws the tree).
            if part.endswith("copy-list-3d.tsv") and dest.split("/", 1)[0] in {"src", "public", "e2e", "scripts"}:
                dest = f"frontend/{dest}"
            base = src.rsplit("/", 1)[-1]
            if base in M2_TESTS and not note.startswith("M2"):
                note = f"M2 (test of M2 code): {note}"
            elif base in V1_TESTS_TOUCHING_M2:
                note = f"{note}; cut the import of the tier-M2 module (held back)"
            if dest in rows:
                rows[dest][2] = f"{rows[dest][2]} | also ({part}): {note}"
            else:
                rows[dest] = [src, dest, note]
                order.append(dest)
    out = HEADER + ["\t".join(rows[d]) for d in order]
    pathlib.Path("reuse/copy-list.tsv").write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"{len(order)} rows written")


if __name__ == "__main__":
    main()
