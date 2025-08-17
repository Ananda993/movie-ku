// API key OMDb Anda
const API_KEY = '249f499c';
const API_URL = 'https://www.omdbapi.com/';

const moviesContainer = document.getElementById('movies');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const btnLeft = document.getElementById('scrollLeft');
const btnRight = document.getElementById('scrollRight');
const sectionTitle = document.getElementById('sectionTitle');

// Fetch movies by release year (aggregates from several search seeds)
async function fetchMoviesByYear(year = 2025, minResults = 20) {
    moviesContainer.innerHTML = '<p style="color:#fff;">Loading 2025 releases...</p>';
    const seeds = ['the', 'a', 'new', 'love']; // simple seeds to discover titles
    const map = new Map(); // imdbID -> movie
    try {
        for (const seed of seeds) {
            for (let page = 1; page <= 2; page++) { // cap pages to avoid many requests
                const url = `${API_URL}?s=${encodeURIComponent(seed)}&type=movie&y=${year}&page=${page}&apikey=${API_KEY}`;
                const res = await fetch(url);
                const data = await res.json();
                if (data.Response === 'True') {
                    for (const m of data.Search) {
                        if (!map.has(m.imdbID)) map.set(m.imdbID, m);
                    }
                    if (map.size >= minResults) break;
                } else if (data.Error === 'Too many results.') {
                    // ignore; try next seed
                } else {
                    // no results for this seed/page; continue
                }
            }
            if (map.size >= minResults) break;
        }
        const list = Array.from(map.values());
        if (list.length) {
            renderMovies(list);
        } else {
            moviesContainer.innerHTML = `<p style="color:#fff;">No movies found for ${year}.</p>`;
        }
    } catch (e) {
        moviesContainer.innerHTML = '<p style="color:#fff;">Failed to fetch data.</p>';
    }
}

// Fetch movies by keyword
async function fetchMovies(keyword = 'popular') {
    moviesContainer.innerHTML = '<p style="color:#fff;">Loading...</p>';
    try {
        const res = await fetch(`${API_URL}?s=${encodeURIComponent(keyword)}&apikey=${API_KEY}`);
        const data = await res.json();
        if (data.Response === 'True') {
            renderMovies(data.Search);
        } else {
            moviesContainer.innerHTML = `<p style="color:#fff;">${data.Error}</p>`;
        }
    } catch (err) {
        moviesContainer.innerHTML = '<p style="color:#fff;">Failed to fetch data.</p>';
    }
}

// Render movie cards horizontally
function renderMovies(movies) {
    moviesContainer.innerHTML = movies.map(movie => `
        <div class="movie-card" tabindex="0" title="${movie.Title}">
            <img src="${movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/180x270?text=No+Image'}" alt="${movie.Title}">
            <h2>${movie.Title}</h2>
            <p>${movie.Year}</p>
        </div>
    `).join('');
}

// Search button
searchBtn.addEventListener('click', () => {
    const q = searchInput.value.trim();
    if (/^\d{4}$/.test(q)) {
        sectionTitle.textContent = `${q} Releases`;
        fetchMoviesByYear(Number(q));
    } else {
        const keyword = q || 'popular';
        sectionTitle.textContent = keyword === 'popular' ? 'Popular Movies' : `Results for: ${keyword}`;
        fetchMovies(keyword);
    }
});

// Search on Enter
searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') searchBtn.click();
});

// Horizontal scroll with wheel
moviesContainer.addEventListener('wheel', (e) => {
    if (window.innerWidth > 600 && moviesContainer?.scrollLeft !== undefined) {
        e.preventDefault();
        moviesContainer.scrollLeft += e.deltaY;
    }
}, { passive: false });

// Scroll controls
const scrollAmount = () => Math.max(300, Math.floor(moviesContainer.clientWidth * 0.8));
btnLeft?.addEventListener('click', () => {
    moviesContainer.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
});
btnRight?.addEventListener('click', () => {
    moviesContainer.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
});

// Initial fetch (2025 releases)
sectionTitle.textContent = '2025 Releases';
fetchMoviesByYear(2025);
