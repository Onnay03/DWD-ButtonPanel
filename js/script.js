"use strict";

// API-sleutel voor Freesound
const API_KEY = "GXyo5CraCTWdea63e1JgrIlZCIc6mdK0dmSK9Qxv";
const FREESOUND_SEARCH_URL = "https://freesound.org/apiv2/search/";

// Sleutel voor localStorage (favorieten bewaren als JSON)
const FAVORIETEN_KEY = "dwd-button-panel-favorieten";

// DOM-elementen met querySelector
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const resultsContainer = document.querySelector("#results");
const dashboardList = document.querySelector("#dashboard-list");
const dashboardEmpty = document.querySelector("#dashboard-empty");
const randomSoundBtn = document.querySelector("#random-sound-btn");

// Houdt bij welk geluid nu speelt (één tegelijk)
let huidigeAudio = null;
let actieveKnop = null;

// Lijst met favorieten in het geheugen
let favorieten = [];

// Laatste zoekresultaten (nodig voor Random Sound)
let huidigeZoekresultaten = [];

/**
 * Haalt favorieten op uit localStorage en zet ze in de variabele favorieten.
 */
function laadFavorieten() {
  const opgeslagen = localStorage.getItem(FAVORIETEN_KEY);

  if (opgeslagen) {
    favorieten = JSON.parse(opgeslagen);
  } else {
    favorieten = [];
  }
}

/**
 * Slaat de huidige favorieten op in localStorage als JSON-string.
 */
function slaFavorietenOp() {
  localStorage.setItem(FAVORIETEN_KEY, JSON.stringify(favorieten));
}

/**
 * Controleert of een geluid al in het dashboard staat (op basis van id).
 */
function isFavoriet(id) {
  return favorieten.some((favoriet) => favoriet.id === id);
}

/**
 * Voegt een geluid toe aan favorieten. Retourneert false bij dubbele.
 */
function voegFavorietToe(geluid) {
  if (isFavoriet(geluid.id)) {
    return false;
  }

  favorieten.push({
    id: geluid.id,
    name: geluid.name,
    duration: geluid.duration,
    previews: geluid.previews,
    images: geluid.images,
  });

  slaFavorietenOp();
  toonDashboard();
  updateFavorietKnoppen();
  return true;
}

/**
 * Verwijdert een favoriet op basis van id.
 */
function verwijderFavoriet(id) {
  favorieten = favorieten.filter((favoriet) => favoriet.id !== id);
  slaFavorietenOp();
  toonDashboard();
  updateFavorietKnoppen();
}

/**
 * Haalt geluiden op bij Freesound met fetch en async/await.
 */
async function zoekGeluiden(zoekterm) {
  const params = new URLSearchParams({
    query: zoekterm,
    token: API_KEY,
    fields: "id,name,duration,previews,images",
    page_size: "10",
  });

  const url = `${FREESOUND_SEARCH_URL}?${params.toString()}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Freesound antwoordde met status ${response.status}`);
  }

  return response.json();
}

function formatDuur(seconden) {
  return `${Number(seconden).toFixed(1)} s`;
}

function stopHuidigeAudio() {
  if (huidigeAudio) {
    huidigeAudio.pause();
    huidigeAudio.currentTime = 0;
    huidigeAudio = null;
  }

  if (actieveKnop) {
    actieveKnop.classList.remove("is-active");
    actieveKnop.textContent = "▶ Afspelen";
    actieveKnop = null;
  }
}

function zetKnopActief(knop) {
  knop.classList.add("is-active");
  knop.textContent = "■ Stoppen";
  actieveKnop = knop;
}

/**
 * Speelt een preview af. Stopt eerst een eventueel ander geluid.
 * Hergebruikt door play-knoppen en Random Sound.
 */
function speelPreview(knop, previewUrl) {
  stopHuidigeAudio();

  huidigeAudio = new Audio(previewUrl);
  zetKnopActief(knop);
  huidigeAudio.play();

  huidigeAudio.addEventListener("ended", () => {
    if (actieveKnop === knop) {
      knop.classList.remove("is-active");
      knop.textContent = "▶ Afspelen";
      actieveKnop = null;
      huidigeAudio = null;

      // Random-highlight van de kaart ook verwijderen
      const kaart = knop.closest(".sound-card--search");
      if (kaart) {
        kaart.classList.remove("is-random-active");
      }
    }
  });
}

