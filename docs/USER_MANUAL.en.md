# MV Clip Studio Web User Manual

For **version 1.0.6** · Updated December 13, 2026

[日本語マニュアル](manual.ja.html) · [Open the app](../index.html) · [README](../README.md)

## 1. What this app does

Build a music video from short videos, still images and one soundtrack. Save edits in a project folder, then export an MP4 with H.264 video and AAC audio. You can upscale the finished MP4 in a separate operation.

There is one visual track displayed in two rows to reveal overlapping clips. These are not independent compositing layers. At most two full clip blocks may overlap at any instant. There is one soundtrack file. Editing ignores audio embedded in video clips; exporting without a soundtrack produces a silent video with no audio track.

The app does not modify source media, mix multiple songs, or create text/subtitles. To add a title, make a PNG/JPEG in another application and place it as a still-image clip.

## 2. Installation and requirements

1. Extract the entire distribution ZIP. Do not extract only `index.html`.
2. Open `index.html` in desktop Chrome or Edge on Windows.
3. Use the language button at the top to switch between Japanese and English. **Manual** opens the bundled manual in the current language.

No server, Python, Node.js or FFmpeg installation is needed for normal use. Media processing takes place in your browser; the app does not upload media. The app and bundled manuals work offline. Following links to external websites requires a connection.

The app uses folder read/write access, Canvas and WebCodecs. Windows desktop Chrome and Edge are the primary tested environments. Safari, Firefox and mobile browsers are not formally verified. Available encoders, resolutions and settings depend on the browser and device.

| File | Use and limitations |
| --- | --- |
| MP4 | Video; primarily tested with H.264. The extension alone does not guarantee codec support |
| PNG/JPEG | Still image; normally added as a three-second clip. Transparent areas appear against black in output |
| WAV/MP3 | One project soundtrack. Initial PCM decoding and waveform generation can take time |

## 3. Make your first music video

1. Create a folder for the project and put videos, images and music inside it. Keep this separate from the extracted application folder.
2. Click **Open folder**, select the project folder and grant read/write access. The initial empty preview also opens the folder picker.
3. Click **Auto-place all** to place timestamped clips in one pass. Select a specific soundtrack first if desired. You can also place clips individually or drag them onto the visual track.
4. Play the preview, check timing, trim clip edges and double-click a clip for detailed adjustment.
5. Open boundary blocks between the video and audio tracks to set gap filling and transitions.
6. In **Output**, check the project canvas and encoding settings, validate them and export MP4.
7. Wait for **Saved** before closing. Reopen the same project folder to resume.

The full MV ends at the later of the visual end and the positioned soundtrack end. When music lasts longer, the last visible clip's final trimmed frame is held, with its color settings. When music ends sooner, the remaining visual duration is silent. Output also lets you export a selected interval.

## 4. Project folders, saving and recovery

### Folder contents

You may keep notes and unrelated working files in the project folder. Only supported media is used as assets. Media may be in the root or subfolders. App metadata/output directories, `.git` and `node_modules` are excluded from asset scanning.

| Path | Contents |
| --- | --- |
| `mv-clip-project.json` | Current placements, trims, colors, boundaries, audio offsets and output settings |
| `_mv-clip-studio/project.previous.json` | One previous valid save, replaced as saving continues |
| `exports/mv-clip-studio/` | Exported and upscaled MP4 files |
| Other locations | Original media and your working files |

The JSON does not contain your actual video or audio. Copy the **entire project folder, including media**, when backing up or moving to another PC. The app does not process or overwrite source media in place.

### Save and reopen

Edits autosave after a short delay. **Save project** or Ctrl/Cmd+S also saves. Check the saved status before closing. If saving fails, check folder permission and free space while the app is still open.

Choose the same folder to restore media and edits. The app supplies the last opened folder as the picker starting location, but browser settings or permissions may change that behavior.

Undo/Redo history lasts only for the current session. Reopening restores the saved state, not the action history. Clearing browser storage does not remove files from disk, but may remove the language preference and remembered folder.

### Refreshing and relinking media

After adding files, click **Refresh**: the app does not continuously watch the folder. The Image, Video and Audio checkboxes only change the asset list, not files. Importing externally dropped media copies it into the project and uses a new name if necessary.

Moving, renaming or replacing a source file can make it missing or changed on reopening. Use the asset relink operation to select the corresponding file. Incompatible types or media properties may be rejected. For a new take, use a distinct filename and choose its placement explicitly.

