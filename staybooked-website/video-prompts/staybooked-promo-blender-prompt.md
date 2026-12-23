# Build a 30-second StayBooked promo video in Blender

You are working on my Windows PC in PowerShell. Blender is installed. Your job is to build, render and export a finished 30-second promo video for my company, **Stay Booked Marketing** (staybookedmarketing.com), using Blender driven by Python scripts you write and run with `blender --background --python`. Do all the work yourself: write the scripts, run them, look at test frames, fix what looks wrong, and render the final file. Only stop to ask me if something blocks you (for example, you cannot find Blender).

## 0. Setup (do this first)

1. Make a working folder: `C:\StayBookedVideo` with subfolders `scripts`, `ui`, `renders`, `audio`, `final`.
2. Find Blender. Try `blender --version`. If that fails, look in `C:\Program Files\Blender Foundation\` for the newest `Blender *\blender.exe` and use its full path. Print the version you found. Use Blender 4.2 or newer if available.
3. Check for `ffmpeg` (`ffmpeg -version`). If missing, install it with `winget install --id Gyan.FFmpeg -e` and reopen the path, or tell me.
4. Check for Python 3 with Pillow (`python -c "import PIL"`). If Pillow is missing, `pip install pillow`. You will use it to draw the UI screens as PNG textures.
5. Fonts: download **DM Serif Display** and **DM Sans** from Google Fonts (github.com/google/fonts, `ofl/dmserifdisplay` and `ofl/dmsans`) into `C:\StayBookedVideo\fonts`. Use them for every piece of text, in both the PNG UI screens and any Blender text objects.
6. Logo: I will drop my logo at `C:\StayBookedVideo\logo.png` (a 1024x1024 PNG). If it is not there, ask me for it before rendering the end card. If it has a solid background, key it out with Pillow so it sits cleanly on the end card.

## 1. The reference video (what we are copying the style of)

I saw a 42-second launch ad for an AI trading assistant. Copy its **structure, camera language and pacing**, not its content, product names or logos. Here is the shot breakdown:

| Time | Shot |
|------|------|
| 0 to 2s | Extreme close-up of a glossy white 3D mouse cursor rushing out of a dark tunnel of blurred red and green light streaks. Heavy motion blur, shallow depth of field. |
| 2 to 4s | The app window, tilted about 20 degrees in 3D, floats in front of a backdrop of curved, glossy black and white sculpted fins (like a fan of ribbons). Camera slowly dollies in. A cursor clicks into the chat box. |
| 4 to 6s | Macro close-up of a model-picker dropdown. Cursor hovers and picks the top option. Background UI is out of focus. |
| 6 to 8s | Very close, low-angle shot of the chat input. Text types out letter by letter. Strong depth of field so only the typed line is sharp. |
| 8 to 11s | The AI answer appears: a clean table ("Today's watchlist") with coloured status dots, then a highlighted "favourite" item with a star. Camera drifts slowly across it. |
| 11 to 13s | Back to the input. A follow-up message types out, a loading spinner turns. |
| 13 to 16s | Cut to the main workspace (a price chart). A thin orange dashed vertical line draws itself down the screen. Camera pulls back to show the whole screen at a slight angle. |
| 16 to 28s | The star of the video: a glowing cyan **AI cursor with a name-tag pill** (like a multiplayer cursor) moves around on its own and annotates the screen. Each annotation draws on (lines extend, labels pop in with a small scale bounce): "Double top", "Support line", "BOS", value boxes. A small voice-note recorder chip (waveform + timer counting 0:01, 0:03, 0:05...) sits in the bottom-left corner the whole time, as if the user is talking to the AI. Camera follows the AI cursor with smooth, slightly floaty moves and occasional focus pulls. |
| 28 to 31s | Everything goes soft and blurs out; the camera pulls back to the empty chat screen; a lone cursor fades on black. |
| 31 to 36s | End card: logo mark centred, big product line under it, small line "Now available in ..." under that. Dark gradient background with two slow diagonal light streaks in the corners. |

Feel: premium, calm, Apple-keynote-like. Slow eased camera moves (never linear), lots of depth of field, motion blur on fast moves, subtle glow on interactive elements, no clutter. Music is a modern, minimal electronic bed that builds into the end card.

## 2. Our version: the story

Same structure, but the AI cursor is **StayBooked's AI booking assistant** doing what our service actually does:

1. A lead comes in (ad click, form, call or text) and lands in one place.
2. Our AI texts them back within minutes, day or night.
3. It asks the business's qualifying questions.
4. Qualified leads get booked onto the business's real calendar.
5. The owner gets a short summary of the conversation.

Example business for the demo: **a home-services company (HVAC)** called "Summit Heating & Air" (made-up, use only this name). All names, numbers and messages on screen are illustrative sample data.

### Shot list for our video (30 seconds, 30 fps = 900 frames)

| Frames | Time | Shot |
|--------|------|------|
| 0 to 60 | 0 to 2s | The 3D cursor rushes out of a tunnel of light streaks, but the streaks are **warm gold (#CFB48E) and bronze (#82683F)** on near-black ink (#141414). |
| 60 to 120 | 2 to 4s | The StayBooked dashboard window, tilted in 3D, floats in front of sculpted **cream and ink** ribbon fins. Left sidebar: "Inbox", "Conversations", "Calendar", "Reports". Main area: an empty chat panel headed "What should we work on?". Cursor clicks the chat box. |
| 120 to 180 | 4 to 6s | Macro: a dropdown labelled "Assistant" with options "StayBooked AI" (tagged NEW, selected), "Manual replies", "After-hours only". Cursor picks "StayBooked AI". |
| 180 to 240 | 6 to 8s | Macro low-angle on the input. Types: **"Show me today's new leads"** |
| 240 to 330 | 8 to 11s | AI answer appears as a table titled **"Today's leads"**, columns Name / Source / Status / Reply time. Rows: `Sarah M.` / Google Ads / 🟢 Qualified / 47 sec; `David R.` / Facebook / 🟢 Qualified / 1 min; `Lena K.` / Website form / 🟡 Asking questions / 2 min; `Marcus T.` / Missed call / 🟢 Qualified / 58 sec. Under it: **"1. Sarah M.: AC not cooling ⭐"** and a line "Wants a tech this week. Homeowner. Within service area." |
| 330 to 390 | 11 to 13s | Input types: **"Book Sarah for Thursday."** Spinner turns. |
| 390 to 480 | 13 to 16s | Cut to a week-view calendar (Mon to Fri, 8am to 5pm grid, a few existing grey appointments). A thin bronze dashed vertical line draws down Thursday. Camera pulls back to show the whole calendar at an angle. |
| 480 to 840 | 16 to 28s | The **AI cursor with a pill tag reading "StayBooked"** (gold glow instead of cyan) moves on its own: it drags a card "Sarah M. · AC repair" into Thursday 2:00 PM, the card snaps in with a bounce, then annotations draw on one by one: a callout **"Replied in 47 sec"**, a tag **"Qualified"**, a check **"Confirmation sent"**, a tag **"Reminder: Wed 6pm"**, and finally a small summary card slides in: **"Summary: AC not cooling since Monday. 2-story home. Prefers afternoons."** Bottom-left the whole time: the voice-note chip with waveform and a timer counting up from 0:01. Camera follows the AI cursor with eased moves and focus pulls, exactly like the reference. |
| 840 to 900 | 28 to 30s | Blur out, pull back, fade to the end card. |
| + 150 frames | 30 to 35s | **End card.** Background: deep ink (#141414) to warm black gradient with two slow diagonal gold light streaks in the corners. Centred: my logo. Under it in DM Serif Display, large, cream (#F7F4EE): **"We don't chase leads. We book them."** Under that in DM Sans, small, gold (#CFB48E): **"Stay Booked Marketing · staybookedmarketing.com"**. Hold for at least 3 seconds. |

Total: 35 seconds (1050 frames).

## 3. Brand rules (follow exactly)

- Colours: ink `#141414`, paper/cream `#F7F4EE`, cream 2 `#F0EBE0`, sand `#EBE5D8`, gold `#CFB48E`, bronze `#82683F`, muted text `#4A463F`, line grey `#D8D0BE`. Green status dot `#3E8E5A`, yellow `#D9A93B`.
- The app UI screens are **light**: cream paper backgrounds, ink text, gold and bronze accents, thin `#D8D0BE` borders, rounded 14px corners, soft shadows. The 3D environment around them (tunnel, fins, end card) is **dark ink** so the light UI glows against it. This contrast replaces the all-dark look of the reference.
- Fonts: headlines DM Serif Display, everything else DM Sans.
- Copy rules: **no em dashes anywhere on screen**, nothing that sounds AI-generated or hypey. Do not use the words "revolutionary", "game-changing", "unlock", "supercharge".
- Do not show any real company names, logos, or trading charts from the reference. Do not use the TikTok watermark or outro.

