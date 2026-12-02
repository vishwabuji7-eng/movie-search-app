const API_KEY = "3a4d6fd0"; // inga unga real key podunga

let page = 1;
let totalPages = 1;
let movieName = "";
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let currentMovies = []; // screen la irukka movies

// Default placeholder image (internet illamaye work aagum)
const PLACEHOLDER = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450">' +
    '<rect width="300" height="450" fill="#2a2a2a"/>' +
    '<text x="150" y="210" font-size="60" text-anchor="middle">🎬</text>' +
    '<text x="150" y="270" font-size="22" fill="#999" text-anchor="middle" font-family="Arial">No Poster</text>' +
    '</svg>'
);


// POSTER FIX: correct URL or placeholder

function getPoster(poster) {

    if (!poster || poster === "N/A" || poster.includes("via.placeholder.com")) {
        return PLACEHOLDER;
    }

    // http poster-ah https aakkum (browser block pannadhu)
    return poster.replace("http://", "https://");
}


// Title la " or ' irundha HTML break aagama irukka

function safeText(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}


// 1. FETCH MOVIES FROM API

async function getMovies() {

    let url = `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(movieName)}&page=${page}`;

    let response = await fetch(url);

    let data = await response.json();

    if (data.Response === "True") {
        totalPages = Math.ceil(data.totalResults / 10);
        showMovies(data.Search);
    } else {
        document.getElementById("movies").innerHTML = data.Error;
    }

    document.getElementById("page").innerText = page + " / " + totalPages;
}


// SHOW MOVIE CARDS (with poster images)

function showMovies(list) {

    currentMovies = list;

    let output = "";

    list.forEach((movie, index) => {

        output += `
            <div class="movie">
                <div class="poster-box">
                    <img src="${getPoster(movie.Poster)}"
                         alt="${safeText(movie.Title)}"
                         loading="lazy"
                         onerror="this.onerror=null; this.src=PLACEHOLDER;">
                </div>

                <div class="movie-info">
                    <h3 title="${safeText(movie.Title)}">${safeText(movie.Title)}</h3>
                    <p>${safeText(movie.Year)}</p>

                    <button onclick="addFavorite(${index})">❤️ Favorite</button>
                    <button onclick="movieDetails('${movie.imdbID}')">Details</button>
                </div>
            </div>
        `;
    });

    document.getElementById("movies").innerHTML = output;
}


// 2. SEARCH MOVIES

function searchMovie() {

    movieName = document.getElementById("search").value.trim();

    if (movieName === "") {
        alert("Movie name type pannunga");
        return;
    }

    page = 1;
    getMovies();
}


// 3. MOVIE DETAILS

async function movieDetails(id) {

    let url = `https://www.omdbapi.com/?apikey=${API_KEY}&i=${id}`;

    let response = await fetch(url);

    let data = await response.json();

    document.getElementById("details").innerHTML = `
        <img class="detail-poster"
             src="${getPoster(data.Poster)}"
             alt="${safeText(data.Title)}"
             onerror="this.onerror=null; this.src=PLACEHOLDER;">

        <div>
            <h2>${safeText(data.Title)}</h2>
            <p>Year: ${safeText(data.Year)}</p>
            <p>Genre: ${safeText(data.Genre)}</p>
            <p>Rating: ⭐ ${safeText(data.imdbRating)}</p>
            <p>${safeText(data.Plot)}</p>
        </div>
    `;

    window.scrollTo(0, 0);
}


// 4. FAVORITES

function addFavorite(index) {

    let movie = currentMovies[index];

    if (favorites.some(f => f.imdbID === movie.imdbID)) {
        alert("Already Favorites la irukku!");
        return;
    }

    favorites.push({
        imdbID: movie.imdbID,
        Title: movie.Title,
        Year: movie.Year,
        Poster: movie.Poster
    });

    localStorage.setItem("favorites", JSON.stringify(favorites));

    alert("Movie Added to Favorites!");
}

function showFavorites() {

    if (favorites.length === 0) {
        document.getElementById("movies").innerHTML = "Favorites edhuvum illa";
        return;
    }

    showMovies(favorites);
}


// 5. PAGINATION

function nextPage() {

    if (page < totalPages) {
        page++;
        getMovies();
    }
}

function previousPage() {

    if (page > 1) {
        page--;
        getMovies();
    }
}


// PAGE OPEN AANADHUM MOVIES LOAD AAGUM

movieName = "Avengers";
getMovies();