# Art pipeline scripts (reference)

These are the scripts that cut the reference sheets into sprites, normalized frames, built ground textures and packed atlases. They're kept to show how each asset was made.

They are **not runnable as-is**:

- They point at the old scratch workspace (`/home/claude/work`, `/home/claude/work2`, `/home/claude/z01`).
- They need the original source sheets, which aren't in this repo.

To redo an asset, copy the relevant script, point it at the new sheet, and write the output into `assets/`. Then update `deploy/files.txt` if the file list changed, and keep the total under 512 files.

The folder layout mirrors the old workspace, so `work/sc/` held the Shattered Concord work, `work/cf/` Cinderforge, `work/vm/` Veilfen Mire, and so on.