Do not edit the same project in multiple tabs simultaneously. If the project JSON changes externally, the app reports a conflict rather than overwriting it unconditionally.

### Recovering a previous save

1. Close all app tabs using the project.
2. Copy the entire project folder to a backup location.
3. Keep the current `mv-clip-project.json` under a different name.
4. **Copy** `_mv-clip-studio/project.previous.json` to the project root and name the copy `mv-clip-project.json`.
5. Open the folder again and inspect the result.

This is a single previous save, not versioned backup storage. Recent edits may be lost. Version 1.0.6 writes project format 8 and reads this browser app's formats 1–7, defaulting their export range to Full. Use v1.0.4 or later to reopen newly saved projects. MV Still Studio desktop databases and `.mvproj` files use a different format.

## 5. Workspace and playback

The preview is at the upper left. Assets, Output and Upscale share the upper-right pane; drag the divider to resize the panes. Below are the time ruler, two-row visual track, boundary strip and audio track.

The asset title, Image/Video/Audio checkboxes and Refresh share one row. Video and Audio are on by default; enable Image to see stills. Assets currently used in the timeline have desaturated, dimmer thumbnails and gray names. They remain reusable. Removing their last placement or clearing the selected soundtrack restores normal styling. The selected soundtrack's selection button is disabled until you clear it or select a different soundtrack.

Missing assets offer Relink and Remove entry. Remove entry removes the registration, all placements using that asset, and their related boundary settings. It also clears the soundtrack if that asset is selected. It does not delete files. Undo/Redo restores/removes the entry together with its placements; the removal survives saving and reopening. If the file later returns to the folder, Refresh discovers it as a new asset.

Preview controls beside the image provide playback, start/end and previous/next frame. Stepping pauses playback and moves the playhead by one editing frame; it does not move a clip. Asset audition shows the original asset. Use **Return to timeline** to view the edited composition again.

Click the ruler to seek. Plus/minus and zoom controls zoom around the current playhead time. The horizontal scrollbar is above the ruler. Fit the whole timeline to review the overall structure.

Hover over controls for hints. A disabled control may require a project or clip selection, or completion of another operation.

## 6. Placing and trimming clips

### Auto-place all

Click **Auto-place all** beside **Refresh** to scan the filtered list once, from bottom to top. Only unused videos and stills with an enabled Auto-place button qualify. Enable Image to include stills. Assets already used on the timeline are skipped even if you moved the clip.

For takes with the same start, the one lower in the list gets priority. For example, the app tries T10 before T02 for the same cut. Conflicting starts and triple overlaps are skipped, and processing continues. If Audio is enabled and no soundtrack is set, the first available audio file in the list is selected. An existing soundtrack is kept. One Undo reverses the entire operation, including the soundtrack selection.

### Add, move and remove

Assets with recognized filename timestamps show **Auto-place**; other visual assets show **Place**. Auto-place uses the filename time relative to the soundtrack, while Place appends to the end. Dragging onto the track places at the displayed candidate position. Clips snap to zero and other clip edges; hold Alt while dragging to disable snapping.

Auto-place is disabled if any clip already has the same full, untrimmed start on the editing frame grid, even if it is another asset or take with a different duration. Moving or deleting the existing clip frees that position. Manual drag placement remains available, subject to the usual limit of two overlapping full blocks.

Drag a block to move it. A drop that would overlap three full clip blocks is rejected. Trimmed and obscured portions still count toward this full-block overlap rule. The two rows display overlapping positions automatically.

Deleting removes the timeline placement, not its source file. Multiple placements of one asset have independent settings. The swap control or Shift-drag exchanges positions; swapping positions is different from selecting the visible clip in an overlap.

### Full extent, trimming and visibility

A block represents the full source extent. Drag an edge handle to trim the head or tail while keeping that extent visible. Diagonal stripes mean manually trimmed; dots mean hidden by another clip. Moving or trimming does not ripple other clips automatically.

Still images normally start at three seconds and have adjustable duration. A timestamped still image uses the filename's start-to-end duration.

### Colab timestamped names

`song_029_000-058_000.mp4` places at 29.000 seconds relative to the soundtrack. Numbered duplicate downloads such as `song_029_000-058_000 (1).mp4` are supported. The same naming scheme works with PNG/JPEG.

Each time uses at least three digits for seconds and exactly three for milliseconds: `SSS_mmm`. End must be after start. Videos use their actual media duration; they are not stretched to the filename's end time. Check the notice if name and duration differ.

Placement is relative to the **current actual soundtrack start**, including its offset correction. A normal manual drop is not forced to the filename time. When several takes cover the same interval, choose which ones to place yourself.

