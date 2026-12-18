# StayBooked video ad

A 19.6 second motion ad in the house style: dark UI, tan and cream accents, DM Serif Display captions, softly glowing captions, modelled on the reference video. It opens on a frustrated AI voice (Kokoro, voice af_bella, natural pitch, cleaned up with a high-pass, a presence lift and light compression) saying "Why don't we get any leads?! Nothing. Works!" over a dashboard showing 0 leads while the ad spend (in brand tan) climbs with the camera swinging in on it. The camera keeps moving throughout: whip pans between scenes, punch-ins on the beat, handheld drift and white flashes on the big hits. Then, fast: the camera dives through the Meta, Google and Instagram logos in turn, each into its own results timeline (example numbers), then we reply within minutes, the job lands on the calendar. It ends on the SBM logo, "We don't chase leads. We book them." and a Book a free strategy call button.

## Files

| File | Size | Use it for |
|------|------|-----------|
| `staybooked-ad-9x16.mp4` | 1080x1920 | Instagram and Facebook Reels and Stories, YouTube Shorts, Google Demand Gen and Performance Max (vertical) |
| `staybooked-ad-1x1.mp4` | 1080x1080 | Instagram and Facebook feed, Google Demand Gen (square) |
| `staybooked-ad-16x9.mp4` | 1920x1080 | YouTube in-stream, Google Video and Performance Max (landscape) |

All three are H.264, 30 fps, AAC stereo audio, 19.6 seconds. Frames are rendered at 2x and scaled down for clean edges, with a light film grain added after scaling (it also stops banding in the dark gradients), encoded at CRF 15 (about 8 Mbps, under the 30 Mbps cap the platforms re-compress above). The Instagram, Meta and Google glyphs use the vector paths from Simple Icons (CC0), so their shapes match the real marks. The 9:16 cut keeps captions and key UI clear of the Reels top and bottom overlays. Every line is on screen as a caption, so the ad still works with the sound off.

## Timeline

Every scene after the hook is six beats long (2.73s), so the cuts, dives and milestones all fall on the music. Each logo flies in, floats on its own loop for a moment, settles and the camera dives through it on the second beat; the panels arrive already moving.

| Time | Scene | On screen |
|------|-------|-----------|
| 0:00 | Live-action opening generated with Higgsfield (a frustrated business owner at her laptop at night), lip-synced to the voice line, punches in and blurs into the Meta logo | "Why don't we get any leads?!" / "Nothing. Works!" (spoken and captioned) |
| 0:03 | Glossy 3D Meta logo (bevelled edges, raised glyph, a light sweep that follows its rotation, soft brand-color glow) flies in and floats, the camera dives through it into a Meta ads results panel: leads, cost per lead and booked jobs count up, timeline milestones on the beats | Meta ads that bring leads. |
| 0:06 | Same for Google: star rating, reviews and calls from Search ads | Google reviews and search ads. |
| 0:08 | Same for Instagram: Reel views, DMs and booked jobs | Instagram Reels that book jobs. |
| 0:11 | Text thread, reply typed and sent, "Replied in 0:47" | We reply within minutes. |
| 0:14 | Calendar, booking dropped into Tue 10 AM, annotations draw in | And book them on your calendar. |
| 0:16 | Tan end card on the music drop: logo, tagline, Book a free strategy call, staybookedmarketing.com | |

Audio is the voice line, a music bed (ducked under the voice) and sound effects (typing, clicks, the booking chime, plus beeps from a free SFX pack the client supplied, kept out of git as `source/sfx_*.wav`; and a whoosh into every scene change, built as `sfx_whoosh.wav` to match the swell in the first reference video, since neither reference has a whoosh that can be cut out clean of the music). The music is taken from a second reference video and plays straight through from 10.55s in, so its drop lands on the end card; it stops at 29.45s, before that video's TikTok outro. The typing uses keystrokes cut from the first reference video, and every caption after the voice lines types in with keystrokes, plus a keystroke on each timeline milestone. Neither the music nor the keystroke samples are kept in git (`source/keys.wav`, `source/keys.json`, `source/music.wav`). Build the mixed track with `python3 audio.py audio_cues.json soundtrack.wav music.wav 10.551 29.45`.

The campaign numbers, the Meta results timeline (labelled "Example campaign" on screen), the $1,240 ad spend, "Coastal Air", "Sarah M." and the 0:47 reply time are illustrative demo data, not client results.

## Higgsfield opening and Blender logos

