# MV Clip Studio Web User Manual

Version **1.5.1**

**Changes since v1.5.0**　Auto-place standalone videos and stills in filename order. Use a fixed duration per still or divide the available song time after full-length videos. The editor remembers both preferences per project. See chapter 6.

[日本語マニュアル](manual.ja.html) · [Open the app](../index.html) · [README](../README.md)

Project format numbers are unchanged since v1.5.0. Saving in an older version discards the new placement preferences. **Back up the folder before opening it if you also use an earlier version.** Presets introduced in v1.5.0 and independent overrides use format 13. Customized fine adjustments use format 14. Releases through v1.4.0 cannot open either format. Older projects retain their appearance on load. See chapter 4 for saving and recovery.

## 1. What this app does

**Before you start**, put the soundtrack and your images or videos in a folder for this project. For a Prep project, keep the original MV Clip Prep `project.json` and soundtrack together. Add your generated MP4s. For your first edit go to chapter 3, for recovery see chapter 4, and for upscaling an existing MP4 go straight to chapter 11.

For MV Clip Workflow v0.7.0 or an older edit without a Prep plan, use [v1.0.6](https://cityedge.github.io/mv-clip-studio-web/docs/v1.0.6/). Copy the entire project folder before trying a different version.

Build a music video from short videos, still images and one soundtrack. Save edits in a project folder, then export an MP4 with H.264 video and AAC audio. You can upscale the finished MP4 in a separate operation.

There is one visual track displayed in two rows to reveal overlapping clips. These are not independent compositing layers. At most two full clip blocks may overlap at any instant. There is one soundtrack file. Editing ignores audio embedded in video clips; exporting without a soundtrack produces a silent video with no audio track.

The **Title** tab adds a single line of text throughout the video. The editor leaves source files intact. Timed captions and multi-song mixing are outside its scope.

## 2. Installation and requirements

Use desktop Chrome or Edge on Windows. Choose either option below.

- [Open the hosted editor](https://cityedge.github.io/mv-clip-studio-web/) directly in the browser.
- For offline use, extract the [entire app ZIP](https://github.com/cityedge/mv-clip-studio-web/releases/download/v1.5.1/MV_Clip_Studio_Web_v1.5.1.zip) and open `index.html` in the extracted folder.

Use the language button at the top to switch between Japanese and English. **Manual** opens the bundled manual in the current language.

No server, Python, Node.js or FFmpeg installation is needed for normal use. Media processing takes place in your browser; the app does not upload media. The app and bundled manuals work offline. Following links to external websites requires a connection.

The app uses folder read/write access, Canvas and WebCodecs. Windows desktop Chrome and Edge are the primary tested environments. Safari, Firefox and mobile browsers are not formally verified. Available encoders, resolutions and settings depend on the browser and device.

| File | Use and limitations |
| --- | --- |
| MP4 | Video; primarily tested with H.264. The extension alone does not guarantee codec support |
| PNG/JPEG/WebP/BMP | Stills default to three seconds. Transparent areas appear against black in output |
| WAV/MP3 | One project soundtrack. Initial PCM decoding and waveform generation can take time |

## 3. Make your first music video

### Start with images, videos and music

A standalone project can start with just a soundtrack and photos. You can also add videos. No Prep plan is required.

1. Create a folder for this project and put your song and media in it. Subfolders are fine. You can also start with an empty folder, add files later and click **Refresh**.
2. Choose **Open folder**, select that folder and grant read/write access. The header shows the folder name and **Standalone**.
3. In **Assets**, click **Use audio** for your song. Enable the asset types you want and click **Auto-place all** while the video track is empty. To spread photos across the song, turn off **Video** and **Upscaled**. To place individual shots, use **Place** or drag them to the timeline. An untimed still placed manually starts at three seconds.
4. Double-click a clip and choose a pan or zoom in **Effects** to animate an image. Use a fade at a boundary to blend adjacent shots.
5. Check the canvas and range under **Output**, then export the MP4. A stills-only project defaults to 1920×1080 at 24 fps. Choose a resolution for a portrait or square canvas.

**To resume**, wait for the saved status before closing, then open the same folder next time. Edits are saved automatically in `mv-clip-project.json` (format 11 by default, formats 12–14 with presets) at the root. Keep your media with it. Releases through v1.3.0 cannot open standalone projects.

**The first open determines the project type.** If the new folder contains a Prep `project.json`, the editor validates the plan and links to it. Multiple or invalid plans stop the open. The editor creates no Prep plan for standalone projects. Adding a plan later leaves a standalone edit independent. Removing the original plan from a linked edit does not convert it to standalone.

### Which folder to open for a Prep project

In this example the local `MV` folder and downloaded `renders` folder sit next to each other. Include `upscaled` only if needed. Extract downloaded ZIPs first.

```text
Afterglow/
├─ MV/
│  ├─ project.json
│  ├─ audio/Afterglow.wav
│  └─ upscaled/C002_T03_UP_WQHD_LTX25_Sunset.mp4
└─ renders/
   ├─ C001_T01_LTX25_Ridges.mp4
   ├─ C002_T01_LTX25_Sunset.mp4
   └─ C002_T02_LTX25_FIX_Sunset.mp4
```

**Open `Afterglow`** here. Opening `MV` would leave `renders` outside the selected folder. If everything is inside `MV`, you can open `MV` directly. **Reopen the same folder each time.**

### Place and export clips in a Prep project

1. Start with the local MV folder created by MV Clip Prep. Copy in `renders`, `upscaled` or individual MP4 files from Drive.
2. Open the MV folder or the parent containing both the MV folder and your downloads. Grant read/write access.
3. In **Assets**, choose **Video** for regular takes or **Upscaled** for processed takes. Keep **Audio** enabled and click **Auto-place all**. For C002 above, Video alone tries T02 first. Enabling both tries T03 first.
4. Click the main cut count to check for gaps in the list. Drag cut-ins onto the visual track. Play the preview and check that you hear the song and that it starts at the right moment. Double-click a clip for detailed adjustments.
5. Open boundary blocks between the video and audio tracks to set gap filling and transitions.
6. In **Output**, review the canvas and quality. Click **Check settings**, then **Export MP4**. Play the result in `exports/mv-clip-studio/`.
7. Wait for **Saved** before closing. Reopen the same project folder to resume.

![A 12-second timeline with four main cuts. Take T02 of C002 is selected and a fade is centered on the three-second boundary.](screens/workspace.en.png)

Screenshots show v1.5.1. Click any screenshot to open the full image. Use the browser’s Back button to return to the manual.

The full MV ends at the later of the visual end and the positioned soundtrack end. When music lasts longer, the last visible clip's final trimmed frame is held, with its color settings. When music ends sooner, the remaining visual duration is silent. Output also lets you export a selected interval.

## 4. Project folders, saving and recovery

### Folder contents

For a Prep project, the selected folder and its subfolders must contain one Prep `project.json`. Supported formats are `mv-colab-project/1` and `mv-colab-project/2`. Keep separate projects in separate folders. Store backups outside the folder you open.

**Opening a project saves the edit immediately.** The editor looks for `mv-clip-project.json` directly inside the selected folder. Opening a different level can create a new edit. If the timeline looks empty, reopen the folder containing your original `mv-clip-project.json` before making changes.

Files immediately inside `thumbnails`, `progress` and `stems` are ignored, regardless of case. For example, `stems/vocals.wav` is skipped and `stems/images/a.png` is included. Enable Image to use stills in `images`, `references`, `snapshot`, `snapshots` and `replacements`. App metadata and output directories, `.git` and `node_modules` are excluded.

| Path | Contents |
| --- | --- |
| `project.json` | Read-only plan for Prep projects, including when stored in a subfolder |
| `mv-clip-project.json` | Current edit at the selected root, including placements, trims, colors, effects, boundaries, audio offsets and output settings |
| `_mv-clip-studio/project.previous.json` | One previous valid save, replaced as saving continues |
| `snapshots/` | PNGs captured with the camera, available under Image |
| `exports/mv-clip-studio/` | Exported and upscaled MP4 files |
| Other locations | Original media and your working files |

The JSON does not contain your actual video or audio. Copy the **entire project folder, including media**, when backing up or moving to another PC. The app does not process or overwrite source media in place.

### Before switching versions

Two versions using edit format 8 can support different settings. You can finish a legacy project in its original app. To try a new build, work on a copy. Check the original plan, music, placements, color and transitions. Continue using the newer build for edits saved with it. For older Monochrome settings see chapter 7.

### Save and reopen

Edits autosave after a short delay. **Save project** or Ctrl/Cmd+S also saves. Check the saved status before closing. If saving fails, check folder permission and free space while the app is still open.

Choose the same folder to restore media and edits. The app supplies the last opened folder as the picker starting location, but browser settings or permissions may change that behavior.

Undo and Redo history resets when you reopen the folder or **successfully refresh the media list**. Undo a batch placement before using Refresh. Clearing browser data can remove your language and recent folder preferences. The project files stay on disk.

### Refreshing and relinking media

After adding files, click **Refresh**: the app does not continuously watch the folder. Changing the filters leaves files and timeline placements intact. Importing externally dropped media copies it into the project and uses a new name if necessary.

Moving, renaming or replacing a source file can make it missing or changed on reopening. Use the asset relink operation to select the corresponding file. Incompatible types or media properties may be rejected. For a new take, use a distinct filename and choose its placement explicitly.

Do not edit the same project in multiple tabs simultaneously. If the project JSON changes externally, the app reports a conflict rather than overwriting it unconditionally.

### Recovering a previous save

1. Close all app tabs using the project.
2. Copy the entire project folder to a backup location.
3. Keep the current `mv-clip-project.json` under a different name.
4. **Copy** `_mv-clip-studio/project.previous.json` to the project root and name the copy `mv-clip-project.json`.
5. Open the folder again and inspect the result.

This restores one previous edit only. It cannot recover lost media or the Prep plan. A modified global or clip preset uses format 14 even when switched off or at zero strength. Without fine adjustments, new looks, clip overrides (including None), and a global preset combined with disabled or excluded basic color require format 13. Compatible global presets use format 12. Standalone edits with no preset or override use format 11. Versions through v1.3.0 cannot open formats 11 or 12. In Prep projects without a preset, global color settings, disabling or excluding global color, hue, fine soft focus, zoom above 100%, fades through white or black, and Center open require format 10. Batch replacement and trimming alone do not require format 10. Versions through v1.2.0 cannot open it. With those controls at their defaults, the editor saves format 9 when clips have effects and format 8 otherwise. Versions through v1.1.1 cannot open format 9. MV Still Studio desktop databases and `.mvproj` files use a different format.

## 5. Workspace and playback

The preview is at the upper left. Assets, Global color, Presets, Title, Output and Upscale share the upper-right pane. Drag the divider to resize the panes. The browser remembers your preferred width. Below are the time ruler, two-row visual track, boundary strip and audio track.

Use **Image**, **Video**, **Upscaled** (**UP** in narrow panels) and **Audio** to filter the list. The editor automatically saves all four choices per project. They survive **Refresh** and reopening the folder, even if you turn all four off.

With no saved selection, **Audio** starts on. **Image** starts on for standalone projects and off for Prep projects. The editor selects **Upscaled** if it finds any usable upscaled video. Otherwise it selects **Video**. If you add upscaled clips later, turn on **Upscaled** to see them.

### Checking cuts and takes

In a Prep project, click the main cut count at the top to review the ID, section, label, planned timing, placed takes and available takes in Prep order. Click a take to reveal it in the media list. FIX marks face repair. FHD and WQHD identify upscaled versions.

![Cut list with T02 FIX placed for C002. The T01 button reveals an alternate take. KI01 is a manual cut-in.](screens/takes.en.png)

Select **Unplaced main cuts only** to see cuts without a usable placement. **No video** means no usable file was found. **Unplaced** means a take is available. Cut-ins do not count toward the main total. Click Refresh after adding videos or changing the Prep plan. Existing positions are preserved.

**Upscaled** shows MP4 files whose names contain `UP_FHD`, `UP_FHD2`, `UP_720P` or `UP_WQHD`, regardless of case. Folder names and resolution do not affect this filter. **Video** shows all other MP4 files.

To prioritize upscaled takes, run **Auto-place all** with only **Upscaled** enabled for video. Then enable **Video** too and run **Auto-place all** again to fill missing main cuts with regular takes. Existing placements stay in place.

Assets currently used in the timeline have desaturated, dimmer thumbnails and gray names. They remain reusable. Removing their last placement or clearing the selected soundtrack restores normal styling. The selected soundtrack's selection button is disabled until you clear it or select a different soundtrack.

Missing assets offer Relink and Remove entry. Remove entry removes the registration, all placements using that asset, and their related boundary settings. It also clears the soundtrack if that asset is selected. It does not delete files. Undo/Redo restores/removes the entry together with its placements; the removal survives saving and reopening. If the file later returns to the folder, Refresh discovers it as a new asset.

### Playback and clip selection

The preview buttons control playback, start, end and frame stepping. Stepping pauses playback and moves the playhead by one editing frame. Asset audition shows the original media. Use **Back to timeline** to see the edited composition.

**Preview quality during playback**

Use the menu below **Expand**, or next to it on narrow screens. The timeline, expanded player, clip, boundary and audio editors share this preference. It stays in this browser across projects.

| Setting | Playback behavior |
| --- | --- |
| Auto (default) | Fits the display, up to a 720p pixel count in the regular player or Full HD when expanded. |
| High | Keeps project resolution. Frames may drop if rendering cannot keep up. |
| Light | Favors a smaller image, up to a 540p pixel count. |

Auto and Light lower the resolution first, then reduce the drawing rate if the load persists. Quality returns gradually when there is headroom. **Reduced** indicates a smaller picture. During frame skipping the indicator shows the target rate, for example 12 or 8 fps for a 24 fps project at normal speed. Hover to see the rendering dimensions. Audio and timeline speed stay unchanged.

Color adjustments and transitions remain active. Pause or step to inspect detail and soft focus at project resolution. Snapshots and MP4 export always use full resolution.

**Expand the preview**

Click **Expand** or double-click the picture to fill the browser viewport. Both timeline and source previews support this mode. The six controls below the picture move to the start, step back, play or pause, step forward, move to the end and save a PNG.

Drag the seek bar to pause at a new position. Use Left or Right to find the exact frame and click the camera. Enlarging the preview leaves the PNG resolution unchanged. Press Escape, click **Back** or double-click the picture to return. A paused frame stays in place and active playback continues.

Click or drag on the ruler to select the clip shown at that time. The start, end and frame buttons also select the visible clip. Playback keeps your selection. Click a block directly to edit a clip hidden under another.

Use **◀◀ / ▶▶** (Alt + Left/Right) on the timeline to select the previous or next distinct visible clip and pause where that appearance begins. For an insert B inside a long clip A, the order is A → B → A. The second visit to A starts where B ends. Navigation leaves placements unchanged.

Selection switches to the incoming clip at the transition midpoint. Held frames belong to the clip supplying the still. Seeking into a black gap clears selection. Navigation skips black gaps and fully hidden clips.

Plus/minus and zoom controls zoom around the current playhead time. The horizontal scrollbar is above the ruler. Fit the whole timeline to review the overall structure.

### Display a title throughout the video

Open **Title** and turn on **Show throughout** to see the title in the main preview. This option starts off. The text defaults to the folder name for a standalone project or the `title` in `project.json`. Editing it leaves the original project name unchanged. An empty title hides the text.

| Setting | How to use it |
| --- | --- |
| From left X, From top Y | Place the top left of the lettering using percentages of the canvas width and height. The default is 4% from the left and 4% from the top. |
| Size and color | Set font size as a percentage of the shorter canvas edge. This is the height for landscape and the width for portrait. Click the swatch to choose a color. |
| Font name | Choose from the dropdown. The first three options are default sans serif, default serif and monospace. To use another local font, choose **Enter a font name** at the bottom and type in the field that appears below. Bold and italic can be used together. |
| Outline and shadow | Set the outer stroke width and the down-right shadow offset as percentages of the font size. Choose their colors independently. Zero turns either effect off. |

The default font size is **3% of the shorter edge**. This gives 15.36 px at 896 × 512, 32.4 px at Full HD and 43.2 px at WQHD. The default text is pale yellow (RGB 255, 255, 192) with a black outline at 6.25% of the font size and no shadow. The panel shows pixel equivalents for the current resolution.

Changing the resolution preserves these proportions. Older pixel settings are converted using the saved resolution. Text stays on one line and clips at the edges. Adjust its size and position using the preview.

The same 15 presets appear on every device. The editor works offline without requesting access to your installed font list. If the selected font or a character is unavailable, the browser substitutes a fallback. Projects save the font name only. Check the preview on the device that will export the video.

The title stays visible over transitions and black frames, in main preview snapshots and in partial exports. The source preview and isolated clip adjustments omit it. For an opening title only, see the title image example in chapter 9.

### Capture a still from the preview

Click the camera to save the frame you see as a project-resolution PNG. During reduced playback, the editor renders the same instant at full size while playback continues. Timeline snapshots include color adjustments, effects, transitions and titles. A source preview fits just the source into the project canvas. Pause and step for precise timing.

The PNG goes into `snapshots/` in the folder you opened. Repeated captures at the same time get numbered filenames. The editor enables Image and shows the new still in the media list. Drag it onto the timeline when needed. Capturing leaves existing edits unchanged.

Hover over controls for hints. A disabled control may require a project or clip selection, or completion of another operation.

## 6. Placing and trimming clips

### Auto-place all

**Arrange videos and stills in sequence.** Start with an empty video track in a standalone project. When no visible asset qualifies for timestamped placement, the editor places the filtered videos and stills back to back in filename order. Videos keep their full duration.

Click **▼** beside **Auto-place all** to choose how to time stills. The editor saves the choice and fixed duration with this project. Changing settings does not place anything. Click **Auto-place all** to run the batch.

![Auto-placement settings with Fit to soundtrack selected and a fixed duration of three seconds.](screens/placement.en.png)

| Method | Timing |
| --- | --- |
| Use fixed duration | Start at zero. Enter seconds per still, including decimals. The default is three seconds. Durations round to the nearest editing frame, with a minimum of one frame. |
| Fit to soundtrack | Start at the song’s start or zero, whichever is later. Subtract the total video duration from the available song time and divide the remaining frames evenly among stills. Hold the last frame for any fractional frame at the end. |

For example, place `A.png`, `B.png` and a ten-second `C.mp4` over a 20-second song. The three-second fixed setting gives 3, 3 and 10 seconds. Fitting to the soundtrack gives 5, 5 and 10 seconds.

- **Reset** restores three seconds per still. The initial choice is fixed duration when videos are visible and fitting to the song for stills alone with audio.
- If no soundtrack is set, enable **Audio** to include an available song in the batch. Without audio, the editor uses fixed duration and keeps your saved preference.
- If less than one frame per still remains, choose fixed duration for this batch only or cancel. Cancel leaves both the video and soundtrack tracks unchanged.
- The arrow is disabled for videos alone or when timestamped placements take priority. Existing clips prevent automatic placement of untimed media. One Undo reverses the whole batch including any soundtrack it added. See chapter 8 to retime adjoining stills.

**Timestamped assets and Prep projects.** When visible assets qualify for timed placement, their timestamps take priority and untimed videos and photos stay out of the batch. Prep projects also use the following rules.

Click **Auto-place all** beside **Refresh** to scan the filtered list once, from bottom to top. Only unused videos and stills with an enabled Auto-place button qualify. Enable Image to include stills. Assets already used on the timeline are skipped even if you moved the clip.

The list sorts by filename in ascending order, comparing numbers numerically. Only identical filenames are sorted by their paths relative to the project folder.

Names such as `C001_T02_LTX25_…mp4` identify cuts and takes. The batch uses at most one take per main cut even when their start times differ. T03 in FHD comes before T02 in WQHD. For the same take, WQHD comes before FHD. If a placement conflicts, the next candidate is tried.

If Audio is enabled and no soundtrack is set, Prep projects resolve `audio_id` to a path relative to the Prep file. Choose another track manually if the designated file is unavailable. In standalone projects and plans without a designation, the first usable track wins, with `vocals.wav` as a last resort. Selected music stays in place. One Undo reverses the batch including the soundtrack.

### Replace originals with upscaled videos or switch back

![Three placements can switch to 720P. C004 keeps its original because no matching video was found.](screens/replace.en.png)

1. Add the files to the project folder and click **Refresh**. Replacement searches the whole media list, including videos hidden by filters.
2. Click **Replace videos** on the timeline and select the direction. For upscaled video, use **Auto** to pick in reverse filename order, or choose WQHD, FHD2, FHD or 720P.
3. Check the proposed matches, skipped placements and resulting canvas, then click **Apply replacements**. An automatic canvas updates to reflect the new videos. A fixed canvas keeps its size. Undo reverts the entire batch in one step.

For example, `C001_T02_LTX25_Song_000_000-004_000.mp4` matches `C001_T02_UP_FHD2_LTX25_Song_000_000-004_000.mp4`. The editor ignores the upscale flag after the take and trailing download counters like ` (1)`. It matches the cut, take, generator, face repair marker, song name and timestamps. It skips ambiguous matches of the same type, different frame rates and replacements that cannot preserve the used interval or exact timing.

Each placement retains its own timing, trims, priority, grade, effects, audition range and boundaries. The soundtrack, still images and source files remain unchanged. For a different take, follow the next steps.

### Switching to another take

1. Click the main cut count, find C002 and click T01. This reveals the file in the asset list. The timeline stays as it was.
2. Select T02 on the timeline. Note any timing, trim or color settings you want to reuse. Press Delete to remove the placement. The MP4 stays on disk.
3. Click **Auto-place** for T01 or drag it to a different time. The new placement starts with its own settings. Review both boundaries and the timing against the soundtrack.

The video filename must begin with the matching cut ID and take number, such as `C002_T01_`, for the editor to count it toward the plan. Renaming a file can break that link even if its timestamp still works. Zero unplaced cuts means every main cut has a usable placement. Check gaps, visibility and audio separately.

### Add, move and remove

**Auto-place** prefers the filename timestamp and falls back to the planned main cut time relative to the soundtrack. Video keeps its actual duration. **Align to timestamp** uses the same rule. Cut-ins are manual even with a timestamp. **Place** appends to the end. Dragging snaps to zero and other clip edges. Hold Alt to disable snapping.

Auto-place is disabled if any clip already has the same full, untrimmed start on the editing frame grid, even if it is another asset or take with a different duration. Moving or deleting the existing clip frees that position. Manual drag placement remains available, subject to the usual limit of two overlapping full blocks.

Drag a block to move it. A drop that would overlap three full clip blocks is rejected. Trimmed and obscured portions still count toward this full-block overlap rule. The two rows display overlapping positions automatically.

Deleting a placement leaves its source file intact. Multiple placements of one asset have independent settings. To exchange positions, enable **Swap** and drag a clip onto another. Turn **Swap** off to resume moving clips normally.

**To start the timeline over**, click **Clear timeline** in the timeline toolbar and confirm. This removes all video, image and soundtrack placements, clip adjustments, audition ranges and boundary settings. Audio timing and sync return to zero and the export range resets to the full timeline. Your assets, source files, exported videos, title, resolution settings and quality settings are kept.

Undo restores the previous edit in one step. Do this before refreshing assets or reopening the folder, as either clears the history. To place clips again, check the asset filters and click **Auto-place all**.

### Full extent, trimming and visibility

A block represents the full source extent. Drag an edge handle to trim the head or tail while keeping that extent visible. Diagonal stripes mean manually trimmed; dots mean hidden by another clip. Moving or trimming does not ripple other clips automatically.

Still images normally start at three seconds and have adjustable duration. A timestamped still image uses the filename's start-to-end duration.

### Colab timestamped names

`song_029_000-058_000.mp4` starts at 29.000 seconds relative to the soundtrack. Numbered downloads such as `song_029_000-058_000 (1).mp4` and stills are supported.

Each time uses at least three digits for seconds and exactly three for milliseconds: `SSS_mmm`. End must be after start. Videos use their actual media duration; they are not stretched to the filename's end time. Check the notice if name and duration differ.

Placement is relative to the **current actual soundtrack start**, including its offset correction. A normal manual drop is not forced to the filename time. When several takes cover the same interval, choose which ones to place yourself.

Select a clip with a filename timestamp or a planned main cut time to show **Align to timestamp**. This moves its full start to the same soundtrack-relative time as Auto-place, preserving trims, color and an image's edited duration. Portions before zero are cropped. Placements entirely before zero, or creating three overlapping blocks, are rejected. You can Undo the change.

## 7. Clip adjustments and settings

### Lip-sync adjustment

Double-click a clip to open the dialog. The selected clip preview is on the left, Color and Effects tabs on the right, and the soundtrack waveform and placement below. Neighboring clips appear faintly with trimmed and hidden portions.

![Clip adjustments. The yellow I and O marks set the audition range. The handles on the video block control trimming. Color controls are at the upper right.](screens/adjust.en.png)

The timeline toolbar groups **Prefer this clip**, **Clip adjustments & settings**, **Align to timestamp**, and **Clear timeline** to the right of Swap. The adjustments button opens the same dialog.

This dialog auditions the **selected full clip**, regardless of trims or occlusion by other clips. Use the main or boundary preview to check the final composition.

The audition start and end appear beside **Waveform and clip**. Click or drag on the ruler to seek. The end button pauses on the last frame of the full clip. If you set a custom audition range, it pauses on the last frame of that range.

The **camera** saves the displayed frame with pending color adjustments and effects as a project-resolution PNG in `snapshots/`. The still remains in the media list even if you cancel the edits. Use the main preview to capture transitions.

The dialog and main timeline share a playhead. Seeking, stepping and playback move both. Closing with **Apply**, **Cancel** or **Escape** keeps the last position, up to the end of the MV. Crossing into another clip’s visible interval keeps the current clip open for editing.

Drag the clip over the waveform, edit its start time or use the one/five-frame placement adjustments. These move the full pre-trim start position. The frame buttons beside the preview move the playhead instead.

Drag the [ ] anchors in the video row to trim the head or tail. With an anchor focused, Left/Right adjusts that trim edge by one frame, or five with Shift. The full video origin stays fixed; stripes show removed portions. For still images, the anchors change the displayed interval and duration. Escape during dragging cancels just that drag. Apply commits position, trims, color and effects together as one undoable edit.

**Apply & previous** and **Apply & next** commit position, trims, color and effects. They use the playhead position at the moment you press the button and follow the same order as the main timeline. In A → B → A, seek from the second appearance of A back to the first and press **Apply & next** to open B. Playback stops where the destination clip becomes visible. A button is disabled when there is no destination or an edit is invalid, such as a three-way overlap.

**Cancel** discards only the current clip’s pending edits. After closing the dialog, use Undo to reverse earlier changes one at a time. Moving without making changes adds no undo step.

If the mouth opens later than the vocal, move the clip slightly earlier and compare. Repeat a short phrase, then confirm at normal speed. If every clip has the same mismatch, consider soundtrack-only correction instead.

### Audition range and speed

Drag the waveform/range handles to select a short interval. You can also enter times or use I/O to set its start/end. Enable looping to repeat it. Speeds are 1, 0.8, 0.7, 0.6 and 0.5×.

The range and loop preference are remembered per placement, including after reopening the dialog or saving and reopening the project. If the playhead is outside the saved range, opening the dialog keeps the current position. Pressing Play from there starts playback at the beginning of the range. Audition preferences remain even when you cancel.

### Color and flip

| Control | Effect |
| --- | --- |
| Saturation | −100 gives black and white, 0 retains the original color and +100 doubles saturation |
| Hue | Rotate the hue between −180° and +180° |
| Sepia | Adds a sepia tone |
| Fine soft focus | Soften small details such as strands of hair before applying the wider Soft filter |
| Soft | Softens the image |
| Temperature | −150 (cool) to 0 (original) to +150 (warm). Beyond ±100, reducing other channels can slightly darken the image. |
| Vignette | Darkens the edges |
| Brightness | Adjusts overall lightness |
| Gamma | Adjusts midtones while preserving black and white. −100 darkens, 0 leaves them unchanged and +100 brightens. |
| Contrast | Adjusts the difference between light and dark |
| Horizontal flip | Mirrors the image horizontally |

**Est. temp.** uses the same units as the Temperature slider. Negative values are cool, positive values are warm, and 0 means balanced red and blue. To match a reading of −80 to −50, increase the current setting by 30. Readings can exceed ±150.

- **Auto** looks for bright, evenly colored regions in each frame. When one color dominates the scene, use the eyedropper to choose a comparable area.
- **Eyedropper** pauses playback. Click an area that should be white or gray to sample an 11×11 pixel patch around the ring. Click again to move the sample. If you see `—`, avoid deep shadows and clipped highlights. Select **Auto**, play, seek, or step a frame to return to automatic measurement.

The reading adds the current Temperature setting to the source frame’s red–blue balance. It excludes other effects such as saturation, gamma and brightness. Sampling leaves color settings unchanged. The sample position is temporary.

This version cannot open edits containing the old Monochrome setting (`color.mono`). Open a copy in the original version. Note each Monochrome value, reset it to zero and save. If the copy has a matching Prep plan and opens in this version, use the negative value for Saturation. For example, use −40 for a former value of 40. If the old setting remains and prevents loading, continue in the original version.

Use **Show original** to preview without clip color, global color or effects. **Copy previous colors** loads individual colors, including horizontal flip, preset selection and strength, from the previous visible placement. In A → B → A, copying on the second appearance of A takes the colors from B. Click **Apply** to commit. Copying or resetting leaves trim, animation and basic global color inclusion unchanged.

### Global color

![Global color with Hue set to −10, Fine soft focus to 35 and Contrast to 10.](screens/global.en.png)

1. Open **Global color** in the upper right. Play or step between clips to check several shots. Horizontal flip is available only on individual clips.
2. **Show before** temporarily removes global corrections and inherited presets. Clip overrides remain visible. Toggling **Basic color** or using **Reset color** preserves your preset.
3. Uncheck **Use global basic color** to skip basic global corrections for this placement. Select **None** on the **Presets** tab to skip the preset as well. Click **Apply**. Other uses of the same source retain their settings.

Global color follows individual adjustments on each side of transitions and also affects held frames. It leaves temperature measurements and titles unchanged. Fine soft focus remains constant when Soft is animated. Clearing the timeline preserves global color and overall zoom. Snapshots capture the displayed comparison. MP4 export always uses the saved settings.

### Color presets

Use the **Presets** tab in the upper right for the project, or **Clip adjustments & settings → Presets** for a single placement. Both tabs offer 22 looks in six groups and describe the selected look. The editor applies individual adjustments, basic global corrections and one preset in that order. The global default is **None**.

![The Presets tab with Teal & Orange applied to the project and basic fine adjustments visible.](screens/presets.en.png)

- **Use global setting** follows the global look, strength and switch. This is the default for each placement.
- **None** skips the preset on this placement and preserves basic color.
- **Choose a look** to override the global preset. For example, apply Teal & Orange across the project and use Classic cinema just for a flashback. Turning off the clip preset keeps the global preset excluded. Choose **Use global setting** to restore the link.
- **Apply** commits clip edits together. **Reset color** in the **Color** tab resets individual adjustments and horizontal flip only. Click **Use global setting** in **Presets** to remove the override.

On the **Presets** tab in the upper right, green **GPU** indicates WebGL 2 processing and yellow **CPU** indicates software processing. The badge disappears when no preset is applied to the displayed picture, including during a before comparison or on excluded clips. It describes the preset only. Video decoding and MP4 encoding are independent.

| Group | Looks and uses |
| --- | --- |
| Film & photography | Kodacolor for warm skin, Agfacolor for teal shadows, Faded Showa print for reddish blacks, 1970s cinema for warm light and edge shading, Showa documentary for faded yellow-greens |
| Monochrome | Showa black-and-white TV for gentle contrast or Classic cinema for deep blacks and luminous faces |
| TV & video | VHS tape for lifted blacks, Heisei video for cool whites, Home CRT for vivid colors and Music show recording for magenta shadows |
| Cinema | Teal & Orange for warm skin over cool shadows, Bleach Bypass for stark contrast, Muted Cinema for quiet blue-grays |
| Mood | Pastel, Amber Hour, Moonlight, Neon Night, Summer Air and Rose Mist for different lighting moods |
| Special effects | Selective Red and Navy & Apricot. Red isolation can also affect skin tones and backgrounds. |

- **Strength** ranges from 0 (no effect) to 150. Selecting another preset restores the standard strength of 100.
- Uncheck **Color preset** to keep its look and strength while switching off the preset alone.
- In the upper-right **Presets** tab, select **None** or click **Clear preset** to clear the global preset. Basic color adjustments and clip overrides stay intact. You can undo or redo the change.
- Disabled presets and zero strength are saved too. See chapter 4 for compatibility.

These looks reproduce the color response of 11 MV Still Studio presets. They omit spatial blur, color bleed, glow, optical channel shifts and edge enhancement. The same color lookup table works without hardware WebGL 2 support, though high-resolution previews and exports can take longer.

### Fine adjustments

1. Choose a starting look on either **Presets** tab. To adapt an existing global look for one placement, click **Customize a copy of the global preset** in the clip dialog. Later changes to the global preset will no longer affect this placement.
2. Open **Fine adjustments**, choose a group and adjust sliders or enter values while watching the preview. Changed controls have green labels. **Modified** indicates a change in any group.
3. Global changes take effect immediately. Click **Apply** to keep clip changes. For built-in presets, **Reset details** restores all groups and preserves strength and the on/off setting. Choosing a different built-in preset replaces the values and sets strength to 100.

| Group | Controls |
| --- | --- |
| Basics | Tone strength, saturation, contrast, tone exponent, midtone lift and lens falloff. Exponents below 1 brighten midtones, and values above 1 darken them. |
| RGB grading | Choose shadows, midtones, highlights or a color range and adjust red, green and blue. You can also tint black and white points or set channel saturation. |
| Levels | Input and output black and white points, highlight gain and rolloff. |
| Tone curve | S-curve strength and range, highlight selection. |
| Color response | Standard, Print, Video or Gradient response, selective saturation, extra reds, film luminance and VHS color. |
| Color and light masks | Warm color protection, cool tint coverage and falloff area. |

For example, choose **Classic cinema** and lower **Tone strength** from 100 to restore a little color while keeping dark corners. Lower the main **Strength** to reduce both the color effect and falloff.

These details are saved with the project. Returning all customized global and clip presets to built-in settings allows the next save to use the earlier format required by the remaining settings.

### User presets

Both **Presets** tabs share a list. You can save a look from one clip and apply it to an entire project later.

1. **Save a look.** Choose a preset, adjust the details and strength, then click **Save preset…**. Select **New preset**, enter a unique name of 1–80 characters and click **Save**. If a clip follows the global preset, click **Customize a copy of the global preset** first.
2. **Apply a look.** Choose a name under **User presets** at the top of the preset list. The editor copies the saved details and strength and enables the preset. Basic color, effects and overall zoom remain separate. Click **Apply** to commit clip changes.
3. **Adjust or overwrite.** Edits affect the project alone. **Reset details** restores the registered details and strength. To change the saved look too, click **Save preset…**, verify the destination name and click **Overwrite**. Choose **New preset** to keep both versions.
4. **Rename or delete.** Click **Manage…**, choose an entry, edit its name and click **Rename**. To remove it, click **Delete…**, check the name and confirm with **Delete preset**.

**Library changes take effect immediately.** Canceling clip edits leaves saved presets in the list. Timeline Undo does not reverse library operations. Overwriting or deleting a preset leaves previously applied colors intact. When no entry matches, you can still edit the project settings as adjustments to the original built-in preset.

**Storage.** The list lives in IndexedDB for this browser profile and site origin. A hosted site, localhost, different ports and other browsers have separate lists. Clearing site data removes the list. Copying a project folder preserves the applied colors, so you can register them again in another browser.

### Transfer settings to another browser

Open **Settings** using the gear beside the manual at the top of the window. You can do this before opening a project. Changes to the language, preview quality and preview width (35–75%) take effect immediately and are saved in this browser. Dragging the divider also saves your preferred width. On smaller screens the preview adjusts to fit.

![Settings with both User presets and App preferences selected for transfer in a JSON file.](screens/settings.en.png)

1. **In the source browser**, select **User presets**, **App preferences** or both. Both are selected by default. Click **Export JSON** to download `MV-Clip-Studio-Web-settings.json`.
2. **In the destination browser**, open **Settings**, click **Import JSON…** and select the file. You can change the selection during review. Categories missing from the file are disabled.
3. **Review the changes.** The current and incoming preferences appear side by side. Presets with new names are added. Identical presets with matching names are skipped. If the same name has different settings, choose **Add with new name** (default), **Overwrite** or **Skip** for each conflict. You can edit suggested names such as “Sunset (2)”.
4. Click **Confirm import** to save, or **Cancel** to leave the library and preferences untouched. If another tab has changed a destination preset, cancel and select the file again to review the latest changes.

The file excludes media, project edits, project output settings and the most recent folder. Import keeps unrelated library entries. Project Undo cannot reverse a library overwrite. Colors already applied to a project stay intact.

### Animate a clip

![C002 fades in from black over 12 frames, restores color from monochrome and zooms from 100% to 115%.](screens/effects.en.png)

Open **Effects** in the upper right of **Clip adjustments & settings**. You can combine effects on videos and still images. For a slow reveal, set Brightness to Start, enter −100 and 24 frames, then select Zoom in. At 24 fps the picture fades in from black over one second while the zoom continues throughout the clip.

| Control | Values and examples |
|---|---|
| Brightness | −100 gives black, 0 shows the graded image and +100 gives white. Choose End and −100 to fade to black |
| Soft focus | 0 disables blur, 100 gives maximum blur. Choose Start and 100 to bring the picture into focus |
| Saturation | −100 gives monochrome, 0 retains the original saturation and +100 gives maximum saturation. Choose Full clip and go from −100 to 0 to gradually restore color |
| Camera | Zoom in or out, pan in four directions or choose Custom. Set zoom (100–400%) and X/Y positions for each end |

Start blends from the starting value to normal. End blends from normal to the ending value. Start + end combines both. Normal soft focus and saturation come from the Color tab. Full clip goes directly from the start to the end value.

- Click **Start** or **End** to check the first or last frame after trimming. Each end defaults to 12 frames. Short clips compress the durations proportionally. Extending the clip restores the requested lengths.
- Pan moves the crop. X runs from left to right and Y from top to bottom over the available travel. Both range from 0 to 100%, with 50% at the center. Increase zoom if there is no room to pan. Smooth slows down at both ends. Linear changes values at a constant rate.
- Colored strips on the clip show the effect intervals. Animation continues behind cut-ins. Transitions combine the two processed clips. Trimmed handles and held frames use the nearest endpoint values. Titles remain visible during fades.
- Click **Apply** to commit the edit. Affected clips show **FX** on the timeline. **Reset effects** clears animation on this placement and preserves its Color settings.

## 8. Boundary editing

**Ctrl+click a blue boundary** (Command+click on Mac) to remove any transition. Ctrl+click a boundary without a transition to add an 8-frame fade. For example, Ctrl+click the same boundary twice to replace a 12-frame wipe with an 8-frame fade. Each click is a separate undo step. Click normally to choose the type or duration.

Click a boundary block between the video and audio tracks. Inspect both clips, their trims, the gap/cut/overlap and the visible side. Trim either side here as well; changing from an overlap into a gap updates the mode and available settings.

Cut and overlap markers sit where the displayed clip actually changes. An overlap that favors the outgoing clip switches at its active end; one that favors the incoming clip switches at its active start. The marker does not span the entire overlap. Pairs with no visible switch have no marker; select a clip and use Prefer this clip to change its visibility. The dialog shows the overlap interval separately from the switch / transition center.

Zoom and pan the displayed interval. Only the relevant pair is displayed even when the view expands. Playback and loop use **the entire currently visible interval**; there is no separate audition range as in the clip dialog.

### Drag a cut between stills

Hover over the marker in the boundary row between two touching stills. When the horizontal resize cursor appears, drag left or right. Use the vertical guide to line up the cut with the waveform. Check the cut time and both durations, then release to apply or press Esc to cancel. A single click opens the boundary editor. Ctrl+click adds a fade or removes a transition.

Moving a cut two seconds to the right between two five-second photos makes them seven and three seconds long. The outer edges and soundtrack stay fixed. The transition moves with the cut and keeps its type and frame count. Pans and zooms follow the new durations. The drag stops before another shot or transition would conflict, leaving at least one frame per image. Video, gaps, overlaps and insert entry or exit points are excluded.

Each drag is a single Undo or Redo step. The editor automatically saves the new durations and transitions.

### Trim at the playhead

![An eight-frame Center open transition at 9 seconds. The buttons below the video tracks trim at the playhead.](screens/boundary.en.png)

In the boundary editor, seek to a frame and click **Switch here** to end the outgoing clip and start the incoming clip at that frame. For example, with an overlap from 2 to 3 seconds, switching at 2.5 seconds trims half a second from each clip. The underlying videos stay in sync. Use **End previous here** or **Start next here** to change only one side.

You can close a gap left by trimming if both sources reach the chosen frame. If either side cannot reach it or another transition conflicts, both trims stay unchanged. In an A–B–A cut-in, only B’s start or end moves, keeping A intact. Review the preview and click **Apply**.

### Priority and gaps

Choose which clip is visible during an overlap. By default a gap holds the preceding clip's last frame after trimming. You may instead choose the following clip's first frame after trimming, or black. Empty time before the first clip is black.

You can place a short B inside a long A for A–B–A, or adjacent B and C for A–B–C–A, without splitting A. Edit each actual visible switch. B and C cannot overlap while both are inside A, because that would create three overlapping full blocks.

### Transitions

**Fade through white** and **Fade through black** take the outgoing picture to a solid color before revealing the incoming picture. **Center open** reveals the next picture from the middle toward the left and right edges. The title stays on top.

You can also choose a fade, wipes left-to-right/right-to-left/bottom-to-top/top-to-bottom, and blur fade. The default length is eight editing frames, approximately 0.333 seconds at 24 editing fps. Changing export fps does not change that duration in seconds.

A transition is centered on the actual visible switch, or the midpoint of a gap. Its center follows changes to the switch caused by trimming. During the transition it uses available original video even outside manual trims. Where source time is unavailable, it holds the first or last source frame.

For a gap longer than its transition, the region before the effect holds the preceding clip's tail and the region after it holds the following clip's head. A transition may not overlap another transition or unrelated visible clip. Shorten the effect or adjust placement when validation rejects it.

Apply commits trims and boundary settings. They are included in save/restore, Undo/Redo, preview and MP4 export.

The editor may remove a transition on open if there is no visible switch, the span conflicts with another effect or it extends beyond the video. Review the affected boundaries if the app reports removed transitions. Placements, trims and colors remain intact.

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

New projects use **Auto (largest timeline video)**. The canvas follows the timeline video with the most pixels (width × height) among those matching the project shape. Standalone projects use landscape. Prep projects use the planned shape (landscape, portrait or square). Still images, unused assets and unavailable videos are excluded. Asset filters have no effect.

For example, placing both 1440×1440 and 1920×1920 videos in a square project sets the canvas to 1920×1920. Removing the larger video returns it to 1440×1440. With no matching video, standalone projects use 1920×1080. Prep projects with no matching video use 896×512 for landscape, 512×896 for portrait or 640×640 for square. Editing starts at 24 fps.

To lock the resolution, choose a preset or enter a width and height and click **Apply**. The base video generation presets are 896×512 (landscape), 512×896 (portrait) and 640×640 (square). Other options include square 1440×1440 and 1920×1920, landscape WQHD (2560×1440) and portrait WQHD (1440×2560). Choose **Auto** to recalculate from the current timeline. Projects remember this choice. Projects saved before Auto was available keep their saved resolution as a fixed size.

For sizes outside the list, such as 4K (3840×2160), select **Custom**. Clear **Keep aspect ratio** to change the canvas proportions. Enter even dimensions, click **Apply** and check the framing in the preview.

Contain fits the entire source with black bars. Cover fills the canvas and crops the excess around the center. A placement-specific framing override takes precedence if set.

**Overall zoom** ranges from 100 to 110% in 0.1% steps. Try **102%** to crop thin embedded bars, then **Show at 100%** to compare faces or text near the edges. All videos and stills enlarge around the center. Titles and output dimensions stay fixed. Any value above 100% requires video re-encoding.

### Encoding options

| Option | Meaning |
| --- | --- |
| Automatic | Attempts video stream copy for compatible, contiguous, unprocessed clips; otherwise re-encodes |
| Re-encode | Always renders and encodes with the selected quality settings |
| Output fps | Project rate or a listed rate from 23.976 to 60; separate from the editing frame step |
| CQP | 0–51, default 20. Lower generally improves quality and increases size; not a fixed bitrate |
| VBR/CBR | Specify a target in Mbps; availability depends on the encoder |
| Audio | AAC 128/192/256/320 kbps; default 192 kbps |

Visible titles, individual or global color, overall zoom above 100%, effects, stills, transitions, held-frame gaps/tails, resizing and partial video intervals require re-encoding. CQP and bitrate controls do not change copied video. Read the indicated processing mode and reason. Stream copy preserves compressed video data.

The selected soundtrack is positioned, cut to the export interval and AAC-encoded. Embedded clip audio is ignored. Audio is cut or padded with silence to the output duration; frame and AAC packet boundaries can cause a small difference at the end.

The default filename prefix is the soundtrack filename without its extension, falling back to MV without a usable name. Unsupported characters are replaced and long names are shortened. Manually edited prefixes are kept when changing the soundtrack. An MV prefix from older versions switches to the soundtrack name. To keep MV fixed, enter it again after selecting a soundtrack. Previously saved audio bitrate settings are preserved.

### Export and review

**Test a few seconds first.** Export a custom interval around a transition to check the rendered motion if playback stutters. The interval is saved with your edit. Return to **Full** and verify the duration before the final export.

1. Check export range, filename, canvas, fps, quality and audio.
2. Validate settings to check support on this device.
3. Export MP4 and wait for completion.
4. Open the result in `exports/mv-clip-studio/` with a video player and check the beginning, end, lip-sync and boundaries.

Results use a new timestamped name and do not overwrite input media. Cancel removes incomplete output for that operation. Avoid force-closing the browser while exporting.

## 11. Upscaling a finished video

The **Upscaled** filter in Assets shows processed source clips. **Upscale** enlarges a finished MP4. Click **Choose video** or **Use last exported MV** in the same session. This tool also works without opening a project.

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
| Expanded preview | Left/Right | Pause and step one frame backward/forward |
| Expanded preview | Escape | Return to normal size and keep playback state and position |
| Selected clip | Left/Right | Move placement one editing frame |
| Main editor | Alt+Left/Right | Jump to and select the previous/next visible clip |
| Selected clip | Delete | Remove placement |
| Focused ruler | Left/Right; Shift+Left/Right | Seek one frame; one second |
| Focused ruler | Home/End | Timeline start/end |
| Dragging | Alt, Escape | Disable snap, cancel drag |
| Clip dialog | Left/Right; Shift+Left/Right | Move placement one/five frames |
| Clip dialog | I/O | Set audition start/end |
| Dialog | Escape | Cancel and close |

While editing a dialog draft, use Cancel instead of main-editor Undo. After Apply, use Undo in the main editor.

## 13. Troubleshooting

| Problem | What to check |
| --- | --- |
| Cannot open a folder | Desktop Windows Chrome/Edge, read/write permission and extraction of the entire ZIP |
| Missing or multiple Prep plans in a linked project | Extract the ZIP and select a folder containing exactly one Prep plan. For older projects use v1.0.6 |
| Cannot read the plan | Check the original Prep file, supported format, cut times, relative media paths and file size (up to 2 MiB) |
| Project ID mismatch | Restore the original matching plan and edit files. Avoid manually changing the ID |
| Timeline appears empty | Reopen the folder directly containing your `mv-clip-project.json`. See chapter 4 for recovery |
| New assets missing | Check the extracted files and filters, then click Refresh. Files directly inside `stems` are ignored. Upscaled takes are identified by filename |
| Auto-place all disabled | Check filters and the cut list. Used assets, occupied starts, placed main cuts and cut-ins are skipped. Relink missing placements or remove their entries first |
| No soundtrack or silent export | Enable Audio, check the designated path in the cut list and click Use audio on the correct file if needed. Clip audio is ignored |
| Exported MP4 too short | Switch the test interval back to Full in Output |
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