Select an existing clip with a recognized name to show **Align to timestamp**. This moves its full start to the same soundtrack-relative time as Place, preserving trims, color and an image's edited duration. Portions before zero are cropped. Placements entirely before zero, or creating three overlapping blocks, are rejected. You can Undo the change.

## 7. Clip adjustments and settings

### Lip-sync adjustment

Double-click a clip to open the dialog. The selected clip preview is on the left, color controls on the right, and the soundtrack waveform and placement below. Neighboring clips appear faintly with trimmed and hidden portions.

The timeline toolbar groups **Prefer this clip**, **Clip adjustments & settings**, and **Align to timestamp** to the right of Swap. The adjustments button opens the same dialog.

This dialog auditions the **selected full clip**, regardless of trims or occlusion by other clips. Use the main or boundary preview to check the final composition.

Drag the clip over the waveform, edit its start time or use the one/five-frame placement adjustments. These move the full pre-trim start position. The frame buttons beside the preview move the playhead instead.

Drag the [ ] anchors in the video row to trim the head or tail. With an anchor focused, Left/Right adjusts that trim edge by one frame, or five with Shift. The full video origin stays fixed; stripes show removed portions. For still images, the anchors change the displayed interval and duration. Escape during dragging cancels just that drag. Apply commits position, trims and color together as one undoable edit.

If the mouth opens later than the vocal, move the clip slightly earlier and compare. Repeat a short phrase, then confirm at normal speed. If every clip has the same mismatch, consider soundtrack-only correction instead.

### Audition range and speed

Drag the waveform/range handles to select a short interval. You can also enter times or use I/O to set its start/end. Enable looping to repeat it. Speeds are 1, 0.8, 0.7, 0.6 and 0.5×.

The range and loop preference are remembered per placement, including after reopening the dialog or saving and reopening the project. These audition preferences remain even when you cancel. **Apply** commits position/color changes; **Cancel** discards those edits.

### Color and flip

| Control | Effect |
| --- | --- |
| Monochrome | Removes color toward black and white |
| Sepia | Adds a sepia tone |
| Soft | Softens the image |
| Temperature | Shifts toward cool or warm tones |
| Vignette | Darkens the edges |
| Brightness | Adjusts overall lightness |
| Contrast | Adjusts the difference between light and dark |
| Horizontal flip | Mirrors the image horizontally |

Settings belong to a placement, not the source file. Reset returns them to neutral. They affect timeline preview, boundaries, held frames, transitions and exported MP4. Original-asset audition remains unprocessed.

## 8. Boundary editing

Click a boundary block between the video and audio tracks. Inspect both clips, their trims, the gap/cut/overlap and the visible side. Trim either side here as well; changing from an overlap into a gap updates the mode and available settings.

Cut and overlap markers sit where the displayed clip actually changes. An overlap that favors the outgoing clip switches at its active end; one that favors the incoming clip switches at its active start. The marker does not span the entire overlap. Pairs with no visible switch have no marker; select a clip and use Prefer this clip to change its visibility. The dialog shows the overlap interval separately from the switch / transition center.

Zoom and pan the displayed interval. Only the relevant pair is displayed even when the view expands. Playback and loop use **the entire currently visible interval**; there is no separate audition range as in the clip dialog.

### Priority and gaps

Choose which clip is visible during an overlap. By default a gap holds the preceding clip's last frame after trimming. You may instead choose the following clip's first frame after trimming, or black. Empty time before the first clip is black.

You can place a short B inside a long A for A–B–A, or adjacent B and C for A–B–C–A, without splitting A. Edit each actual visible switch. B and C cannot overlap while both are inside A, because that would create three overlapping full blocks.

### Transitions

Available types are fade, wipes left-to-right/right-to-left/bottom-to-top/top-to-bottom, and blur fade. The default length is eight editing frames, approximately 0.333 seconds at 24 editing fps. Changing export fps does not change that duration in seconds.

A transition is centered on the actual visible switch, or the midpoint of a gap. Its center follows changes to the switch caused by trimming. During the transition it uses available original video even outside manual trims. Where source time is unavailable, it holds the first or last source frame.

For a gap longer than its transition, the region before the effect holds the preceding clip's tail and the region after it holds the following clip's head. A transition may not overlap another transition or unrelated visible clip. Shorten the effect or adjust placement when validation rejects it.

Apply commits trims and boundary settings. They are included in save/restore, Undo/Redo, preview and MP4 export.

