// A blocked autoplay should keep its poster and offer a real user-gesture retry.
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const mobilePlayback = window.matchMedia("(max-width: 700px)");
let player = null;
let playButton = null;
let pendingPlay = null;
let policyBlocked = false;
let modalWasOpen = false;
let suspendedMedia = null;
let resumePosition = null;

function suspendMobilePlayback() {
  if (!mobilePlayback.matches || !player || !player.isConnected) return;
  const video = player;
  pendingPlay = null;
  video.pause();
  if (suspendedMedia) return;
  const fullyBuffered = Number.isFinite(video.duration) && video.duration > 0 &&
    video.buffered.length === 1 && video.buffered.start(0) <= 0.05 &&
    video.buffered.end(0) >= video.duration - 0.05;
  if (fullyBuffered) return;
  const sources = [...video.querySelectorAll("source[src]")].map((source) => ({
    element: source, src: source.getAttribute("src")
  }));
  const src = video.getAttribute("src");
  if (!src && !sources.length) return;
  suspendedMedia = {
    video, src, sources,
    time: resumePosition?.video === video ? resumePosition.time : video.currentTime
  };
  resumePosition = null;
  for (const source of sources) source.element.removeAttribute("src");
  video.removeAttribute("src");
  // pause() alone allows an in-flight video download to keep competing with cases.
  video.load();
  video.dataset.playbackState = "suspended";
}

function restoreMobilePlayback() {
  if (!suspendedMedia || suspendedMedia.video !== player) return;
  const saved = suspendedMedia;
  suspendedMedia = null;
  resumePosition = { video: player, time: saved.time };
  if (saved.src) player.setAttribute("src", saved.src);
  for (const source of saved.sources) {
    if (source.element.isConnected) source.element.setAttribute("src", source.src);
  }
  player.load();
}

function canPlay() {
  if (!player || !player.isConnected || document.hidden || motionPreference.matches) return false;
  if (document.querySelector(".v2-case")) return false;
  const bounds = player.closest(".v2-hero").getBoundingClientRect();
  return bounds.bottom > 0 && bounds.top < window.innerHeight;
}

function updateButton() {
  if (playButton) playButton.hidden = !policyBlocked || !canPlay();
}

function playbackStarted() {
  if (mobilePlayback.matches && !canPlay()) {
    suspendMobilePlayback();
    updateButton();
    return;
  }
  policyBlocked = false;
  if (player) player.dataset.playbackState = "playing";
  updateButton();
}

function attemptPlayback(fromGesture = false) {
  if (!canPlay()) { suspendMobilePlayback(); updateButton(); return; }
  restoreMobilePlayback();
  if (!player.paused) { playbackStarted(); return; }
  // A gesture must call play synchronously, even if an earlier attempt is pending.
  if (pendingPlay && !fromGesture) return;
  const video = player;
  const token = {};
  pendingPlay = token;
  const rejected = (error) => {
    if (player !== video || pendingPlay !== token) return;
    pendingPlay = null;
    if (error && error.name === "NotAllowedError") {
      policyBlocked = true;
      video.dataset.playbackState = "blocked";
    }
    // AbortError during a modal pause is expected; do not advertise a broken video.
    updateButton();
  };
  try {
    const result = video.play();
    if (result && typeof result.then === "function") {
      result.then(() => {
        if (player !== video || pendingPlay !== token) return;
        pendingPlay = null;
        if (!video.paused) playbackStarted();
      }).catch(rejected);
    } else {
      pendingPlay = null;
    }
  } catch (error) { rejected(error); }
}

function attachPlayer(video) {
  player = video;
  pendingPlay = null;
  policyBlocked = false;
  suspendedMedia = null;
  resumePosition = null;
  // Set both DOM properties and legacy inline flags for embedded mobile browsers.
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.setAttribute("x5-playsinline", "true");
  video.setAttribute("aria-hidden", "true");
  video.tabIndex = -1;

  playButton = document.createElement("button");
  playButton.type = "button";
  playButton.className = "hero-playback-button";
  playButton.textContent = "播放首页动效";
  playButton.setAttribute("aria-label", "播放首页动效");
  playButton.hidden = true;
  playButton.addEventListener("click", () => attemptPlayback(true));
  video.closest(".v2-hero").append(playButton);

  video.addEventListener("playing", () => {
    if (player === video) playbackStarted();
  });
  video.addEventListener("loadedmetadata", () => {
    if (player !== video || resumePosition?.video !== video) return;
    const savedTime = resumePosition.time;
    resumePosition = null;
    if (Number.isFinite(savedTime) && savedTime > 0) {
      const target = Number.isFinite(video.duration) && video.duration > 0
        ? Math.min(savedTime, Math.max(0, video.duration - 0.05)) : savedTime;
      try { video.currentTime = target; } catch {}
    }
    attemptPlayback();
  });
  video.addEventListener("loadeddata", () => attemptPlayback());
  video.addEventListener("canplay", () => attemptPlayback());
  video.addEventListener("pause", () => {
    if (player !== video) return;
    video.dataset.playbackState = "paused";
    updateButton();
  });
  // Desktop playback keeps its continuous source; mobile can release case bandwidth.
  attemptPlayback();
}

function scanPlayer() {
  const video = document.querySelector("video.v2-hero-video");
  if (video && video !== player) {
    if (playButton) playButton.remove();
    attachPlayer(video);
  }
  const modalOpen = Boolean(document.querySelector(".v2-case"));
  if (modalOpen !== modalWasOpen) {
    modalWasOpen = modalOpen;
    if (mobilePlayback.matches) attemptPlayback();
    else if (modalOpen) updateButton();
    else attemptPlayback();
  }
}

// WeChat may initialize its bridge either before or after React mounts the video.
document.addEventListener("WeixinJSBridgeReady", () => {
  scanPlayer();
  attemptPlayback();
});
// The first tap also works when WeChat or iOS still requires user interaction.
for (const event of ["touchstart", "touchend", "pointerdown", "click", "keydown"]) {
  document.addEventListener(event, () => attemptPlayback(true), { capture: true, passive: true });
}
document.addEventListener("visibilitychange", () => attemptPlayback());
window.addEventListener("pageshow", () => attemptPlayback());
window.addEventListener("scroll", () => {
  if (player && (mobilePlayback.matches || (player.paused && !policyBlocked))) attemptPlayback();
}, { passive: true });
const motionChanged = () => {
  if (motionPreference.matches && player) {
    player.pause();
    if (mobilePlayback.matches) attemptPlayback();
  }
  else attemptPlayback();
  updateButton();
};
if (motionPreference.addEventListener) motionPreference.addEventListener("change", motionChanged);
else motionPreference.addListener(motionChanged);
if (mobilePlayback.addEventListener) mobilePlayback.addEventListener("change", () => attemptPlayback());
else mobilePlayback.addListener(() => attemptPlayback());

const playbackObserver = new MutationObserver(scanPlayer);
// Expanded cases may mount beside #root, so observe their modal transitions too.
playbackObserver.observe(document.body, { childList: true, subtree: true });
scanPlayer();
