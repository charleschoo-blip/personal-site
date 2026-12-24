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
  if (!turnedOff() && matchMedia("(min-width: 761px)").matches) {
    show();
    document.addEventListener("click", (event) => {
      if (!song.contains(event.target)) {
        frame?.contentWindow.postMessage('{"event":"command","func":"playVideo","args":[]}', "*");
      }
    }, { once: true });
  }
}
