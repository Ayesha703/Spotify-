
// ===================================
// SPOTIFY CLONE - JAVASCRIPT
// ===================================

// 1. SELECT HTML ELEMENTS

const cards = [...document.querySelectorAll(".card")];

const songTitle = document.getElementById("song-title");
const songArtist = document.getElementById("song-artist");

const playBtn = document.getElementById("play-btn");
const nextBtn = document.getElementById("next-btn");
const previousBtn = document.getElementById("previous-btn");

const progressBar = document.getElementById("progress-bar");
const currentTimeDisplay = document.getElementById("current-time");
const durationDisplay = document.getElementById("duration");

const volumeControl = document.getElementById("volume-control");


// 2. SONG DATA

const songs = cards.map((card, index) => ({
    id: index,
    title: card.dataset.song || card.querySelector(".card-title")?.textContent || "Unknown Song",
    artist: card.dataset.artist || "Spotify",
    card: card
}));

let currentSongIndex = 0;
let isPlaying = false;
let isShuffleOn = false;
let isRepeatOn = false;
let isMuted = false;
let previousVolume = 50;
let currentTime = 0;

const duration = 213;
let timer = null;


// 3. DISPLAY SONG DETAILS

function updateSong() {
    const song = songs[currentSongIndex];

    songTitle.textContent = song.title;
    songArtist.textContent = song.artist;

    currentTime = 0;
    progressBar.value = 0;

    currentTimeDisplay.textContent = "00:00";
    durationDisplay.textContent = formatTime(duration);

    cards.forEach(card => card.classList.remove("selected"));
    song.card.classList.add("selected");

    updatePlayButton();
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}


// 4. PLAY AND PAUSE

function updatePlayButton() {
    playBtn.src = isPlaying
        ? "player_icon3.png"
        : "player_icon3.png";

    playBtn.alt = isPlaying ? "Pause" : "Play";
    playBtn.title = isPlaying ? "Pause" : "Play";

    // Visual feedback
    playBtn.style.opacity = isPlaying ? "1" : "0.8";
}

function playPause() {
    isPlaying = !isPlaying;

    if (isPlaying) {
        startTimer();
        showToast("Playing: " + songs[currentSongIndex].title);
    } else {
        stopTimer();
        showToast("Playback paused");
    }

    updatePlayButton();
}

playBtn.addEventListener("click", playPause);


// 5. PROGRESS BAR AND TIMER

function startTimer() {
    stopTimer();

    timer = setInterval(() => {
        currentTime++;

        if (currentTime >= duration) {
            if (isRepeatOn) {
                currentTime = 0;
            } else {
                nextSong();
                return;
            }
        }

        updateProgress();
    }, 1000);
}

function stopTimer() {
    clearInterval(timer);
}

function updateProgress() {
    progressBar.value = currentTime;
    currentTimeDisplay.textContent = formatTime(currentTime);
}

progressBar.addEventListener("input", () => {
    currentTime = Number(progressBar.value);
    updateProgress();
});


// 6. NEXT SONG

function nextSong() {
    if (isShuffleOn && songs.length > 1) {
        let randomIndex;

        do {
            randomIndex = Math.floor(Math.random() * songs.length);
        } while (randomIndex === currentSongIndex);

        currentSongIndex = randomIndex;
    } else {
        currentSongIndex = (currentSongIndex + 1) % songs.length;
    }

    updateSong();

    if (isPlaying) {
        startTimer();
    }
}

nextBtn.addEventListener("click", nextSong);


// 7. PREVIOUS SONG

function previousSong() {
    if (currentTime > 3) {
        currentTime = 0;
        updateProgress();
        return;
    }

    currentSongIndex =
        (currentSongIndex - 1 + songs.length) % songs.length;

    updateSong();

    if (isPlaying) {
        startTimer();
    }
}

previousBtn.addEventListener("click", previousSong);


// 8. CLICK ON MUSIC CARDS

cards.forEach((card, index) => {
    card.addEventListener("click", () => {
        currentSongIndex = index;
        updateSong();

        isPlaying = true;
        updatePlayButton();
        startTimer();

        showToast("Selected: " + songs[index].title);
    });
});


// 9. SHUFFLE FEATURE

const shuffleBtn = document.getElementById("shuffle-btn");

shuffleBtn.addEventListener("click", () => {
    isShuffleOn = !isShuffleOn;

    shuffleBtn.style.opacity = isShuffleOn ? "1" : "0.5";

    showToast(isShuffleOn ? "Shuffle enabled" : "Shuffle disabled");
});


// 10. REPEAT FEATURE