Projects saved in v1.0.1 or earlier also use visible switches when reopened. Effects previously centered on an overlap's midpoint move to the new center. Effects with no visible switch, a conflicting span, or a span outside the video duration are removed with a notification showing the count. Placements, trims and colors are preserved. Review boundary settings if notified. The save before this update is retained in `_mv-clip-studio/project.previous.json`; this single backup is replaced by subsequent saves.

## 9. Soundtrack position and synchronization

Click the audio track or open the audio-position control. Preview any part of the composition while choosing between these operations:

| Operation | What moves | Typical use |
| --- | --- | --- |
| Move soundtrack and assets together | Music and all placements | Add or reduce opening title space |
| Soundtrack-only correction | Only music; negative values allowed | Correct a common synchronization offset |

Moving everything backward clips portions that cross time zero and removes placements entirely before zero. Review the affected counts/warnings before applying. Moving forward again after applying does not automatically restore removed content. Use Undo immediately if you need to reverse the operation.

To add a three-second opening title, first shift everything three seconds later, then place a new title image from zero to three seconds.

If audio is heard too early relative to the mouth, a positive soundtrack-only correction delays it. The actual soundtrack start is the combined group position and audio-only correction. A negative actual start skips that portion of the beginning of the audio.

New timestamped placements use the current actual soundtrack start. Soundtrack-only correction does not move existing clips.

## 10. Project canvas and MP4 export

### Choose the export range

The default **Full** range ends at the later of the clips and the positioned soundtrack, including timing corrections. If music lasts longer, the last visible clip's final trimmed frame is held with color and framing applied. If music ends sooner, the remainder is silent.

Select **Custom interval**, enter start and end times in seconds, then apply the range. For example, start 30 and end 45 exports timeline video and audio from 30 to 45 seconds as an approximately 15-second MP4. Start/end markers appear on the timeline; normal preview still covers the entire MV.

Start must be nonnegative, and end must be later than start and within the full MV. The end is exclusive; duration is rounded up to a whole output frame. If an edit shortens the MV below a custom end, adjust the interval or switch to Full before exporting. The setting supports saving/reopening and Undo/Redo. Full automatically follows subsequent duration changes.

### Set the canvas

Resolution in **Output** belongs to the project. New projects start at **Custom · 896×512** for Colab clips, with an editing frame rate of 24 fps. Reopening a project restores its saved resolution. Mixing asset dimensions does not automatically change the canvas. Use a preset or enter width and height.

**Use asset size** at the top of **Project canvas** lists videos only. If no reference video is selected when opening Output, the first available video is selected. Selection alone does not resize the canvas: use **Use asset size**. Without a video, use a preset or enter width and height. Dimensions must be even. Review framing after changing them.

Contain fits the entire source with black bars. Cover fills the canvas and crops the excess around the center. A placement-specific framing override takes precedence if set.

### Encoding options

| Option | Meaning |
| --- | --- |
| Automatic | Attempts video stream copy for compatible, contiguous, unprocessed clips; otherwise re-encodes |
| Re-encode | Always renders and encodes with the selected quality settings |
| Output fps | Project rate or a listed rate from 23.976 to 60; separate from the editing frame step |
| CQP | 0–51, default 20. Lower generally improves quality and increases size; not a fixed bitrate |
| VBR/CBR | Specify a target in Mbps; availability depends on the encoder |
| Audio | AAC 128/192/256/320 kbps; default 192 kbps |

Color, stills, transitions, held-frame gaps/tails, resizing and partial video intervals require re-encoding. CQP and bitrate controls do not change copied video. Read the indicated processing mode and reason. Stream copy preserves compressed video rather than producing a byte-identical MP4 container.

The selected soundtrack is positioned, cut to the export interval and AAC-encoded. Embedded clip audio is ignored. Audio is cut or padded with silence to the output duration; frame and AAC packet boundaries can cause a small difference at the end.

The default filename prefix is the soundtrack filename without its extension, falling back to MV without a usable name. Unsupported characters are replaced and long names are shortened. Manually edited prefixes are kept when changing the soundtrack. An MV prefix from older versions switches to the soundtrack name. To keep MV fixed, enter it again after selecting a soundtrack. Previously saved audio bitrate settings are preserved.

### Export and review

1. Check export range, filename, canvas, fps, quality and audio.
2. Validate settings to check support on this device.
3. Export MP4 and wait for completion.
4. Open the result in `exports/mv-clip-studio/` with a video player and check the beginning, end, lip-sync and boundaries.

