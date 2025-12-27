console.log(
  `%\u004C\u0075\u006E\u0061\u0061\u0072%c v7 - games.js Loaded`,
  "font-size: 16px; background-color: #9282fb; border-top-left-radius: 5px; border-bottom-left-radius: 5px; padding: 4px; font-weight: bold;",
  "font-size: 16px; background-color: #090810; font-weight: bold; padding: 4px; border-top-right-radius: 5px; border-bottom-right-radius: 5px;"
);

let allGames = [];
let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
let recent = JSON.parse(localStorage.getItem("recentGames") || "[]");

function toggleFavorite(gameName) {
  if (favorites.includes(gameName)) {
    favorites = favorites.filter((name) => name !== gameName);
  } else {
    favorites.push(gameName);
  }
  localStorage.setItem("favorites", JSON.stringify(favorites));
  applyFilters(); // Re-render to update icon
}

function addToRecent(gameName) {
  recent = recent.filter((name) => name !== gameName); // Remove if exists to move to top
  recent.unshift(gameName);
  if (recent.length > 20) recent.pop(); // Keep only last 20
  localStorage.setItem("recentGames", JSON.stringify(recent));
}

function playGame(game) {
  if (game.proxy) {
    if (game.url.includes("jsdelivr")) {
      sessionStorage.setItem("lpurl", game.url);
      window.location.href = "/go";
    } else {
      if (localStorage.getItem("proxy-backend") === "ultraviolet") {
        sessionStorage.setItem(
          "lpurl",
          __uv$config.prefix + __uv$config.encodeUrl(game.url)
        );
        sessionStorage.setItem("rawurl", game.url);
        window.location.href = "/go";
      } else {
        const tmp = window.sjEncodeAndGo(game.url);
        sessionStorage.setItem("lpurl", tmp);
        window.location.href = "/go";
      }
    }
  } else {
    sessionStorage.setItem("lpurl", game.url);
    window.location.href = "/go";
  }
}

function randomGame() {
  if (allGames.length > 0) {
    const randomGame = allGames[Math.floor(Math.random() * allGames.length)];
    playGame(randomGame);
  }
}


function applyFilters() {
  let filtered = allGames;
  const showProxy = document
    .getElementById("proxy-btn")
    .classList.contains("active");
  const showHtml5 = document
    .getElementById("html5-btn")
    .classList.contains("active");
  const showFavorites = document
    .getElementById("favorites-btn")
    .classList.contains("active");
  const showRecent = document
    .getElementById("recent-btn")
    .classList.contains("active");

  if (showFavorites) {
      filtered = filtered.filter(g => favorites.includes(g.name));
  }

  if (showRecent) {
      filtered = filtered.filter(g => recent.includes(g.name));
      // Sort by recent order
       filtered.sort((a, b) => {
          return recent.indexOf(a.name) - recent.indexOf(b.name);
      });
  }

  // If not in special modes, apply normal type filters
  if (!showFavorites && !showRecent) {
      if (!showProxy && !showHtml5) {
        renderGames([]);
        return;
      }

      if (showProxy && showHtml5) {
        // filtered = allGames; // already assigned
      } else {
        filtered = filtered.filter((game) => {
          if (showProxy && game.proxy) return true;
          if (showHtml5 && !game.proxy) return true;
          return false;
        });
      }
  }


  const searchValue = document
    .getElementById("search-input")
    .value.toLowerCase();
  if (searchValue) {
    filtered = filtered.filter((game) =>
      game.name.toLowerCase().includes(searchValue)
    );
  }
  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.placeholder = `Search for ${filtered.length} game${filtered.length !== 1 ? "s" : ""}`;
  }
  renderGames(filtered);
}