- **Opening shot:** generated with Higgsfield (default video model, 9:16 request, came back as a sideways 16:9 shot and was turned upright), trimmed to 3.05s, then lip-synced with Higgsfield's Sync model to the Bella voice line. Its frames are read from `../hf/hook_frames/NNNN.jpg` with `../hf/hook_info.js` (frame count and fps); without them the page falls back to the animated dashboard. The clip fills the screen in every format (centered crop for 9:16 and 1:1).
- **3D logos:** rendered in Blender (Cycles, `pip install bpy`) by `source/blender/tiles.py`, one transparent PNG per video frame. `source/dump_tp.js` exports each logo's position, scale and rotation per frame from `ad.html` into `tp.json`, so Blender follows the page's own fly-in, float and dive exactly. The Blender camera matches the page's 2400px CSS perspective and covers 3000x3000 page units, so the dive fills the screen in every format. The page keeps only the CSS glow and draws the Blender frame on top (`window.BLENDER`).

```
node source/dump_tp.js                                           # writes blend/tp.json
python source/blender/tiles.py -- tp.json frames3 3000 64        # about 35s a frame on CPU, 87 frames
```

With Blender installed (Windows PowerShell, from `marketing-videos/source/blender`; `tp.json` is committed there):

```
$env:BL_GPU=1
& "C:\Program Files\Blender Foundation\Blender 4.5\blender.exe" -b -P tiles.py -- tp.json frames3 3000 64
```

Change the Blender folder to the installed version. Frames land in `frames3`; copy them to `blend/frames3` next to the page's `v/` folder before rendering the video.

## Beat sync

The music runs at about 132 BPM (0.455s a beat). Starting it 10.55s into the track puts its drop on the logo at 16.71s. Each platform scene dives through its logo on the second beat and lights its three milestones on beats three, four and five; the reply is sent and the booking drops on the beat. The music bed is compressed so the quiet stretches between hits stay up, and ducked a little under the voice.

## Ad copy to pair with it

**Meta (Instagram and Facebook)**
- Primary text: Getting clicks but no customers? Most leads go cold before anyone answers them. We run your ads, reply to every lead within minutes, and book them straight onto your calendar.
- Headline: We don't chase leads. We book them.
- Description: Founded by Stanford graduates
- Call to action button: Book Now (or Learn More)

**Google (YouTube, Demand Gen, Performance Max)**
- Headlines (30 chars max): We Book Your Leads For You / Ads That Fill Your Calendar / Reply To Every Lead Fast / Book a Free Strategy Call
- Long headline: We run your ads, reply to every lead and book them on your calendar
- Descriptions (90 chars max): We run your ads and reply to every new lead within minutes. / Founded by Stanford graduates. Book a free strategy call today.
- Call to action: Book now

## Editing and re-rendering

The video is generated from code in `source/`:

- `ad.html`: the whole animation. Captions are in `CAPS`, each scene is a `renderS*` function, and the timeline is in seconds. Open it in a browser with `?w=1080&h=1920&t=14` to see any frame.
- `render.js`: renders frames with Playwright and pipes them to ffmpeg. Set `SS=2` to render at 2x and scale down (sharper, slower).
- `prep_vo.py`: trims the two voice lines, writes `vo_q1.wav`, `vo_q2.wav` and `vo_env.js` (line timings that drive the caption reveal). Generate the lines first with Kokoro (`pip install kokoro-onnx`, model files from the kokoro-onnx GitHub releases), saved as `<voice>_q1.wav` / `<voice>_q2.wav`, then run `python3 prep_vo.py am_michaelG 0.3 1.95 1.06` (both lines generated at speed 1.1 from "Why don't we get any leads?!" and "Nothing. Works!").
- `audio.py`: builds the sound effects track at the cue times `ad.html` exports. It needs `keys.wav` and `keys.json` (the keystroke samples) next to it.

```
cd marketing-videos/source
npm i playwright @fontsource/dm-sans @fontsource/dm-serif-display
SS=2 node render.js 1080 1920 raw_9x16.mp4        # also: 1080 1080, 1920 1080
python3 audio.py audio_cues.json soundtrack.wav music.wav 10.551 29.45
ffmpeg -i raw_9x16.mp4 -i soundtrack.wav -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 192k -shortest -movflags +faststart ../staybooked-ad-9x16.mp4
```

`audio.py` needs numpy. `render_all.sh W H tag` does the whole job for one format: two parallel workers write 2x JPEG frames (resumable if stopped), then ffmpeg scales them down, adds the grain and the soundtrack and encodes at CRF 15 (about 8 Mbps). One format takes about 6 minutes.
