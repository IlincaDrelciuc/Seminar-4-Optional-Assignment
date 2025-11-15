let albumData = [];

document.addEventListener("DOMContentLoaded", async () => {
    // Fetch JSON data
    const response = await fetch('library.json');
    albumData = await response.json();

    const albumGrid = document.getElementById('albumGrid');
    const searchInput = document.getElementById('searchInput');

    const renderAlbums = (albums) => {
        albumGrid.innerHTML = '';
        albums.forEach(album => {
            const col = document.createElement('div');
            col.className = 'col-xl-2 col-md-3 col-sm-6 col-12 mb-4';

            col.innerHTML = `
            <div class="card h-100" data-id="${album.id}">
                <img src="assets/img/${album.thumbnail}" class="card-img-top" alt="${album.album}">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${album.artist}</h5>
                    <p class="card-text">${album.album}</p>
                    <div class="mt-auto card-footer p-0 border-0">
                        <button class="btn btn-primary w-100 tracklist-btn">View Tracklist</button>
                    </div>
                </div>
            </div>`;
            albumGrid.appendChild(col);
        });
    };

    renderAlbums(albumData);

    // Search functionality
    searchInput.addEventListener('input', () => {
        const query = searchInput.value.toLowerCase();
        const filtered = albumData.filter(album =>
            album.artist.toLowerCase().includes(query) || album.album.toLowerCase().includes(query)
        );
        renderAlbums(filtered);
    });

    // Sorting
    document.getElementById('sortArtist').addEventListener('click', () => {
        const sorted = [...albumData].sort((a, b) => a.artist.localeCompare(b.artist));
        renderAlbums(sorted);
    });

    document.getElementById('sortAlbum').addEventListener('click', () => {
        const sorted = [...albumData].sort((a, b) => a.album.localeCompare(b.album));
        renderAlbums(sorted);
    });

    document.getElementById('sortTracksAsc').addEventListener('click', () => {
        const sorted = [...albumData].sort((a, b) => a.tracklist.length - b.tracklist.length);
        renderAlbums(sorted);
    });

    document.getElementById('sortTracksDesc').addEventListener('click', () => {
        const sorted = [...albumData].sort((a, b) => b.tracklist.length - a.tracklist.length);
        renderAlbums(sorted);
    });

    // Modal
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    const spotifyBtn = document.getElementById('spotifyBtn');
    const modal = new bootstrap.Modal(document.getElementById('tracklistModal'));

    albumGrid.addEventListener('click', (e) => {
        if (e.target.classList.contains('tracklist-btn')) {
            const albumCard = e.target.closest('.card');
            const albumId = parseInt(albumCard.dataset.id);
            const album = albumData.find(a => a.id === albumId);

            // Modal title
            modalTitle.textContent = `${album.artist} - ${album.album}`;

            // Track statistics
            let totalTracks = album.tracklist.length;
            let totalSeconds = album.tracklist.reduce((sum, t) => {
                const [min, sec] = t.trackLength.split(':').map(Number);
                return sum + min * 60 + sec;
            }, 0);
            const avgSeconds = Math.floor(totalSeconds / totalTracks);

            const formatTime = (s) => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
            const longest = album.tracklist.reduce((a,b) => {
                const aSec = a.trackLength.split(':').reduce((p,c,i) => p*60 + Number(c),0);
                const bSec = b.trackLength.split(':').reduce((p,c,i) => p*60 + Number(c),0);
                return aSec > bSec ? a : b;
            });
            const shortest = album.tracklist.reduce((a,b) => {
                const aSec = a.trackLength.split(':').reduce((p,c,i) => p*60 + Number(c),0);
                const bSec = b.trackLength.split(':').reduce((p,c,i) => p*60 + Number(c),0);
                return aSec < bSec ? a : b;
            });

            modalBody.innerHTML = `
                <p><strong>Total Tracks:</strong> ${totalTracks}</p>
                <p><strong>Total Duration:</strong> ${formatTime(totalSeconds)}</p>
                <p><strong>Average Track Length:</strong> ${formatTime(avgSeconds)}</p>
                <p><strong>Longest Track:</strong> ${longest.title} (${longest.trackLength})</p>
                <p><strong>Shortest Track:</strong> ${shortest.title} (${shortest.trackLength})</p>
                <table class="table table-striped tracklist-table mt-3">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Title</th>
                            <th>Length</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${album.tracklist.map(t => `
                            <tr>
                                <td>${t.number}</td>
                                <td><a href="${t.url}" target="_blank">${t.title}</a></td>
                                <td>${t.trackLength}</td>
                            </tr>`).join('')}
                    </tbody>
                </table>
            `;

            // Spotify play button -> first track
            spotifyBtn.href = album.tracklist[0].url;

            modal.show();
        }
    });
});
