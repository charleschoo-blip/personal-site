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

// Background music: 품격 있는 미래를 향한 음악.
// The opening screen belongs to the speech video, so the home page stays
// silent until the visitor reaches the music section or presses play.
// On every other page the music starts by itself (browsers may require a
// first click/tap/key press before allowing sound; then it starts then),
// tracks follow one another and loop, and the track and position carry
// over when moving between pages.
const bgTracks = [
  { title: "베토벤, 교향곡 9번 4악장 ‘환희의 송가’", src: "https://upload.wikimedia.org/wikipedia/commons/d/da/PMLP01607-Symphony_No.9%2C_Op.125_%28Beethoven%2C_Ludwig_van%29%2C_IV_Presto.ogg" },
  { title: "베르디, ‘히브리 노예들의 합창’ (Va, pensiero)", src: "https://upload.wikimedia.org/wikipedia/commons/5/50/ICBSA_Verdi_-_Nabucco%2C_Va_pensiero.ogg" },
  { title: "헨델, ‘할렐루야’ 합창", src: "https://upload.wikimedia.org/wikipedia/commons/0/00/The_National_Chorus_of_Korea_-_Handel%27s_Messiah%2C_HWV_56_-_XLIV._Hallelujah.ogg" },
  { title: "슈베르트, ‘아베 마리아’", src: "https://upload.wikimedia.org/wikipedia/commons/6/6f/Franz_Schubert_-_Ellens_dritter_Gesang.oga" },
  { title: "바흐, ‘예수, 인간 소망의 기쁨’", src: "https://upload.wikimedia.org/wikipedia/commons/2/27/Bach%2C_BWV_147%2C_10._Jesus_bleibet_meine_Freude.ogg" },
  { title: "푸치니, ‘공주는 잠 못 이루고’ (Nessun dorma)", src: "https://upload.wikimedia.org/wikipedia/commons/0/03/%27Nessun_Dorma%27%2C_Aureliano_Pertile%2C_1927.ogg" },
];
{
  const isHome = /(^|\/)(index\.html)?$/.test(location.pathname);
  const store = {
    get() { try { return JSON.parse(sessionStorage.getItem("bgmusic") || "{}"); } catch { return {}; } },
    set(value) { try { sessionStorage.setItem("bgmusic", JSON.stringify(value)); } catch {} },
  };
  const saved = store.get();
  let current = Math.min(Math.max(saved.track || 0, 0), bgTracks.length - 1);
  let userOff = saved.off === true;
  let started = false;

  const audio = new Audio();
  audio.preload = "auto";
  audio.volume = 0.55;
  audio.src = bgTracks[current].src;
  if (saved.position > 0) {
    audio.addEventListener("loadedmetadata", () => {
      if (saved.position < audio.duration - 2) audio.currentTime = saved.position;
    }, { once: true });
  }

  const player = document.createElement("div");
  player.className = "music-player";
  player.innerHTML = '<button type="button" class="music-toggle" aria-pressed="false">▶ 배경음악</button><button type="button" class="music-next" aria-label="다음 곡">⏭</button><span class="music-now" role="status"></span>';
  document.body.append(player);
  const toggle = player.querySelector(".music-toggle");
  const now = player.querySelector(".music-now");

  const save = () => store.set({ track: current, position: Math.floor(audio.currentTime || 0), off: userOff });
  const update = () => {
    const playing = !audio.paused && !audio.muted;
    toggle.textContent = playing ? "⏸ 배경음악 멈추기" : "▶ 배경음악 듣기";
    toggle.setAttribute("aria-pressed", String(playing));
    toggle.classList.toggle("attention", !started && !userOff && !isHome);
    now.textContent = playing ? bgTracks[current].title : "";
    document.querySelectorAll("#music .track-list li").forEach((li, index) => {
      li.classList.toggle("playing", index === current && playing);
    });
  };

  const stopPartySong = () => {
    const songBox = document.querySelector("#song .song-box");
    songBox?.querySelector("iframe")?.remove();
    if (songBox) songBox.hidden = true;
    const songOpen = document.querySelector("#song .song-open");
    if (songOpen) songOpen.hidden = false;
  };

  const armFirstInteraction = () => {
    const start = (event) => {
      if (started || userOff) return;
      if (event.target.closest?.(".music-player, #song")) return;
      disarm();
      play();
    };
    const disarm = () => {
      document.removeEventListener("pointerdown", start, true);
      document.removeEventListener("touchstart", start, true);
      document.removeEventListener("keydown", start, true);
    };
    document.addEventListener("pointerdown", start, { capture: true, passive: true });
    document.addEventListener("touchstart", start, { capture: true, passive: true });
    document.addEventListener("keydown", start, { capture: true });
  };

  const play = async () => {
    try {
      await audio.play();
      started = true;
      userOff = false;
      stopPartySong();
    } catch {
      // Sound-on autoplay blocked: wait for the first interaction.
      armFirstInteraction();
    }
    update();
  };

  const playTrack = (index) => {
    current = ((index % bgTracks.length) + bgTracks.length) % bgTracks.length;
    audio.src = bgTracks[current].src;
    save();
    play();
  };

  audio.addEventListener("play", () => { started = true; userOff = false; stopPartySong(); update(); });
  audio.addEventListener("pause", () => { save(); update(); });
  audio.addEventListener("ended", () => playTrack(current + 1));
  audio.addEventListener("timeupdate", () => { if (Math.floor(audio.currentTime) % 5 === 0) save(); });
  addEventListener("pagehide", save);

  toggle.addEventListener("click", () => {
    if (!audio.paused && !audio.muted) {
      userOff = true;
      audio.pause();
      save();
      update();
    } else {
      userOff = false;
      play();
    }
  });
  player.querySelector(".music-next").addEventListener("click", () => { userOff = false; playTrack(current + 1); });
  document.querySelectorAll("#music .track-list li").forEach((li, index) => {
    li.addEventListener("click", () => { userOff = false; playTrack(index); });
  });

  update();
  if (!userOff) {
    if (!isHome) {
      // Other pages: background music from arrival.
      play();
    } else {
      // Home: silent over the speech video; start at the music section.
      const section = document.getElementById("music");
      if (section) {
        const observer = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            if (!started && !userOff) play();
          }
        }, { threshold: 0.2 });
        observer.observe(section);
      }
    }
  }
}

// Speech popup on the home page: opens automatically, once per session.
// While it is open the background music stays out of the way.
{
  const popup = document.getElementById("speech-popup");
  if (popup) {
    let seen = false;
    try { seen = sessionStorage.getItem("speechPopup") === "seen"; } catch {}
    if (!seen) {
      const frame = popup.querySelector("iframe");
      const close = () => {
        popup.hidden = true;
        document.body.classList.remove("speech-popup-open");
        if (frame) frame.removeAttribute("src");
        try { sessionStorage.setItem("speechPopup", "seen"); } catch {}
      };
      popup.hidden = false;
      document.body.classList.add("speech-popup-open");
      if (frame && frame.dataset.src) frame.src = frame.dataset.src;
      popup.querySelector(".speech-popup-close").addEventListener("click", close);
      popup.addEventListener("click", (event) => { if (event.target === popup) close(); });
      document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !popup.hidden) close(); });
      popup.querySelector(".speech-popup-close").focus();
    }
  }
}
