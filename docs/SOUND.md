# Sound samples

Where the files in `site/src/assets/sound/` came from and what is still open.
[The Sound page section](ARCHITECTURE.md#sound-page) describes the code. Levels,
loop points and rates live in `site/src/environment/soundscape.js`.

| File | Source | Processing |
| --- | --- | --- |
| `fountain.mp3` | Generated with OpenAI Sound, 2026-12-26 | First 300 ms trimmed, ends overlapped by 500 ms into a 9.2 s loop. |
| `footsteps.mp3` | Generated with OpenAI Sound, 2026-12-26 | Six of the seven recorded steps, 300 ms each. The short first one was dropped. |
| `clock-bell.mp3` | Generated with OpenAI Sound, 2026-12-28 | Retuned from 485 to 196 Hz, faded out over 9 s. |
| `chime-bell.mp3` | Generated with OpenAI Sound, 2026-12-28 | One stroke at 392 Hz. The four notes are played at different rates. |
| `wedding-band.mp3` | Synthesized in code, 2026-12-28 | See below. |

The two loops run a second past their period, so that the silence MP3 encoders
add stays outside the loop. Samples match the loudness of the synthesized
sounds they replaced. The owner chose each one by ear.

## Wedding band

The loop follows an 8.77 s street recording of a wedding at City Hall, from the
RTS programme [Spoj kultura u Subotici](https://www.youtube.com/watch?v=WxBIKKYggBc).
Notes, stroke times and the spectrum of each stroke were measured from it, then
played by synthesized brass and drums. The file contains no audio from the
recording.

The tune is unidentified. *Hrvatska riječ* names Đurđevdan and Kalašnjikov in
the repertoire of the City Hall musicians. On 29 December 2026 the owner ruled
out Kalašnjikov, a composed work by Goran Bregović, took the tune to be
traditional and decided to publish it as it is. If an author turns up, replace
the notes and keep the drums.

## Open

- **Performance:** the band and the samples have not been benchmarked on the
  Samsung phone or the Iris Xe laptop.
- **Ideas, not scheduled:** separate water for the smaller basins, recorded
  birds, and a city bed that changes with the time of day.
