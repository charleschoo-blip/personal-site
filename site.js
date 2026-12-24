// Share button in the footer, on every page.
const home = "https://charleschoo-blip.github.io/personal-site/";
const said = document.getElementById("share-status");
document.getElementById("share").addEventListener("click", async () => {
  try {
    if (navigator.share) {
      await navigator.share({ title: "주현철 | AI·블록체인 미래 정책가", url: home });
    } else {
      await navigator.clipboard.writeText(home);
      said.textContent = "링크를 복사했습니다.";
    }
  } catch (error) {
    if (error.name !== "AbortError") said.textContent = `이 주소를 복사해 주십시오: ${home}`;
  }
});

// Party song on the home page, from the party's official YouTube channel.
// Browsers block sound until the visitor clicks, so the first click starts it.
// YouTube requires the player to stay visible while it plays.
const song = document.getElementById("song");
if (song) {
  const open = song.querySelector(".song-open");
  const box = song.querySelector(".song-box");
  const remember = (value) => { try { localStorage.setItem("song", value); } catch {} };
  const turnedOff = () => { try { return localStorage.getItem("song") === "off"; } catch { return false; } };
  let frame;
  const show = () => {
    if (frame) return;
    frame = document.createElement("iframe");
    frame.title = "국민의힘 당가 새로운 내일로";
    frame.allow = "autoplay; encrypted-media";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.src = "https://www.youtube-nocookie.com/embed/9BvjNucXj94?autoplay=1&loop=1&playlist=9BvjNucXj94&playsinline=1&enablejsapi=1";
    box.prepend(frame);
    box.hidden = false;
    open.hidden = true;
  };
  open.addEventListener("click", () => { remember("on"); show(); });
  song.querySelector(".song-close").addEventListener("click", () => {
    remember("off");
    frame.remove();
    frame = null;
    box.hidden = true;
    open.hidden = false;
    open.focus();
  });
  // On phones the player would cover the page, so it waits for the button.
  // The classical music below takes precedence on the home page, so the party
  // song waits for its button there instead of starting at the same time.
  if (!turnedOff() && !document.getElementById("music") && matchMedia("(min-width: 761px)").matches) {
    show();
    document.addEventListener("click", (event) => {
      if (!song.contains(event.target)) {
        frame?.contentWindow.postMessage('{"event":"command","func":"playVideo","args":[]}', "*");
      }
    }, { once: true });
  }
}

// Classical music on the home page: silent on the opening screen, where the
// speech video is. It starts when the visitor reaches the music section
// (or presses the play button), then tracks play in order and loop.
// Browsers may still block sound until the visitor interacts with the page;
// in that case the first click, tap or key press after reaching the section
// starts it.
const musicSection = document.getElementById("music");
const tracks = musicSection ? [...musicSection.querySelectorAll("audio")] : [];
if (tracks.length) {
  const titles = tracks.map((audio) => audio.closest("li")?.querySelector("h3")?.textContent ?? "");
  const player = document.createElement("div");
  player.className = "music-player";
  player.innerHTML = '<button type="button" class="music-toggle" aria-pressed="false">▶ 음악 듣기</button><span class="music-now" role="status"></span>';
  document.body.append(player);
  const toggle = player.querySelector(".music-toggle");
  const now = player.querySelector(".music-now");
  let current = 0;
  let started = false;     // sound is actually playing (or has played)
  let userStopped = false; // visitor paused it; do not restart on clicks
  let switching = false;   // pausing other tracks while changing track
  let sectionReached = false; // visitor has scrolled to the music section

  const update = () => {
    const playing = tracks.some((audio) => !audio.paused && !audio.muted);
    toggle.textContent = playing ? "⏸ 음악 멈추기" : "▶ 음악 듣기";
    toggle.setAttribute("aria-pressed", String(playing));
    toggle.classList.toggle("attention", !started && !userStopped);
    now.textContent = playing ? titles[current] : "";
    tracks.forEach((audio, index) => {
      audio.closest("li")?.classList.toggle("playing", index === current && playing);
    });
  };

  // Never let the party song and the classical music play together.
  const stopPartySong = () => {
    const songBox = document.querySelector("#song .song-box");
    songBox?.querySelector("iframe")?.remove();
    if (songBox) songBox.hidden = true;
    const songOpen = document.querySelector("#song .song-open");
    if (songOpen) songOpen.hidden = false;
  };

  const playTrack = async (index, autoplay = false) => {
    switching = true;
    current = index;
    const audio = tracks[current];
    tracks.forEach((other) => { if (other !== audio) other.pause(); });
    audio.preload = "auto";
    audio.volume = 0.8;
    audio.muted = false;
    try {
      await audio.play();
      started = true;
      userStopped = false;
      stopPartySong();
    } catch {
      // Sound-on autoplay is blocked. Try muted autoplay, then unmute;
      // if the browser still refuses, wait for the first interaction.
      let audible = false;
      if (autoplay) {
        try {
          audio.muted = true;
          await audio.play();
          await new Promise((resolve) => setTimeout(resolve, 300));
          audio.muted = false;
          await new Promise((resolve) => setTimeout(resolve, 300));
          audible = !audio.paused && !audio.muted;
        } catch { audible = false; }
      }
      if (audible) {
        started = true;
        userStopped = false;
        stopPartySong();
      } else {
        audio.pause();
        audio.muted = false;
        audio.currentTime = 0;
        started = false;
        if (sectionReached) armFirstInteraction();
      }
    } finally {
      switching = false;
      update();
    }
  };

  const firstInteraction = (event) => {
    if (started || userStopped) return;
    // The player's own button, the track controls and the party-song
    // button handle themselves; anything else starts the music.
    if (event.target.closest?.(".music-player, #music audio, #song")) return;
    disarmFirstInteraction();
    playTrack(current);
  };
  const armFirstInteraction = () => {
    document.addEventListener("pointerdown", firstInteraction, { capture: true, passive: true });
    document.addEventListener("touchstart", firstInteraction, { capture: true, passive: true });
    document.addEventListener("keydown", firstInteraction, { capture: true });
  };
  const disarmFirstInteraction = () => {
    document.removeEventListener("pointerdown", firstInteraction, { capture: true });
    document.removeEventListener("touchstart", firstInteraction, { capture: true });
    document.removeEventListener("keydown", firstInteraction, { capture: true });
  };

  tracks.forEach((audio, index) => {
    audio.addEventListener("play", () => {
      current = index;
      if (!audio.muted) { started = true; userStopped = false; stopPartySong(); }
      update();
    });
    audio.addEventListener("pause", () => {
      if (!switching && index === current && !audio.ended && started) userStopped = true;
      update();
    });
    audio.addEventListener("ended", () => playTrack((index + 1) % tracks.length));
  });

  toggle.addEventListener("click", () => {
    disarmFirstInteraction();
    const audio = tracks[current];
    if (!audio.paused && !audio.muted) {
      userStopped = true;
      audio.pause();
      update();
    } else {
      userStopped = false;
      playTrack(current);
    }
  });

  update();
  // Start only once the music section comes into view, not on arrival.
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      sectionReached = true;
      observer.disconnect();
      if (!started && !userStopped) playTrack(current, true);
    }
  }, { threshold: 0.2 });
  observer.observe(musicSection);
}
