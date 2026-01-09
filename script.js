// Admin password
const ADMIN_PASSWORD = "OBMB#100";

// Sample songs data (In a real application, this would come from an API)
const defaultSongsData = [
    {
        id: 1,
        title: "සුන්දර සවන්",
        artist: "කලාකරු 01",
        category: "pop",
        cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        video: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    {
        id: 2,
        title: "මල්වන මත",
        artist: "කලාකරු 02",
        category: "rock",
        cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        video: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    {
        id: 3,
        title: "රාත්‍රියේ රෑ",
        artist: "කලාකරු 03",
        category: "electronic",
        cover: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        video: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    {
        id: 4,
        title: "සිහිනය",
        artist: "කලාකරු 04",
        category: "classical",
        cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
        video: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    {
        id: 5,
        title: "උදාව",
        artist: "කලාකරු 05",
        category: "folk",
        cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
        video: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    {
        id: 6,
        title: "සමුගැනීම",
        artist: "කලාකරු 06",
        category: "jazz",
        cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400",
        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
        video: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    }
];

// Load songs from localStorage or use default
let songsData = [];
let currentSongIndex = 0;
let currentSongs = [];
let isPlaying = false;
let currentFilter = 'all';

// DOM Elements
const songsGrid = document.getElementById('songsGrid');
const audioElement = document.getElementById('audioElement');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const progress = document.getElementById('progress');
const progressBar = document.querySelector('.progress-bar');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const volumeControl = document.getElementById('volumeControl');
const downloadBtn = document.getElementById('downloadBtn');
const pdfBtn = document.getElementById('pdfBtn');
const videoBtn = document.getElementById('videoBtn');
const videoModal = document.getElementById('videoModal');
const sectionTitle = document.getElementById('sectionTitle');
const closeModal = document.getElementById('closeModal');
const videoFrame = document.getElementById('videoFrame');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const playerTitle = document.getElementById('playerTitle');
const playerArtist = document.getElementById('playerArtist');
const playerCover = document.getElementById('playerCover');
const addSongBtn = document.getElementById('addSongBtn');
const adminBtn = document.getElementById('adminBtn');
const addSongModal = document.getElementById('addSongModal');
const closeAddModal = document.getElementById('closeAddModal');
const adminLoginModal = document.getElementById('adminLoginModal');
const adminPanelModal = document.getElementById('adminPanelModal');
const closeAdminLogin = document.getElementById('closeAdminLogin');
const closeAdminPanel = document.getElementById('closeAdminPanel');
const adminLoginForm = document.getElementById('adminLoginForm');
const uploadForm = document.getElementById('uploadForm');
const manualForm = document.getElementById('manualForm');
const adminSongsList = document.getElementById('adminSongsList');

// Load songs from localStorage
function loadSongsFromStorage() {
    const storedSongs = localStorage.getItem('musicHubSongs');
    if (storedSongs) {
        songsData = JSON.parse(storedSongs);
        // Migrate old songs without category
        songsData = songsData.map(song => {
            if (!song.category) {
                song.category = 'other';
            }
            return song;
        });
    } else {
        songsData = [...defaultSongsData];
        saveSongsToStorage();
    }
    applyFilter();
}

// Save songs to localStorage
function saveSongsToStorage() {
    localStorage.setItem('musicHubSongs', JSON.stringify(songsData));
}

// Get next ID
function getNextId() {
    return songsData.length > 0 ? Math.max(...songsData.map(s => s.id)) + 1 : 1;
}

// Initialize
function init() {
    loadSongsFromStorage();
    renderSongs(songsData);
    setupEventListeners();
    audioElement.volume = volumeControl.value / 100;
}

// Render Songs
function renderSongs(songs) {
    songsGrid.innerHTML = '';
    
    if (songs.length === 0) {
        songsGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 50px; color: var(--text-secondary);">ගීත හමු නොවීය (No songs found)</div>';
        return;
    }

    songs.forEach((song, index) => {
        const songCard = document.createElement('div');
        songCard.className = 'song-card';
        
        // Handle local file URLs (blob URLs)
        const coverSrc = song.cover || 'https://via.placeholder.com/400x400?text=Music';
        const audioSrc = song.audio;
        
        songCard.innerHTML = `
            <img src="${coverSrc}" alt="${song.title}" onerror="this.src='https://via.placeholder.com/400x400?text=Music'">
            <h3>${song.title}</h3>
            <p>${song.artist}</p>
            <div class="song-actions">
                <button class="song-action-btn" onclick="playSong(${index})">
                    <i class="fas fa-play"></i> වාදනය
                </button>
                <button class="song-action-btn" onclick="downloadSong(${index})">
                    <i class="fas fa-download"></i> බාගත
                </button>
            </div>
        `;
        songCard.addEventListener('click', (e) => {
            if (!e.target.closest('.song-action-btn')) {
                playSong(index);
            }
        });
        songsGrid.appendChild(songCard);
    });
}

// Play Song
function playSong(index) {
    currentSongIndex = index;
    const song = currentSongs[index];
    
    audioElement.src = song.audio;
    playerTitle.textContent = song.title;
    playerArtist.textContent = song.artist;
    playerCover.src = song.cover || 'https://via.placeholder.com/60?text=Music';
    
    audioElement.play()
        .then(() => {
            isPlaying = true;
            updatePlayPauseButton();
        })
        .catch(err => {
            console.error('Playback failed:', err);
            alert('ගීතය වාදනය කිරීමට නොහැකි විය (Unable to play song)');
        });
}

// Update Play/Pause Button
function updatePlayPauseButton() {
    const icon = playPauseBtn.querySelector('i');
    icon.className = isPlaying ? 'fas fa-pause' : 'fas fa-play';
}

// Toggle Play/Pause
playPauseBtn.addEventListener('click', () => {
    if (audioElement.paused) {
        if (audioElement.src) {
            audioElement.play();
            isPlaying = true;
        } else {
            if (currentSongs.length > 0) {
                playSong(0);
            }
        }
    } else {
        audioElement.pause();
        isPlaying = false;
    }
    updatePlayPauseButton();
});

// Previous Song
prevBtn.addEventListener('click', () => {
    if (currentSongs.length === 0) return;
    if (currentSongIndex > 0) {
        playSong(currentSongIndex - 1);
    } else {
        playSong(currentSongs.length - 1);
    }
});

// Next Song
nextBtn.addEventListener('click', () => {
    if (currentSongs.length === 0) return;
    if (currentSongIndex < currentSongs.length - 1) {
        playSong(currentSongIndex + 1);
    } else {
        playSong(0);
    }
});

// Progress Bar Update
audioElement.addEventListener('timeupdate', () => {
    const progressPercent = (audioElement.currentTime / audioElement.duration) * 100;
    progress.style.width = progressPercent + '%';
    currentTimeEl.textContent = formatTime(audioElement.currentTime);
    
    if (audioElement.duration) {
        durationEl.textContent = formatTime(audioElement.duration);
    }
});

// Seek on Progress Bar Click
progressBar.addEventListener('click', (e) => {
    const width = progressBar.clientWidth;
    const clickX = e.offsetX;
    const duration = audioElement.duration;
    audioElement.currentTime = (clickX / width) * duration;
});

// Volume Control
volumeControl.addEventListener('input', (e) => {
    audioElement.volume = e.target.value / 100;
});

// Download Song
function downloadSong(index) {
    const song = currentSongs[index];
    
    // If it's a blob URL (local file), download directly
    if (song.audio.startsWith('blob:')) {
        const link = document.createElement('a');
        link.href = song.audio;
        link.download = `${song.title} - ${song.artist}.mp3`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } else {
        // For remote URLs, try to download
        const link = document.createElement('a');
        link.href = song.audio;
        link.download = `${song.title} - ${song.artist}.mp3`;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

downloadBtn.addEventListener('click', () => {
    if (currentSongs[currentSongIndex]) {
        downloadSong(currentSongIndex);
    }
});

// PDF Download
function downloadSongPDF(index) {
    const song = currentSongs[index];
    
    // Create PDF content using jsPDF-like approach (simplified)
    const pdfContent = `
ගීතයේ නම (Song Title): ${song.title}
කලාකරු (Artist): ${song.artist}
කාණ්ඩය (Category): ${song.category || 'N/A'}
විස්තර (Details):
- Audio URL: ${song.audio}
${song.video ? `- Video URL: ${song.video}` : ''}
${song.cover ? `- Cover Image: ${song.cover}` : ''}

Generated from Music Hub
Date: ${new Date().toLocaleString('si-LK')}
    `;
    
    // Create blob and download
    const blob = new Blob([pdfContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${song.title} - ${song.artist}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // For actual PDF, we'd need a library like jsPDF, but for now using text file
    alert('ගීතයේ විස්තර text file ලෙස බාගත කරන ලදී (Song details downloaded as text file)');
}

pdfBtn.addEventListener('click', () => {
    if (currentSongs[currentSongIndex]) {
        downloadSongPDF(currentSongIndex);
    }
});

// Category Filtering
function filterByCategory(category) {
    currentFilter = category;
    
    // Update active button
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-category="${category}"]`).classList.add('active');
    
    applyFilter();
}

function applyFilter() {
    let filtered = [...songsData];
    
    switch(currentFilter) {
        case 'video':
            filtered = songsData.filter(song => song.video && song.video.trim() !== '');
            sectionTitle.textContent = 'වීඩියෝ ගීත (Video Songs)';
            break;
        case 'local':
            filtered = songsData.filter(song => song.isLocal || song.audio.startsWith('blob:'));
            sectionTitle.textContent = 'ප්‍රදේශීය ගීත (Local Songs)';
            break;
        case 'download':
            filtered = songsData.filter(song => song.audio && !song.audio.startsWith('blob:'));
            sectionTitle.textContent = 'බාගත කළ හැකි ගීත (Downloadable Songs)';
            break;
        default:
            filtered = songsData;
            sectionTitle.textContent = 'ප්‍රධාන ගීත (Featured Songs)';
    }
    
    currentSongs = filtered;
    renderSongs(filtered);
}

// Video Modal
videoBtn.addEventListener('click', () => {
    if (currentSongs[currentSongIndex]) {
        const song = currentSongs[currentSongIndex];
        if (song.video) {
            // Convert YouTube URLs to embed format if needed
            let videoUrl = song.video;
            if (videoUrl.includes('youtube.com/watch?v=')) {
                videoUrl = videoUrl.replace('youtube.com/watch?v=', 'youtube.com/embed/');
            } else if (videoUrl.includes('youtu.be/')) {
                videoUrl = videoUrl.replace('youtu.be/', 'youtube.com/embed/');
            }
            videoFrame.src = videoUrl;
            videoModal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        } else {
            alert('මෙම ගීතයට වීඩියෝ නොමැත (No video available for this song)');
        }
    }
});

closeModal.addEventListener('click', () => {
    videoModal.style.display = 'none';
    videoFrame.src = '';
    document.body.style.overflow = 'auto';
});

window.addEventListener('click', (e) => {
    if (e.target === videoModal) {
        videoModal.style.display = 'none';
        videoFrame.src = '';
        document.body.style.overflow = 'auto';
    }
});

// Search Functionality
function searchSongs(query) {
    if (!query.trim()) {
        applyFilter();
        return;
    }

    const lowerQuery = query.toLowerCase();
    let filtered = [...songsData];
    
    // Apply current filter first
    switch(currentFilter) {
        case 'video':
            filtered = songsData.filter(song => song.video && song.video.trim() !== '');
            break;
        case 'local':
            filtered = songsData.filter(song => song.isLocal || song.audio.startsWith('blob:'));
            break;
        case 'download':
            filtered = songsData.filter(song => song.audio && !song.audio.startsWith('blob:'));
            break;
    }
    
    // Then apply search
    currentSongs = filtered.filter(song => 
        song.title.toLowerCase().includes(lowerQuery) ||
        song.artist.toLowerCase().includes(lowerQuery) ||
        (song.category && song.category.toLowerCase().includes(lowerQuery))
    );
    
    renderSongs(currentSongs);
}

searchBtn.addEventListener('click', () => {
    searchSongs(searchInput.value);
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchSongs(searchInput.value);
    }
});

// Auto-play next song
audioElement.addEventListener('ended', () => {
    if (currentSongs.length === 0) return;
    if (currentSongIndex < currentSongs.length - 1) {
        playSong(currentSongIndex + 1);
    } else {
        isPlaying = false;
        updatePlayPauseButton();
    }
});

// Format Time
function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Add Song Modal
addSongBtn.addEventListener('click', () => {
    addSongModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
});

closeAddModal.addEventListener('click', () => {
    addSongModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    uploadForm.reset();
    manualForm.reset();
});

window.addEventListener('click', (e) => {
    if (e.target === addSongModal) {
        addSongModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        uploadForm.reset();
        manualForm.reset();
    }
});

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(tab + 'Tab').classList.add('active');
    });
});

// File Upload Form
uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const title = document.getElementById('uploadTitle').value;
    const artist = document.getElementById('uploadArtist').value;
    const audioFile = document.getElementById('audioFile').files[0];
    const coverFile = document.getElementById('coverFile').files[0];
    const videoFile = document.getElementById('videoFile').files[0];
    
    if (!audioFile) {
        alert('කරුණාකර audio file එකක් තෝරන්න (Please select an audio file)');
        return;
    }
    
    try {
        // Create blob URLs for files
        const audioUrl = URL.createObjectURL(audioFile);
        let coverUrl = 'https://via.placeholder.com/400x400?text=Music';
        let videoUrl = null;
        
        if (coverFile) {
            coverUrl = URL.createObjectURL(coverFile);
        }
        
        if (videoFile) {
            videoUrl = URL.createObjectURL(videoFile);
        }
        
        const category = document.getElementById('uploadCategory').value;
        
        const newSong = {
            id: getNextId(),
            title: title,
            artist: artist,
            category: category,
            cover: coverUrl,
            audio: audioUrl,
            video: videoUrl,
            isLocal: true
        };
        
        songsData.push(newSong);
        saveSongsToStorage();
        applyFilter();
        
        alert('ගීතය සාර්ථකව එකතු කරන ලදී! (Song added successfully!)');
        addSongModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        uploadForm.reset();
    } catch (error) {
        console.error('Error uploading file:', error);
        alert('ගීතය එකතු කිරීමේ දෝෂයක් (Error adding song)');
    }
});

// Manual Entry Form
manualForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('manualTitle').value;
    const artist = document.getElementById('manualArtist').value;
    const audioUrl = document.getElementById('manualAudio').value;
    const coverUrl = document.getElementById('manualCover').value || 'https://via.placeholder.com/400x400?text=Music';
    const videoUrl = document.getElementById('manualVideo').value || null;
    
    const category = document.getElementById('manualCategory').value;
    
    const newSong = {
        id: getNextId(),
        title: title,
        artist: artist,
        category: category,
        cover: coverUrl,
        audio: audioUrl,
        video: videoUrl
    };
    
    songsData.push(newSong);
    saveSongsToStorage();
    applyFilter();
    
    alert('ගීතය සාර්ථකව එකතු කරන ලදී! (Song added successfully!)');
    addSongModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    manualForm.reset();
});

// Admin Login
adminBtn.addEventListener('click', () => {
    adminLoginModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    document.getElementById('adminPassword').value = '';
    document.getElementById('adminError').textContent = '';
});

closeAdminLogin.addEventListener('click', () => {
    adminLoginModal.style.display = 'none';
    document.body.style.overflow = 'auto';
});

adminLoginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const password = document.getElementById('adminPassword').value;
    const errorEl = document.getElementById('adminError');
    
    if (password === ADMIN_PASSWORD) {
        adminLoginModal.style.display = 'none';
        adminPanelModal.style.display = 'block';
        loadAdminSongs();
    } else {
        errorEl.textContent = 'වැරදි password! (Wrong password!)';
    }
});

closeAdminPanel.addEventListener('click', () => {
    adminPanelModal.style.display = 'none';
    document.body.style.overflow = 'auto';
});

window.addEventListener('click', (e) => {
    if (e.target === adminLoginModal) {
        adminLoginModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    if (e.target === adminPanelModal) {
        adminPanelModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Load Admin Songs
function loadAdminSongs() {
    adminSongsList.innerHTML = '';
    
    if (songsData.length === 0) {
        adminSongsList.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">ගීත නොමැත (No songs)</p>';
        return;
    }
    
    songsData.forEach((song, index) => {
        const songItem = document.createElement('div');
        songItem.className = 'admin-song-item';
        songItem.innerHTML = `
            <div class="admin-song-info">
                <h4>${song.title}</h4>
                <p>${song.artist}</p>
            </div>
            <div class="admin-song-actions">
                <button class="admin-delete-btn" onclick="deleteSong(${song.id})">
                    <i class="fas fa-trash"></i> මකන්න
                </button>
            </div>
        `;
        adminSongsList.appendChild(songItem);
    });
}

// Delete Song
function deleteSong(id) {
    if (confirm('ඔබට මෙම ගීතය මකා දැමීමට අවශ්‍යද? (Are you sure you want to delete this song?)')) {
        songsData = songsData.filter(song => song.id !== id);
        saveSongsToStorage();
        applyFilter();
        loadAdminSongs();
        alert('ගීතය මකා දමන ලදී (Song deleted)');
    }
}

// Open Add Song Modal from Admin Panel
function openAddSongModal() {
    adminPanelModal.style.display = 'none';
    addSongModal.style.display = 'block';
}

// Reload all songs
function loadAllSongs() {
    loadSongsFromStorage();
    applyFilter();
    loadAdminSongs();
    alert('ගීත අලුතින් පූරණය කරන ලදී (Songs reloaded)');
}

// Setup Event Listeners
function setupEventListeners() {
    // Additional event listeners can be added here if needed
}

// Initialize the app
init();

// Make functions globally available for inline onclick handlers
window.playSong = playSong;
window.downloadSong = downloadSong;
window.deleteSong = deleteSong;
window.openAddSongModal = openAddSongModal;
window.loadAllSongs = loadAllSongs;
window.filterByCategory = filterByCategory;
