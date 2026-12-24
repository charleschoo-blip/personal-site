// Self-hosted speech video: the MP4 is stored in the repo as base64 text
// chunks (media/speech/part*.txt) and rebuilt into a Blob for playback.
// This avoids Google Drive, whose download response carries
// Cross-Origin-Resource-Policy: same-site and is blocked cross-origin.
(function () {
  var videos = document.querySelectorAll("video[data-speech-video]");
  if (!videos.length) return;
  function hideLoading() {
    document.querySelectorAll("[data-speech-loading]").forEach(function (el) {
      el.hidden = true;
    });
  }
  videos.forEach(function (v) {
    ["loadeddata", "canplay", "playing"].forEach(function (ev) {
      v.addEventListener(ev, hideLoading);
    });
  });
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
        // Try to play WITH sound first so elderly visitors hear the speech
        // without having to find a button. Most browsers block unmuted
        // autoplay before any interaction; if blocked, fall back to muted
        // playback and the first touch/click anywhere turns the sound on
        // (wired in index.html).
        v.muted = false;
        v.volume = 1;
        var p = v.play();
        if (p) {
          p.then(hideLoading).catch(function () {
            if (v.dataset.soundWanted === "1") {
              // Visitor already touched the page: keep trying with sound.
              v.muted = false;
              var p2 = v.play();
              if (p2) p2.then(hideLoading).catch(function () {});
            } else {
              v.muted = true;
              var p3 = v.play();
              if (p3) p3.then(hideLoading).catch(function () {});
            }
          });
        }
      }
    });
    // Safety net: never leave the loading note on screen once the
    // video data is in place.
    setTimeout(hideLoading, 4000);
  }).catch(function (err) {
    videos.forEach(function (v) { v.dataset.speechError = String(err); });
    document.querySelectorAll("[data-speech-loading]").forEach(function (el) {
      el.textContent = "연설 영상을 불러오지 못했습니다. 새로고침해 주십시오.";
    });
  });
})();