function renderGames(games) {
  const gamesList = document.getElementById("games-list");
  if (!gamesList) {
    console.error('Element with id "games-list" not found.');
    return;
  }
  gamesList.innerHTML = "";
  if (games.length === 0) {
    gamesList.innerHTML =
      '<p style="color:var(--text-color);opacity:0.7;"><i <i class="fa-solid fa-circle-exclamation"></i> No games found.</p>';
    return;
  }

  // Sort only if NOT in recent mode (because recent mode has its own sort)
  const showRecent = document.getElementById("recent-btn").classList.contains("active");

  let sortedGames = games;
  if (!showRecent) {
      sortedGames = [...games].sort((a, b) => {
        if (a.name === "Request a game") return -1;
        if (b.name === "Request a game") return 1;

        // new games first
        if (a.new && !b.new) return -1;
        if (!a.new && b.new) return 1;

        // then hot games
        if (a.top && !b.top) return -1;
        if (!a.top && b.top) return 1;

        return 0;
      });
  }


  sortedGames.forEach((game, idx) => {
    const gameItem = document.createElement("div");
    gameItem.className = "game-item";
    // Add staggered animation delay
    gameItem.style.setProperty("--item-delay", `${idx * 0.03}s`);

    const img = document.createElement("img");
    img.alt = game.name;
    img.loading = "lazy";
    if (game.proxy) {
      if (game.image.startsWith("https://")) {
        img.src = game.image;
      } else {
        img.src = `/media/games/${game.image}`;
      }
    } else {
      if (game.image.startsWith("https://")) {
        img.src = game.image;
      } else {
        const firstSegment = game.url.split("/")[0];
        img.src = `/cdn/${firstSegment}/${game.image}`;
      }
    }
    gameItem.appendChild(img);
    const badgeContainer = document.createElement("div");
    badgeContainer.className = "badge-container";
    gameItem.appendChild(badgeContainer);
    if (game.top) {
      const badge = document.createElement("span");
      badge.innerHTML = `<i class="fa-solid fa-fire"></i> HOT`;
      badge.className = "badge";
      badgeContainer.appendChild(badge);
    }
    if (game.new) {
      const badge = document.createElement("span");
      badge.innerHTML = `<i class="fa-solid fa-sparkles"></i> NEW`;
      badge.className = "badge";
      badgeContainer.appendChild(badge);
    }
    if (game.exp) {
      const badge = document.createElement("span");
      badge.innerHTML = `<i class="fa-solid fa-vial"></i> EXP`;
      badge.className = "badge";
      badgeContainer.appendChild(badge);
    }
    if (game.updated) {
      const badge = document.createElement("span");
      badge.innerHTML = `<i class="fa-solid fa-sparkles"></i> UPDATED`;
      badge.className = "badge";
      badgeContainer.appendChild(badge);
    }

    // Favorite Button
    const favBtn = document.createElement("button");
    favBtn.className = "fav-btn";
    const isFav = favorites.includes(game.name);
    favBtn.innerHTML = isFav ? '<i class="fa-solid fa-heart"></i>' : '<i class="fa-regular fa-heart"></i>';
    favBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(game.name);
    };
    gameItem.appendChild(favBtn);

    const name = document.createElement("p");
    name.className = "game-link";
    name.textContent = game.name;
    gameItem.appendChild(name);

    const clickHandler = (e) => {
        e.preventDefault();
        addToRecent(game.name);
        playGame(game);
    };

    img.onclick = clickHandler;

    gamesList.appendChild(gameItem);
  });
}

Promise.all([
  fetch("json/games.json").then((response) => response.json()),
  fetch("json/games-local.json").then((response) => response.json()),
  fetch("/cdn/all").then((response) => response.json()),
])
  .then(([gamesData1, gamesData2, gamesData3]) => {
    allGames = [...gamesData1, ...gamesData2, ...gamesData3];
    const searchInput = document.getElementById("search-input");
    searchInput.placeholder = `Search for ${allGames.length} games`;
    applyFilters();
  })
  .catch((error) => {
    console.error("Error loading games:", error);
    // Fallback to local games if remote fails
    fetch("json/games.json")
      .then((response) => response.json())
      .then((data) => {
        allGames = data;
        const searchInput = document.getElementById("search-input");
        searchInput.placeholder = `Search for ${allGames.length} games`;
        applyFilters();
      });
  });

const searchInput = document.getElementById("search-input");
if (searchInput) {
  searchInput.addEventListener("input", applyFilters);
}

const proxyBtn = document.getElementById("proxy-btn");
if (proxyBtn) {
  proxyBtn.addEventListener("click", () => {
    // If Favorites or Recent is active, deactivate them
    document.getElementById("favorites-btn").classList.remove("active");
    document.getElementById("recent-btn").classList.remove("active");

    proxyBtn.classList.toggle("active");
    applyFilters();
  });
}

const html5Btn = document.getElementById("html5-btn");
if (html5Btn) {
  html5Btn.addEventListener("click", () => {
    // If Favorites or Recent is active, deactivate them
    document.getElementById("favorites-btn").classList.remove("active");
    document.getElementById("recent-btn").classList.remove("active");

    html5Btn.classList.toggle("active");
    applyFilters();
  });
}

const favoritesBtn = document.getElementById("favorites-btn");
if (favoritesBtn) {
    favoritesBtn.addEventListener("click", () => {
        // Deactivate others
        // document.getElementById("proxy-btn").classList.remove("active");
        // document.getElementById("html5-btn").classList.remove("active");
        document.getElementById("recent-btn").classList.remove("active");

        favoritesBtn.classList.toggle("active");
        applyFilters();
    });
}

const recentBtn = document.getElementById("recent-btn");
if (recentBtn) {
    recentBtn.addEventListener("click", () => {
        // Deactivate others
        // document.getElementById("proxy-btn").classList.remove("active");
        // document.getElementById("html5-btn").classList.remove("active");
        document.getElementById("favorites-btn").classList.remove("active");

        recentBtn.classList.toggle("active");
        applyFilters();
    });
}

const randomBtn = document.getElementById("random-btn");
if (randomBtn) {
    randomBtn.addEventListener("click", randomGame);
}