const repeatBtn = document.getElementById("repeat-btn");

repeatBtn.addEventListener("click", () => {
    isRepeatOn = !isRepeatOn;

    repeatBtn.style.opacity = isRepeatOn ? "1" : "0.5";

    showToast(isRepeatOn ? "Repeat enabled" : "Repeat disabled");
});


// 11. VOLUME CONTROL

volumeControl.addEventListener("input", () => {
    previousVolume = Number(volumeControl.value);
    isMuted = previousVolume === 0;

    showToast("Volume: " + previousVolume + "%");
});


// 12. MUTE FEATURE

const volumeIcons = document.querySelectorAll(".control-icon");
const volumeIcon = volumeIcons[1];

if (volumeIcon) {
    volumeIcon.style.cursor = "pointer";

    volumeIcon.addEventListener("click", () => {
        isMuted = !isMuted;

        if (isMuted) {
            previousVolume = Number(volumeControl.value) || 50;
            volumeControl.value = 0;
            volumeIcon.style.opacity = "0.5";
            showToast("Muted");
        } else {
            volumeControl.value = previousVolume || 50;
            volumeIcon.style.opacity = "1";
            showToast("Volume restored");
        }
    });
}


// 13. LIKE SONGS

const likedSongs = new Set();

cards.forEach((card, index) => {
    const likeButton = document.createElement("button");

    likeButton.className = "card-play-btn";
    likeButton.innerHTML = '<i class="fa-solid fa-heart"></i>';
    likeButton.title = "Like song";

    card.appendChild(likeButton);

    likeButton.addEventListener("click", (event) => {
        event.stopPropagation();

        if (likedSongs.has(index)) {
            likedSongs.delete(index);
            likeButton.classList.remove("liked");
            showToast("Removed from favourites");
        } else {
            likedSongs.add(index);
            likeButton.classList.add("liked");
            showToast("Added to favourites");
        }
    });
});


// 14. CREATE PLAYLIST

const createPlaylistButton = document.querySelector(".box .badge");

const playlists = [];

if (createPlaylistButton) {
    createPlaylistButton.addEventListener("click", () => {
        const playlistName = prompt("Enter your playlist name:");

        if (!playlistName || !playlistName.trim()) {
            return;
        }

        const playlist = {
            name: playlistName.trim(),
            songs: []
        };

        playlists.push(playlist);

        const playlistElement = document.createElement("div");
        playlistElement.className = "box";
        playlistElement.innerHTML = `
            <p class="box-p1"></p>
            <p class="box-p2">Your new playlist</p>
        `;

        playlistElement.querySelector(".box-p1").textContent = playlist.name;

        document.querySelector(".library").appendChild(playlistElement);

        showToast("Playlist created!");
    });
}


// 15. RECENTLY PLAYED

const recentlyPlayed = [];

function addToRecentlyPlayed(song) {
    const existingIndex = recentlyPlayed.findIndex(
        item => item.id === song.id
    );

    if (existingIndex !== -1) {
        recentlyPlayed.splice(existingIndex, 1);
    }

    recentlyPlayed.unshift(song);

    if (recentlyPlayed.length > 5) {
        recentlyPlayed.pop();
    }
}


// 16. KEYBOARD SHORTCUTS

document.addEventListener("keydown", (event) => {

    if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA"
    ) {
        return;
    }

    if (event.code === "Space") {
        event.preventDefault();
        playPause();
    }

    if (event.code === "ArrowRight") {
        nextSong();
    }

    if (event.code === "ArrowLeft") {
        previousSong();
    }
});


// 17. SEARCH FEATURE

const searchLink = document.querySelector(".nav-option:nth-child(2) a");

if (searchLink) {
    searchLink.addEventListener("click", (event) => {
        event.preventDefault();

        const searchTerm = prompt("Search for a song or artist:");

        if (!searchTerm) return;

        const term = searchTerm.toLowerCase();

        let found = false;

        cards.forEach((card, index) => {
            const song = songs[index];

            const matches =
                song.title.toLowerCase().includes(term) ||
                song.artist.toLowerCase().includes(term);

            card.style.display = matches ? "" : "none";

            if (matches) found = true;
        });

        showToast(found ? "Search results updated" : "No songs found");
    });
}


// 18. TOAST NOTIFICATIONS

function showToast(message) {
    const oldToast = document.querySelector(".toast");

    if (oldToast) {
        oldToast.remove();
    }

    const toast = document.createElement("div");

    toast.className = "toast";
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 2000);
}


// 19. INITIAL SETUP

updateSong();
addToRecentlyPlayed(songs[currentSongIndex]);
