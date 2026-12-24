# 주현철 홈페이지

Plain HTML, CSS and JavaScript, with no build step. Pushing to `main` updates https://charleschoo-blip.github.io/personal-site/.

- Text: edit the `.html` files.
- 정치 소신: add each new piece as an `<article>` at the top of `beliefs.html`, and update the teaser in `index.html`.
- Colours: the top of `style.css`. Most have a light and a dark value.
- Font: Pretendard, self-hosted in `fonts/` (licence alongside).

## Contact form

The form opens the visitor's email app with the message filled in. To have it send directly instead,
create a form at [Formspree](https://formspree.io) and replace `YOUR_FORM_ID` in `contact.html` with its ID.

## Videos and press

`.github/workflows/videos.yml` runs every hour. It fills the parts between the `own:`, `guest:` and `press:` marks, so do not edit those by hand.

- Videos (`scripts/update_videos.py`, `youtube.json`): the owner's channel, and Media C videos whose title contains 주현철. To drop a Media C video, delete it in `youtube.json`.
- Press (`scripts/update_press.py`, `press.json`): new articles come from the RSS feeds listed there. To add, correct or remove one, edit `press.json`. `kind` decides the page: 기고 `columns.html`, 인터뷰 and 토론회 `interviews.html`, 방송 `videos.html`, 보도 `news.html`.

A removed article comes back while it is still in the feed; to stop that, add a word from its headline to `skip`. To update at once, open Actions, then "Update videos and press", then "Run workflow".

## Photos

Only photos of the site's owner, or photos in which nobody can be recognised, are used. The other pictures are free photos from Pexels:

- `images/ai-chip.jpg`: https://www.pexels.com/photo/36169774/
- `images/blockchain.jpg`: https://www.pexels.com/photo/30547618/
- `images/data.jpg`: https://www.pexels.com/photo/17489160/
- `images/ai-mind.jpg`: https://www.pexels.com/photo/17483869/
- `images/assembly.jpg`: https://www.pexels.com/photo/15375820/
- `images/future.jpg`: https://www.pexels.com/photo/620530/
- `images/dog.jpg`: https://www.pexels.com/photo/15275178/
- `images/river.jpg`: https://www.pexels.com/photo/23093200/

`images/share.jpg` is the picture shown when the link is shared.
