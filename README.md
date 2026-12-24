# 주현철 홈페이지

Plain HTML, CSS and JavaScript, with no build step. Pushing to `main` updates https://charleschoo-blip.github.io/personal-site/.

- Text: edit `index.html`, `about.html` and `contact.html`.
- Colours: the top of `style.css`. Most have a light and a dark value.
- Font: Pretendard, self-hosted in `fonts/` (licence alongside).

## Contact form

The form opens the visitor's email app with the message filled in. To have it send directly instead,
create a form at [Formspree](https://formspree.io) and replace `YOUR_FORM_ID` in `contact.html` with its ID.

## YouTube videos

`.github/workflows/videos.yml` runs every morning (about 06:17 in Korea). It puts the newest videos from the owner's channel, and Media C videos whose title contains 주현철, into `index.html` and `videos.html`, between the `own:` and `guest:` marks. Do not edit those parts by hand. The channels, and the saved Media C list, are in `youtube.json`; to drop a Media C video, delete it there. To update at once, open Actions, then "Update YouTube videos", then "Run workflow".

## Photos

Only photos of the site's owner, or photos with no people, are used. The policy pictures are free photos from Pexels:

- `images/ai-chip.jpg`: https://www.pexels.com/photo/36169774/
- `images/blockchain.jpg`: https://www.pexels.com/photo/30547618/
- `images/data.jpg`: https://www.pexels.com/photo/17489160/
- `images/ai-mind.jpg`: https://www.pexels.com/photo/17483869/
- `images/assembly.jpg`: https://www.pexels.com/photo/15375820/
- `images/future.jpg`: https://www.pexels.com/photo/620530/
- `images/dog.jpg`: https://www.pexels.com/photo/15275178/