## 4. How to build it (technical plan)

1. **UI screens as textures.** Write `scripts/make_ui.py` (plain Python + Pillow) that draws every UI state as a 2x-resolution PNG (e.g. 3840x2160 for the full dashboard) into `ui/`: dashboard empty, dropdown open, each typing step (one PNG per character, or render the text animation in Blender with a text object and a reveal driver; pick whichever looks cleaner), the leads table, the calendar, each annotation as a separate transparent PNG layer so it can animate independently.
2. **Blender scene.** Write `scripts/build_scene.py` that builds everything from scratch in an empty file and saves `StayBookedPromo.blend`:
   - Render engine: **Eevee** (Blender 4.2+ "EEVEE Next") with bloom/glow, motion blur on, ambient occlusion on. 30 fps.
   - UI screens on planes with emission-based materials (so they look like lit screens), stacked layers slightly offset in Z for parallax.
   - The light tunnel: a long curved tube or array of thin emissive strips in gold and bronze, camera flies out of it.
   - The ribbon fins: 30 to 50 curved, bevelled thin slabs arranged radially, glossy dark and cream materials (Principled BSDF, low roughness), lit with a large soft area light and a rim light.
   - The cursors: model the arrow cursor as a bevelled 3D mesh (white glossy for the user cursor; gold emissive with a rounded-pill name tag for the AI cursor).
   - Camera: one camera, animated with keyframes using Bezier ease in/out (set every keyframe's interpolation to BEZIER with auto-clamped handles, no linear moves). Depth of field ON with the focus object set to an empty you animate, so you can do focus pulls. Aperture around f/1.4 to f/2.8 for the macro shots.
   - Animate annotations: lines grow with a geometry/shape-key or a mask; labels scale from 0.85 to 1.05 to 1.0 with overshoot.
   - Use cuts (multiple cameras switched with markers, or keyframed camera jumps) where the reference cuts.
3. **Test before the full render.** Render single test stills at frames 30, 150, 210, 300, 450, 600, 750, 950 at 50% resolution into `renders/test/`. Open each PNG and check it yourself: text readable, no em dashes, brand colours right, nothing clipped, nothing ugly. Fix and re-render until all 8 look premium. Then show me the list of test images.
4. **Final render.** Render the PNG sequence to `renders/frames/`. Settings: **1080x1920 (9:16 vertical)** for TikTok/Reels/Shorts as the main version, 30 fps. Keep render time reasonable (Eevee, 32 to 64 samples). If it will take more than about 45 minutes, tell me the estimate first.
   - Then make a second **1920x1080 (16:9)** version by switching resolution and camera framing, into `renders/frames_16x9/`.
5. **Music and sound.** Generate a simple original background track yourself (no copyrighted music): a minimal electronic pad + soft pulse that builds into the end card, made in Python (numpy + `wave`) or ffmpeg's audio synth filters, saved to `audio/music.wav`. Add subtle UI sounds: soft tick for each typed letter, a soft click for cursor clicks, a gentle "pop" when the booking card snaps in, and a low whoosh at the start. Mix music around -18 LUFS with effects slightly above it.
6. **Assemble with ffmpeg** into `final/StayBooked_Promo_9x16.mp4` and `final/StayBooked_Promo_16x9.mp4`: H.264, `-crf 18`, `-pix_fmt yuv420p`, AAC 192k audio, `-movflags +faststart`.
7. **Report back**: the full paths of both MP4s, the total render time, and anything you would improve in a second pass.

## 5. Quality bar

It should look like a high-end SaaS launch film, not a template. If a shot looks flat, add depth: more depth of field, a rim light, a slight camera roll, parallax between UI layers. Every move eases. Every annotation animates in. Nothing pops on without motion. The StayBooked AI cursor should feel like a calm, competent assistant doing the work for the business owner.
