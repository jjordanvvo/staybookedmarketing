# StayBooked video ad

An 18.5 second motion ad in the house style: dark UI, tan and cream accents, DM Serif Display captions, a chrome outline 3D cursor with motion blur, modelled on the reference video. It opens on a frustrated AI voice (Kokoro, voice am_michael, sped up and pitched up a touch) saying "Ugh! Why don't we get any leads?! Nothing. Works!" over a dashboard showing 0 leads while the ad spend (in brand tan) climbs, with 3D Instagram, Meta and Google tiles floating around it. The camera keeps moving throughout: whip pans between scenes, punch-ins on the beat, handheld drift and white flashes on the big hits. Then, fast: we run your ads, leads come in, we reply within minutes, the job lands on the calendar, from Instagram, Facebook and Google. It ends on the SBM logo, "We don't chase leads. We book them." and a Book a free strategy call button.

## Files

| File | Size | Use it for |
|------|------|-----------|
| `staybooked-ad-9x16.mp4` | 1080x1920 | Instagram and Facebook Reels and Stories, YouTube Shorts, Google Demand Gen and Performance Max (vertical) |
| `staybooked-ad-1x1.mp4` | 1080x1080 | Instagram and Facebook feed, Google Demand Gen (square) |
| `staybooked-ad-16x9.mp4` | 1920x1080 | YouTube in-stream, Google Video and Performance Max (landscape) |

All three are H.264, 30 fps, AAC stereo audio, 18.5 seconds. The 9:16 cut keeps captions and key UI clear of the Reels top and bottom overlays. Every line is on screen as a caption, so the ad still works with the sound off.

## Timeline

| Time | Scene | On screen |
|------|-------|-----------|
| 0:00 | Voice line over a "Leads this week: 0" dashboard, ad spend counting up, 3D platform tiles floating and flinching on "Nothing. Works!" | "Ugh! Why don't we get any leads?!" / "Nothing. Works!" (spoken and captioned) |
| 0:03 | Light tunnel, chrome 3D cursor clicks "Get a free quote" | We run your ads. |
| 0:05 | Tilted campaign dashboard, Instagram / Facebook / Google rows, new lead toasts | Leads start coming in. |
| 0:07 | Text thread, reply typed and sent, "Replied in 0:47" | We reply within minutes. |
| 0:10 | Calendar, booking dropped into Tue 10 AM, annotations draw in | And book them on your calendar. |
| 0:13 | Three "Booked" cards, 3D cursor taps the last one | Instagram. Facebook. Google. |
| 0:15 | Tan end card: logo, tagline, CTA, staybookedmarketing.com | |

Audio is the voice line, a music bed (ducked under the voice) and sound effects (typing, clicks, the booking chime, plus jet whooshes, risers, flash hits and beeps cut from a free SFX pack the client supplied, kept out of git as `source/sfx_*.wav`). The music is taken from a second reference video, starting 11.91s in, so its drop lands on the end card; it stops at 29.45s, before that video's TikTok outro. The typing uses keystrokes cut from the first reference video. Neither the music nor the keystroke samples are kept in git (`source/keys.wav`, `source/keys.json`, `source/music.wav`). Build the mixed track with `python3 audio.py audio_cues.json soundtrack.wav music.wav 11.91 29.45`.

The campaign numbers, the $1,240 ad spend, "Coastal Air", "Sarah M." and the 0:47 reply time are illustrative demo data, not client results.

## Beat sync

The music runs at about 132 BPM. Starting it 11.91s into the track puts its hits on the edit: the cut from the hook at 3.05s, the cursor click at 3.96s, the dashboard and its three lead pops on the next beats from 4.87s, the reply sent on the 8.05s hit, the booking dropping onto the calendar on the 11.69s hit (labels on the following beats), the Booked cards and click from 13.5s, and the logo on the drop at 15.35s. The music bed is compressed so the quiet stretches between hits stay up, and ducked a little under the voice.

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
- `render.js`: renders frames with Playwright and pipes them to ffmpeg.
- `prep_vo.py`: trims the two voice lines, writes `vo_q1.wav`, `vo_q2.wav` and `vo_env.js` (line timings that drive the caption reveal). Generate the lines first with Kokoro (`pip install kokoro-onnx`, model files from the kokoro-onnx GitHub releases), saved as `<voice>_q1.wav` / `<voice>_q2.wav`, then run `python3 prep_vo.py am_michaelF 0.1 1.95 1.06` (the F lines were generated at speed 1.1 from "Ugh! Why don't we get any leads?!" and "Nothing. Works!").
- `audio.py`: builds the sound effects track at the cue times `ad.html` exports. It needs `keys.wav` and `keys.json` (the keystroke samples) next to it.

```
cd marketing-videos/source
npm i playwright @fontsource/dm-sans @fontsource/dm-serif-display
node render.js 1080 1920 raw_9x16.mp4        # also: 1080 1080, 1920 1080
python3 audio.py audio_cues.json soundtrack.wav
ffmpeg -i raw_9x16.mp4 -i soundtrack.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart ../staybooked-ad-9x16.mp4
```

`audio.py` needs numpy. Rendering one format takes about 6 minutes.