function togglePreview(knop, previewUrl) {
  const speeltNu =
    actieveKnop === knop && huidigeAudio && !huidigeAudio.paused;

  if (speeltNu) {
    stopHuidigeAudio();
    return;
  }

  speelPreview(knop, previewUrl);
}

/**
 * Verwijdert de visuele highlight van alle zoekkaarten.
 */
function verwijderRandomHighlight() {
  const kaarten = document.querySelectorAll(".sound-card--search.is-random-active");

  kaarten.forEach((kaart) => {
    kaart.classList.remove("is-random-active");
  });
}

/**
 * Kiest een willekeurig geluid uit de huidige zoekresultaten en speelt het af.
 * Gebruikt Math.random(), querySelectorAll en dezelfde togglePreview als play-knoppen.
 */
function speelRandomGeluid() {
  // Alleen kaarten uit de huidige zoekresultaten (na een zoekactie)
  const kaarten = document.querySelectorAll(".sound-card--search");

  if (kaarten.length === 0 || huidigeZoekresultaten.length === 0) {
    alert("Zoek eerst naar geluiden voordat je Random Sound gebruikt.");
    return;
  }

  // Zelfde index in DOM en in huidigeZoekresultaten-array
  const aantal = Math.min(kaarten.length, huidigeZoekresultaten.length);
  const randomIndex = Math.floor(Math.random() * aantal);
  const kaart = kaarten[randomIndex];
  const gekozenGeluid = huidigeZoekresultaten[randomIndex];

  const playKnop = kaart.querySelector(".sound-card__play-btn");
  const previewUrl = haalPreviewUrl(gekozenGeluid);

  if (!playKnop || !previewUrl) {
    return;
  }

  // Visuele highlight op de gekozen kaart
  verwijderRandomHighlight();
  kaart.classList.add("is-random-active");

  // Exact dezelfde functie als bij klik op ▶ Afspelen (stopt vorig geluid via togglePreview)
  togglePreview(playKnop, previewUrl);
}

function haalWaveformUrl(geluid) {
  if (!geluid.images) {
    return null;
  }

  return geluid.images.waveform_m || geluid.images.waveform_l || null;
}

/**
 * Haalt de preview-URL op (zelfde bron als de play-knoppen).
 */
function haalPreviewUrl(geluid) {
  if (!geluid.previews) {
    return null;
  }

  return geluid.previews["preview-hq-mp3"] || geluid.previews["preview-lq-mp3"];
}

/**
 * Voegt waveform, titel en duur toe aan een kaart (hergebruikt in zoek en dashboard).
 */
function vulKaartBasis(kaart, geluid) {
  const titel = document.createElement("h3");
  titel.className = "sound-card__title";
  titel.textContent = geluid.name;

  const duur = document.createElement("p");
  duur.className = "sound-card__duration";
  duur.textContent = `Duur: ${formatDuur(geluid.duration)}`;

  kaart.append(titel, duur);

  const waveformUrl = haalWaveformUrl(geluid);
  if (waveformUrl) {
    const waveform = document.createElement("img");
    waveform.className = "sound-card__waveform";
    waveform.src = waveformUrl;
    waveform.alt = `Waveform van ${geluid.name}`;
    kaart.append(waveform);
  }
}

/**
 * Maakt een play-knop die het preview-geluid afspelen kan.
 */
function maakPlayKnop(geluid) {
  const previewUrl = haalPreviewUrl(geluid);
  const playKnop = document.createElement("button");
  playKnop.type = "button";
  playKnop.className = "sound-card__play-btn";
  playKnop.textContent = "▶ Afspelen";

  playKnop.addEventListener("click", () => {
    if (previewUrl) {
      togglePreview(playKnop, previewUrl);
    }
  });

  return playKnop;
}

/**
 * Maakt de favoriet-knop voor een zoekresultaatkaart.
 */
function maakFavorietKnop(geluid) {
  const favorietKnop = document.createElement("button");
  favorietKnop.type = "button";
  favorietKnop.className = "sound-card__favoriet-btn";
  favorietKnop.dataset.id = String(geluid.id);

  // Altijd een listener: zo werkt de knop ook na verwijderen uit dashboard
  favorietKnop.addEventListener("click", () => {
    const toegevoegd = voegFavorietToe(geluid);
    if (toegevoegd) {
      favorietKnop.textContent = "★ In dashboard";
      favorietKnop.disabled = true;
      favorietKnop.classList.add("is-favoriet");
    }
  });

  if (isFavoriet(geluid.id)) {
    favorietKnop.textContent = "★ In dashboard";
    favorietKnop.disabled = true;
    favorietKnop.classList.add("is-favoriet");
  } else {
    favorietKnop.textContent = "☆ Toevoegen";
  }

  return favorietKnop;
}

