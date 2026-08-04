/* ============================================
   SONICFLOW MUSIC PLAYER - JavaScript
   CodeAlpha Internship - Task 4
   ============================================ */

class MusicPlayer {
    constructor() {
        this.audio = document.getElementById('audioPlayer');
        this.playlist = [];
        this.currentIndex = 0;
        this.isPlaying = false;
        this.isShuffled = false;
        this.repeatMode = 0; // 0: none, 1: all, 2: one
        this.volume = 0.7;

        // Default demo tracks (using reliable audio samples)
        this.defaultTracks = [
            {
                title: 'Midnight Dreams',
                artist: 'Luna Echo',
                src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
                cover: 'https://picsum.photos/id/453/400/400',
                duration: '6:12'
            },
            {
                title: 'Ocean Waves',
                artist: 'Coastal Vibes',
                src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
                cover: 'https://picsum.photos/id/1015/400/400',
                duration: '7:05'
            },
            {
                title: 'Urban Nights',
                artist: 'City Lights',
                src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
                cover: 'https://picsum.photos/id/1048/400/400',
                duration: '5:48'
            },
            {
                title: 'Mountain Air',
                artist: 'Nature Sounds',
                src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
                cover: 'https://picsum.photos/id/1016/400/400',
                duration: '6:33'
            },
            {
                title: 'Digital Pulse',
                artist: 'Tech Beats',
                src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
                cover: 'https://picsum.photos/id/119/400/400',
                duration: '5:21'
            }
        ];

        this.init();
    }

    init() {
        this.loadDefaultTracks();
        this.setupEventListeners();
        this.loadTrack(0);
        this.updateVolumeUI();
    }

    loadDefaultTracks() {
        this.playlist = [...this.defaultTracks];
        this.renderPlaylist();
    }

    // Render Playlist
    renderPlaylist() {
        const playlistEl = document.getElementById('playlist');
        playlistEl.innerHTML = '';

        this.playlist.forEach((track, index) => {
            const li = document.createElement('li');
            li.className = `playlist-item ${index === this.currentIndex ? 'active' : ''}`;
            li.innerHTML = `
                <span class="playlist-item-number">${index + 1}</span>
                <div class="playlist-item-info">
                    <div class="playlist-item-title">${track.title}</div>
                    <div class="playlist-item-artist">${track.artist}</div>
                </div>
                <span class="playlist-item-duration">${track.duration || '--:--'}</span>
                <span class="playlist-item-playing"><i class="fas fa-volume-up"></i></span>
            `;
            li.addEventListener('click', () => this.playTrack(index));
            playlistEl.appendChild(li);
        });
    }

    // Load Track
    loadTrack(index) {
        if (index < 0 || index >= this.playlist.length) return;

        this.currentIndex = index;
        const track = this.playlist[index];

        this.audio.src = track.src;
        this.audio.load();

        // Update UI
        document.getElementById('songTitle').textContent = track.title;
        document.getElementById('songArtist').textContent = track.artist;
        document.getElementById('albumArtImg').src = track.cover;
        document.getElementById('duration').textContent = track.duration || '0:00';
        document.getElementById('currentTime').textContent = '0:00';
        document.getElementById('progressFill').style.width = '0%';

        this.renderPlaylist();

        // If was playing, continue playing new track
        if (this.isPlaying) {
            this.play();
        }
    }

    playTrack(index) {
        this.loadTrack(index);
        this.play();
    }

    // Play / Pause
    play() {
        this.audio.play().then(() => {
            this.isPlaying = true;
            this.updatePlayButton();
            document.getElementById('albumArt').classList.add('playing');
        }).catch(err => {
            console.log('Audio play error:', err);
            // Show user-friendly message for CORS or network issues
            if (err.name === 'NotAllowedError') {
                alert('Click play again to start audio (browser autoplay policy).');
            }
        });
    }

    pause() {
        this.audio.pause();
        this.isPlaying = false;
        this.updatePlayButton();
        document.getElementById('albumArt').classList.remove('playing');
    }

    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    updatePlayButton() {
        const icon = document.getElementById('playIcon');
        icon.className = this.isPlaying ? 'fas fa-pause' : 'fas fa-play';
    }

    // Next / Previous
    next() {
        let nextIndex;

        if (this.isShuffled) {
            nextIndex = Math.floor(Math.random() * this.playlist.length);
        } else {
            nextIndex = (this.currentIndex + 1) % this.playlist.length;
        }

        this.loadTrack(nextIndex);
        if (this.isPlaying) this.play();
    }

    prev() {
        let prevIndex = (this.currentIndex - 1 + this.playlist.length) % this.playlist.length;
        this.loadTrack(prevIndex);
        if (this.isPlaying) this.play();
    }

    // Shuffle
    toggleShuffle() {
        this.isShuffled = !this.isShuffled;
        document.getElementById('shuffleBtn').classList.toggle('active', this.isShuffled);
    }

