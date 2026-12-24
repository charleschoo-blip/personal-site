// Self-hosted speech video: the MP4 is stored in the repo as base64 text
// chunks (media/speech/part*.txt) and rebuilt into a Blob for playback.
// This avoids Google Drive, whose download response carries
// Cross-Origin-Resource-Policy: same-site and is blocked cross-origin.
(function () {
  var videos = document.querySelectorAll("video[data-speech-video]");
  if (!videos.length) return;
  var parts = [0, 1, 2, 3].map(function (i) {
    return fetch("media/speech/part" + i + ".txt").then(function (r) {
      if (!r.ok) throw new Error("part " + i + " " + r.status);
      return r.text();
    });
  });
  Promise.all(parts).then(function (texts) {
    var b64 = texts.join("");
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
    videos.forEach(function (v) {
      v.src = url;
      if (v.hasAttribute("data-autoplay")) {
        v.muted = true;
        var p = v.play();
        if (p) p.catch(function () {});
      }
    });
  }).catch(function (err) {
    videos.forEach(function (v) { v.dataset.speechError = String(err); });
  });
})();