Results use a new timestamped name and do not overwrite input media. Cancel removes incomplete output for that operation. Avoid force-closing the browser while exporting.

## 11. Upscaling a finished video

**Upscale** is a separate operation on a finished MP4. Choose a file or use the last video exported in the current app session. The last-output reference is not retained after closing.

| Option | Meaning |
| --- | --- |
| 2× | Doubles width and height; four times the pixels |
| Full HD | Performs 2× processing, then fits to 1920×1080 |
| 720p | Performs 2× processing, then fits to 1280×720 |
| Sharpness | 0–4; zero disables sharpening. Inspect edges/noise before increasing |
| Video quality | CQP (default 20), VBR or CBR; independent of project export settings |
| Copy audio | Default. Retains the input's compressed audio rather than re-encoding |
| AAC re-encode | Explicit conversion option: 128–320 kbps, default 192 kbps |

Fixed dimensions preserve aspect ratio with black bars. CPU Video 2× processing happens before fitting; a large source targeting 720p therefore includes downscaling. Upscaling does not guarantee recovery of missing detail.

Inputs must be CFR, SDR, with one video track and at most one audio track. Input is limited to 8,388,608 pixels and output dimensions to 16,384 per side; actual encoder and memory limits may be lower. Long and high-resolution videos need more time and memory.

Audio copy checks requirements including a non-fragmented, self-contained MP4 and zero video start. AAC and Opus have been tested. Unsupported input stops with an error instead of silently re-encoding; select AAC conversion explicitly if appropriate. Silent input stays silent. Copy preserves the original audio track even if its end extends beyond the video.

With no project open, select an output folder. Upscale settings are not saved in the project. Temporary MP4 files used during audio copy are cleaned on normal completion, failure or cancellation. After a browser crash, a remaining `_upscale_work_...mp4` may be removed once no operation is running.

## 12. Keyboard reference

Focused text/number fields and other input controls take priority.

| Context | Key | Action |
| --- | --- | --- |
| Main editor | Ctrl/Cmd+S | Save |
| Main editor | Ctrl/Cmd+Z | Undo |
| Main editor | Ctrl/Cmd+Shift+Z | Redo |
| Playback | Space | Play/pause |
| Selected clip | Left/Right | Move placement one editing frame |
| Selected clip | Alt+Left/Right | Swap with adjacent clip |
| Selected clip | Delete | Remove placement |
| Focused ruler | Left/Right; Shift+Left/Right | Seek one frame; one second |
| Focused ruler | Home/End | Timeline start/end |
| Dragging | Alt; Shift; Escape | Disable snap; swap; cancel drag |
| Clip dialog | Left/Right; Shift+Left/Right | Move placement one/five frames |
| Clip dialog | I/O | Set audition start/end |
| Dialog | Escape | Cancel and close |

While editing a dialog draft, use Cancel instead of main-editor Undo. After Apply, use Undo in the main editor.

## 13. Troubleshooting

| Problem | What to check |
| --- | --- |
| Cannot open a folder | Desktop Windows Chrome/Edge, read/write permission and extraction of the entire ZIP |
| New assets missing | Refresh, Image/Video/Audio checkboxes, extensions and excluded directories; images are hidden by default |
| Missing thumbnails/waveform | Wait for decoding; check missing/changed media and decoder errors |
| Placement rejected | Three full blocks overlap; trimmed portions still count |
| Lip-sync mismatch | Compare a short range at 1×; adjust one clip or the common audio offset |
| Boundary settings rejected | Transition overlaps another effect or unrelated visible clip |
| Asset audition looks different | It is unprocessed; check the timeline for the edited composition |
| Export rejected | Read validation details and use supported dimensions/fps/encoding |
| Upscale audio copy fails | Check input requirements; explicitly choose AAC conversion if needed |
| Saving fails | Permission, free space and external edits; wait for Saved before closing |

Outputs over 4 GB and high-resolution, full-length music videos have not been exhaustively verified across devices. Try your output settings with a short example before running a large job.

For a bug report, include the app version, OS/browser version, reproduction steps, error text and media format/resolution/fps. You do not need to share a private project. A short non-sensitive reproduction sample helps diagnosis.

## 14. Licenses

Original app code is [MIT licensed](../LICENSE.md), Copyright © 2026 cityedge. Dependencies retain separate licenses. See [third-party notices](../THIRD_PARTY_NOTICES.md) and notices/licenses under `vendor/`. The public release set includes `browser-media-io-sources-0.8.1.zip` alongside the app ZIP. You do not need to extract the source archive for normal use.