    // Repeat
    toggleRepeat() {
        this.repeatMode = (this.repeatMode + 1) % 3;
        const btn = document.getElementById('repeatBtn');
        const icon = btn.querySelector('i');

        btn.classList.remove('active');
        icon.className = 'fas fa-redo';

        if (this.repeatMode === 1) {
            btn.classList.add('active');
        } else if (this.repeatMode === 2) {
            btn.classList.add('active');
            icon.className = 'fas fa-redo-alt';
        }
    }

    // Progress Bar
    updateProgress() {
        if (!this.audio.duration) return;

        const percent = (this.audio.currentTime / this.audio.duration) * 100;
        document.getElementById('progressFill').style.width = percent + '%';
        document.getElementById('currentTime').textContent = this.formatTime(this.audio.currentTime);

        if (this.audio.duration && !isNaN(this.audio.duration)) {
            document.getElementById('duration').textContent = this.formatTime(this.audio.duration);
        }
    }

    seek(e) {
        const bar = document.getElementById('progressBar');
        const rect = bar.getBoundingClientRect();
        const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));

        if (this.audio.duration) {
            this.audio.currentTime = percent * this.audio.duration;
        }
    }

    // Volume
    setVolume(e) {
        const bar = document.getElementById('volumeBar');
        const rect = bar.getBoundingClientRect();
        const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));

        this.volume = percent;
        this.audio.volume = this.volume;
        this.updateVolumeUI();
    }

    updateVolumeUI() {
        document.getElementById('volumeFill').style.width = (this.volume * 100) + '%';

        const icon = document.getElementById('volumeIcon');
        if (this.volume === 0) {
            icon.className = 'fas fa-volume-mute';
        } else if (this.volume < 0.5) {
            icon.className = 'fas fa-volume-down';
        } else {
            icon.className = 'fas fa-volume-up';
        }
    }

    toggleMute() {
        if (this.audio.volume > 0) {
            this.lastVolume = this.audio.volume;
            this.audio.volume = 0;
            this.volume = 0;
        } else {
            this.audio.volume = this.lastVolume || 0.7;
            this.volume = this.audio.volume;
        }
        this.updateVolumeUI();
    }

    // File Upload
    handleFileUpload(e) {
        const files = Array.from(e.target.files);

        files.forEach(file => {
            if (file.type.startsWith('audio/')) {
                const url = URL.createObjectURL(file);
                const track = {
                    title: file.name.replace(/\.[^/.]+$/, ''),
                    artist: 'Local File',
                    src: url,
                    cover: `https://picsum.photos/id/${Math.floor(Math.random() * 200)}/400/400`,
                    duration: '--:--'
                };
                this.playlist.push(track);
            }
        });

        this.renderPlaylist();

        // If first upload and nothing playing, load it
        if (this.playlist.length === files.length) {
            this.loadTrack(0);
        }
    }

    // Format Time
    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Event Listeners
    setupEventListeners() {
        // Play/Pause
        document.getElementById('playPauseBtn').addEventListener('click', () => this.togglePlay());

        // Next/Prev
        document.getElementById('nextBtn').addEventListener('click', () => this.next());
        document.getElementById('prevBtn').addEventListener('click', () => this.prev());

        // Shuffle/Repeat
        document.getElementById('shuffleBtn').addEventListener('click', () => this.toggleShuffle());
        document.getElementById('repeatBtn').addEventListener('click', () => this.toggleRepeat());

        // Progress
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.handleTrackEnd());
        this.audio.addEventListener('loadedmetadata', () => this.updateProgress());

        document.getElementById('progressBar').addEventListener('click', (e) => this.seek(e));

        // Volume
        document.getElementById('volumeBar').addEventListener('click', (e) => this.setVolume(e));
        document.getElementById('muteBtn').addEventListener('click', () => this.toggleMute());

        // File Upload
        document.getElementById('fileUpload').addEventListener('change', (e) => this.handleFileUpload(e));

        // Sidebar Toggle
        document.getElementById('menuToggle').addEventListener('click', () => {
            document.getElementById('sidebar').classList.add('open');
        });

        document.getElementById('sidebarClose').addEventListener('click', () => {
            document.getElementById('sidebar').classList.remove('open');
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT') return;

            switch(e.code) {
                case 'Space':
                    e.preventDefault();
                    this.togglePlay();
                    break;
                case 'ArrowRight':
                    this.next();
                    break;
                case 'ArrowLeft':
                    this.prev();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.volume = Math.min(1, this.volume + 0.1);
                    this.audio.volume = this.volume;
                    this.updateVolumeUI();
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.volume = Math.max(0, this.volume - 0.1);
                    this.audio.volume = this.volume;
                    this.updateVolumeUI();
                    break;
            }
        });

        // Set initial volume
        this.audio.volume = this.volume;
    }

    handleTrackEnd() {
        if (this.repeatMode === 2) {
            // Repeat one
            this.audio.currentTime = 0;
            this.play();
        } else if (this.repeatMode === 1 || this.currentIndex < this.playlist.length - 1) {
            // Repeat all or next track
            this.next();
        } else {
            // Stop
            this.pause();
            this.audio.currentTime = 0;
            document.getElementById('progressFill').style.width = '0%';
        }
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new MusicPlayer();
});