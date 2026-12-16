const audio = document.querySelector("#audio");
const playlist = document.querySelector("#playlist");
const trackTitle = document.querySelector("#track-title");
const trackArtist = document.querySelector("#track-artist");
const playButton = document.querySelector("#play-button");
const progressBar = document.querySelector("#progress");
const songCount = document.querySelector("#song-count");

let songs = [];
let currentSongIndex = -1;
let shuffleEnabled = false;

function displayPlaylist() {
    playlist.replaceChildren();

    songCount.textContent =
        `${songs.length} TRACK${songs.length === 1 ? "" : "S"}`;

    if (songs.length === 0) {
        const message = document.createElement("li");
        message.textContent = "No MP3 files found in Song/";
        playlist.append(message);
        return;
    }

    songs.forEach((song, index) => {
        const item = document.createElement("li");

        item.textContent = `${String(index + 1).padStart(2, "0")}  ${song.title}`;

        item.addEventListener("click", () => {
            loadSong(index, true);
        });

        playlist.append(item);
    });

    highlightCurrentSong();
}

function highlightCurrentSong() {
    const playlistItems = playlist.querySelectorAll("li");

    playlistItems.forEach((item, index) => {
        item.classList.toggle("active", index === currentSongIndex);
    });
}

function loadSong(index, autoPlay = false) {
    if (songs.length === 0) {
        return;
    }

    currentSongIndex = (index + songs.length) % songs.length;

    const song = songs[currentSongIndex];

    // Encode spaces and other URL characters in filenames.
    // new URL() also makes the path relative to this page (/bio/).
    audio.src = new URL(song.src, document.baseURI).href;
    audio.load();
    trackTitle.textContent = song.title;
    trackArtist.textContent = song.artist || "NotMonk playlist";

    highlightCurrentSong();

    if (autoPlay) {
        audio.play().catch(() => {
            playButton.textContent = "▶";
        });
    }
}

function playNextSong() {
    if (songs.length === 0) {
        return;
    }

    let nextIndex = currentSongIndex + 1;

    if (shuffleEnabled && songs.length > 1) {
        do {
            nextIndex = Math.floor(Math.random() * songs.length);
        } while (nextIndex === currentSongIndex);
    }

    loadSong(nextIndex, true);
}

function loadPlaylist() {
    // songs.js (made by generate-songs.py) works online and when index.html is double-clicked.
    songs = window.SONGS || [];

    displayPlaylist();

    if (songs.length > 0) {
        loadSong(0);
    } else {
        trackTitle.textContent = "No songs found";
        trackArtist.textContent = "Add MP3s to Song/ and run generate-songs.py";
    }
}

playButton.addEventListener("click", () => {
    if (currentSongIndex === -1 && songs.length > 0) {
        loadSong(0);
    }

    if (audio.paused) {
        audio.play().catch((error) => console.error("Playback failed:", error));
    } else {
        audio.pause();
    }
});

audio.addEventListener("play", () => {
    playButton.textContent = "Ⅱ";
});

audio.addEventListener("pause", () => {
    playButton.textContent = "▶";
});

audio.addEventListener("ended", playNextSong);

document.querySelector("#previous-button").addEventListener("click", () => {
    loadSong(currentSongIndex - 1, true);
});

document.querySelector("#next-button").addEventListener("click", playNextSong);

document.querySelector("#shuffle-button").addEventListener("click", (event) => {
    shuffleEnabled = !shuffleEnabled;
    event.currentTarget.classList.toggle("active", shuffleEnabled);
});

document.querySelector("#mute-button").addEventListener("click", () => {
    audio.muted = !audio.muted;

    document.querySelector("#mute-button").textContent =
        audio.muted ? "×" : "◖))";
});

audio.addEventListener("timeupdate", () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
        progressBar.value = (audio.currentTime / audio.duration) * 1000;
    }
});

progressBar.addEventListener("input", () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = (progressBar.value / 1000) * audio.duration;
    }
});

loadPlaylist();


// Show a useful message if the browser cannot load or decode the MP3.
audio.addEventListener("error", () => {
    const mediaError = audio.error;
    console.error("Could not load music file:", audio.currentSrc, mediaError);

    trackTitle.textContent = "Couldn't load song";
    trackArtist.textContent = "Check Song/ filename and GitHub upload";
    playButton.textContent = "▶";
});