/**
 * Werkt alle favoriet-knoppen in de zoekresultaten bij na wijziging.
 */
function updateFavorietKnoppen() {
  const knoppen = document.querySelectorAll(".sound-card__favoriet-btn");

  knoppen.forEach((knop) => {
    const id = Number(knop.dataset.id);

    if (isFavoriet(id)) {
      knop.textContent = "★ In dashboard";
      knop.disabled = true;
      knop.classList.add("is-favoriet");
    } else {
      knop.textContent = "☆ Toevoegen";
      knop.disabled = false;
      knop.classList.remove("is-favoriet");
    }
  });
}

/**
 * Maakt één kaart voor een zoekresultaat.
 */
function maakGeluidKaart(geluid) {
  const kaart = document.createElement("article");
  kaart.className = "sound-card sound-card--search";
  kaart.dataset.soundId = String(geluid.id);

  vulKaartBasis(kaart, geluid);

  const acties = document.createElement("div");
  acties.className = "sound-card__actions";
  acties.append(maakPlayKnop(geluid), maakFavorietKnop(geluid));

  kaart.append(acties);
  return kaart;
}

/**
 * Maakt één kaart voor het dashboard (favoriet).
 */
function maakDashboardKaart(geluid) {
  const kaart = document.createElement("article");
  kaart.className = "sound-card sound-card--dashboard";

  vulKaartBasis(kaart, geluid);

  const acties = document.createElement("div");
  acties.className = "sound-card__actions";

  const verwijderKnop = document.createElement("button");
  verwijderKnop.type = "button";
  verwijderKnop.className = "sound-card__remove-btn";
  verwijderKnop.textContent = "✕ Verwijderen";
  verwijderKnop.addEventListener("click", () => {
    // Stop audio als dit dashboard-item aan het spelen was
    if (actieveKnop && kaart.contains(actieveKnop)) {
      stopHuidigeAudio();
    }
    verwijderFavoriet(geluid.id);
  });

  acties.append(maakPlayKnop(geluid), verwijderKnop);
  kaart.append(acties);
  return kaart;
}

/**
 * Toont alle favorieten in het dashboard.
 */
function toonDashboard() {
  dashboardList.innerHTML = "";

  if (favorieten.length === 0) {
    dashboardEmpty.hidden = false;
    return;
  }

  dashboardEmpty.hidden = true;

  favorieten.forEach((geluid) => {
    dashboardList.append(maakDashboardKaart(geluid));
  });
}

function toonResultaten(geluiden) {
  stopHuidigeAudio();
  verwijderRandomHighlight();
  resultsContainer.innerHTML = "";

  // Bewaar resultaten voor Random Sound
  huidigeZoekresultaten = geluiden || [];

  if (huidigeZoekresultaten.length === 0) {
    const bericht = document.createElement("p");
    bericht.className = "results-message";
    bericht.textContent = "Geen geluiden gevonden. Probeer een andere zoekterm.";
    resultsContainer.append(bericht);
    return;
  }

  geluiden.forEach((geluid) => {
    resultsContainer.append(maakGeluidKaart(geluid));
  });
}

async function handleZoeken(event) {
  event.preventDefault();

  const zoekterm = searchInput.value.trim();
  if (!zoekterm) {
    return;
  }

  stopHuidigeAudio();
  huidigeZoekresultaten = [];
  resultsContainer.innerHTML = "<p class=\"results-message\">Zoeken...</p>";

  try {
    const data = await zoekGeluiden(zoekterm);
    console.log("Freesound resultaten:", data);
    toonResultaten(data.results);
  } catch (error) {
    console.error("Fout bij zoeken:", error);
    resultsContainer.innerHTML =
      "<p class=\"results-error\">Er ging iets mis bij het ophalen van geluiden.</p>";
  }
}

// Event listener voor zoeken
searchForm.addEventListener("submit", handleZoeken);

// Event listener voor Random Sound
randomSoundBtn.addEventListener("click", speelRandomGeluid);

// Bij laden van de pagina: favorieten uit localStorage halen en tonen
laadFavorieten();
toonDashboard();
