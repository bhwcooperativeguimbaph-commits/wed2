# Written in the Stars — Midnight & Silver

A bespoke, single-couple digital wedding invitation. Original CSS and SVG illustrations, responsive layout, no build dependencies or paid design assets.

## Preview and deploy
- Locally: open `public/index.html` in a modern browser, or run `python -m http.server 8000 --directory public` and open http://localhost:8000.
- Render: select New > Static Site, connect this private GitHub repository and choose branch `main`. Build command: `echo 'Static invitation ready'`. Publish directory: `public`.
- Alternatively select New > Blueprint and use the included `render.yaml`. No database or web service is required for this version.

## Personalize
Edit the WEDDING object near the bottom of public/index.html. Leave preview true until you verify the final information.
- Set groom, bride, monogram and wedding date (ISO 8601 with timezone offset, e.g. 2027-06-12T15:00:00+08:00; this is an example, not the wedding date).
- Set ceremony and reception times, venue names, addresses and HTTPS map links.
- Add the story, day schedule, entourage, dress-code rules, gift information and FAQ.
- Upload optimized, permission-cleared photos to public/photos/ and enter relative paths like photos/prenup-01.webp. The gallery opens full photographs in a lightbox.
- Optional: upload a licensed music track to public/music/ and set music to music/our-song.mp3. Music can start after the guest opens the envelope and can be paused. Skipping the envelope does not start music.
- Set rsvpUrl to the HTTPS responder link of a Google Form or other RSVP service. Until configured, the RSVP button stays disabled. No RSVP data is stored by this site.
- Personalized greeting: append ?guest=Guest%20Name to the published URL. This is a greeting, not guest authentication. The Share button removes the guest parameter.

## Privacy and launch checklist
The private repository does not make the deployed static website private. The site uses noindex directives and a no-referrer header, but these are not access control. Anyone with the URL may view it. Do not include private guest lists, sensitive information, or credentials. Do not put private data in URL parameters. Configure the RSVP form with appropriate access and response privacy settings. Use only images and music you have permission to publish.
Confirm dates, locations, names, RSVP and external links, test on iOS/Android and desktop, then set preview to false. Google Fonts are optional external resources; fallback fonts work offline.

## Current status
Initial design preview, not a finalized invitation. Names, date, photographs, music, venue and RSVP are intentionally unconfigured. No payment or backend services are needed for the preview.

## Version 1.2 — cinematic motion and soundtrack
Every invitation section now has a distinct entrance animation, with an animated silver seal, particle burst, staggered hero reveal, reading progress bar and reduced-motion support. Opening the seal starts audio in the same user interaction, with a soft delayed entrance. Skipping the envelope does not play music.

When preview is true and previewMusic is true, the website can synthesize an original ambient instrumental locally with the Web Audio API. It is a temporary demonstration, not the selected YouTube song. To replace it, supply an audio file you are authorized to publish, upload it under public/music/, and set WEDDING.music to the relative file path. The file takes priority over the demo. The demo is disabled when preview is false. The chosen YouTube video remains an external link, not a downloaded or embedded audio file. Playback and volume behavior can vary by browser; test on iOS, Android and desktop before launch.
