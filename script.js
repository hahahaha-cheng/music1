const tracks = [
  {
    title: "돌고 돌아, 너에게로",
    artist: "AURORA",
    type: "SINGLE",
    duration: "—",
    src: "돌고 돌아, 너에게로.mp3"
  }
];

const audio = document.querySelector("#audioPlayer");
const trackList = document.querySelector("#trackList");
const playButton = document.querySelector("#playButton");
const progressBar = document.querySelector("#progressBar");
const volumeBar = document.querySelector("#volumeBar");
const currentTimeLabel = document.querySelector("#currentTime");
const durationLabel = document.querySelector("#duration");
const nowTitle = document.querySelector("#nowTitle");
const nowArtist = document.querySelector("#nowArtist");
const searchInput = document.querySelector("#searchInput");
let currentTrack = 0;

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function renderTracks(filter = "") {
  const normalized = filter.trim().toLowerCase();
  trackList.innerHTML = tracks.map((track, index) => {
    const searchable = `${track.title} ${track.artist}`.toLowerCase();
    if (normalized && !searchable.includes(normalized)) return "";
    const isActive = index === currentTrack;
    return `<article class="track ${isActive ? "active" : ""}" data-index="${index}">
      <span class="track-number">0${index + 1}</span>
      <div class="track-info"><strong>${track.title}</strong><span>${track.artist}</span></div>
      <span class="track-type">${track.type}</span>
      <button class="track-play" aria-label="播放 ${track.title}">${isActive && !audio.paused ? "❚❚" : "▶"}</button>
    </article>`;
  }).join("");
}

function loadTrack(index, autoplay = false) {
  currentTrack = (index + tracks.length) % tracks.length;
  const track = tracks[currentTrack];
  audio.src = encodeURI(track.src);
  nowTitle.textContent = track.title;
  nowArtist.textContent = track.artist;
  progressBar.value = 0;
  currentTimeLabel.textContent = "0:00";
  durationLabel.textContent = track.duration === "—" ? "0:00" : track.duration;
  renderTracks(searchInput.value);
  if (autoplay) audio.play().catch(() => {});
}

function syncPlayState() {
  const isPlaying = !audio.paused;
  playButton.textContent = isPlaying ? "❚❚" : "▶";
  playButton.setAttribute("aria-label", isPlaying ? "暫停" : "播放");
  renderTracks(searchInput.value);
}

trackList.addEventListener("click", (event) => {
  const row = event.target.closest(".track");
  if (!row) return;
  const index = Number(row.dataset.index);
  if (index !== currentTrack || !audio.src) loadTrack(index);
  audio.paused ? audio.play().catch(() => {}) : audio.pause();
});

playButton.addEventListener("click", () => {
  if (!audio.src) loadTrack(0);
  audio.paused ? audio.play().catch(() => {}) : audio.pause();
});

document.querySelector("#prevButton").addEventListener("click", () => loadTrack(currentTrack - 1, true));
document.querySelector("#nextButton").addEventListener("click", () => loadTrack(currentTrack + 1, true));
audio.addEventListener("play", syncPlayState);
audio.addEventListener("pause", syncPlayState);
audio.addEventListener("loadedmetadata", () => { durationLabel.textContent = formatTime(audio.duration); });
audio.addEventListener("timeupdate", () => {
  currentTimeLabel.textContent = formatTime(audio.currentTime);
  progressBar.value = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
});
audio.addEventListener("ended", () => loadTrack(currentTrack + 1, true));
progressBar.addEventListener("input", () => {
  if (audio.duration) audio.currentTime = (progressBar.value / 100) * audio.duration;
});
volumeBar.addEventListener("input", () => { audio.volume = volumeBar.value; });
searchInput.addEventListener("input", (event) => renderTracks(event.target.value));

audio.volume = volumeBar.value;
loadTrack(0);
