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

// Background music: 국민의힘 당가 '새로운 내일로' (official YouTube channel).
// The home page stays silent so the speech popup comes first; on every
// other page the party song plays as background music and loops.
// Browsers block sound until the visitor interacts, so if autoplay is
// blocked it starts on the first click/tap/key press. YouTube requires
// the player to stay visible while it plays.
{
  const isHome = /(^|\/)(index\.html)?$/.test(location.pathname);
  if (!isHome) {
    let userOff = false;
    try { userOff = sessionStorage.getItem("partySong") === "off"; } catch {}
    const player = document.createElement("div");
    player.className = "music-player party-player";
    player.innerHTML = '<button type="button" class="music-toggle" aria-pressed="false">▶ 당가 듣기</button><span class="music-now" role="status"></span>';
    const box = document.createElement("div");
    box.className = "party-box";
    box.hidden = true;
    player.append(box);
    document.body.append(player);
    const toggle = player.querySelector(".music-toggle");
    const now = player.querySelector(".music-now");
    let frame = null;
    let playing = false;
    const update = () => {
      toggle.textContent = playing ? "⏸ 당가 멈추기" : "▶ 당가 듣기";
      toggle.setAttribute("aria-pressed", String(playing));
      toggle.classList.toggle("attention", !playing && !userOff);
      now.textContent = playing ? "국민의힘 당가 ‘새로운 내일로’" : "";
    };
    const command = (func) => frame?.contentWindow?.postMessage(JSON.stringify({event:"command",func,args:[]}), "*");
    const show = () => {
      if (!frame) {
        frame = document.createElement("iframe");
        frame.title = "국민의힘 당가 새로운 내일로";
        frame.allow = "autoplay; encrypted-media";
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.src = "https://www.youtube-nocookie.com/embed/9BvjNucXj94?autoplay=1&loop=1&playlist=9BvjNucXj94&playsinline=1&enablejsapi=1";
        box.prepend(frame);
      }
      box.hidden = false;
      playing = true;
      update();
    };
    const start = () => { userOff = false; try { sessionStorage.setItem("partySong","on"); } catch {} show(); command("playVideo"); };
    toggle.addEventListener("click", () => {
      if (playing) {
        userOff = true; playing = false;
        try { sessionStorage.setItem("partySong","off"); } catch {}
        command("pauseVideo"); box.hidden = true; update();
      } else start();
    });
    if (!userOff) {
      show();
      const first = (event) => {
        if (event.target.closest?.(".music-player")) return;
        document.removeEventListener("pointerdown", first, true);
        document.removeEventListener("touchstart", first, true);
        document.removeEventListener("keydown", first, true);
        if (!userOff) { show(); command("playVideo"); }
      };
      document.addEventListener("pointerdown", first, {capture:true, passive:true});
      document.addEventListener("touchstart", first, {capture:true, passive:true});
      document.addEventListener("keydown", first, {capture:true});
    }
    update();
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
