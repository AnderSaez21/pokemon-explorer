const POKEMON_MOTA_KOLOREAK = {
  fire: "#f08030",
  water: "#6890f0",
  grass: "#78c850",
  electric: "#f8d030",
  psychic: "#f85888",
  ice: "#98d8d8",
  dragon: "#7038f8",
  dark: "#705848",
  fairy: "#ee99ac",
  normal: "#a8a878",
  fighting: "#c03028",
  flying: "#a890f0",
  poison: "#a040a0",
  ground: "#e0c068",
  rock: "#b8a038",
  bug: "#a8b820",
  ghost: "#705898",
  steel: "#b8b8d0",
};

let motakGrafikokoItemak = [];
let motakGrafikokoTamainaEntzulea = false;

function erakutsiNotifikazioa(mezua, mota = "info") {
  try {
    let edukiontzia = document.getElementById("notifikazioak");
    if (!edukiontzia) {
      edukiontzia = document.createElement("div");
      edukiontzia.id = "notifikazioak";
      edukiontzia.className = "notifikazio-edukiontzia";
      edukiontzia.setAttribute("aria-live", "polite");
      document.body.appendChild(edukiontzia);
    }

    const notifikazioa = document.createElement("div");
    notifikazioa.className = `notifikazioa notifikazioa-${mota}`;
    notifikazioa.setAttribute("role", "status");
    notifikazioa.textContent = String(mezua);
    edukiontzia.appendChild(notifikazioa);

    window.setTimeout(() => {
      try {
        notifikazioa.classList.add("desagertzen");
        window.setTimeout(() => notifikazioa.remove(), 250);
      } catch (errorea) {
        notifikazioa.remove();
      }
    }, 2500);
  } catch (errorea) {
    // Notifikazioaren arazoek ez dute aplikazioaren gainerako funtzionamendua eten behar.
  }
}

function hobetuPokemonZerrenda(edukiontzia, itemak) {
  try {
    if (!edukiontzia || !Array.isArray(itemak)) return;
    edukiontzia.querySelectorAll(".item-txartela").forEach((txartela) => {
      const itema = itemak.find(
        (hautagaia) => hautagaia.id === Number(txartela.dataset.id)
      );
      if (itema) aplikatuMotaItxura(txartela, itema.motak);
    });
  } catch (errorea) {
    erakutsiNotifikazioa("Ezin izan dira moten estiloak aplikatu.", "errorea");
  }
}

function prestatuPokemonXehetasunak(edukiontzia, itema) {
  try {
    if (!edukiontzia || !itema || !Array.isArray(itema.motak)) return;

    const xehetasunKutxa = edukiontzia.firstElementChild;
    if (!xehetasunKutxa) return;
    xehetasunKutxa.classList.add("pokemon-xehetasun-kaxa");
    aplikatuMotaItxura(xehetasunKutxa, itema.motak);

    const eskaeraId = `${itema.id}-${Date.now()}-${Math.random()}`;
    edukiontzia.dataset.pokemonEskaera = eskaeraId;

    const gehigarriak = document.createElement("section");
    gehigarriak.className = "pokemon-gehigarriak";
    gehigarriak.innerHTML = `
      <div class="pokemon-audio-atala">
        <h4>Pokemonaren soinua</h4>
        <button type="button" class="pokemon-soinua-botoia" hidden>🔊 Entzun</button>
        <p class="pokemon-audio-egoera">Soinua kargatzen...</p>
      </div>
      <div class="bilakaera-atala">
        <h4>Bilakaera-katea</h4>
        <div class="bilakaera-katea"><p>Bilakaera kargatzen...</p></div>
      </div>
    `;
    xehetasunKutxa.appendChild(gehigarriak);

    kargatuPokemonSoinua(gehigarriak, itema.id, edukiontzia, eskaeraId);
    kargatuBilakaeraKatea(gehigarriak, itema.id, edukiontzia, eskaeraId);
  } catch (errorea) {
    erakutsiNotifikazioa(
      "Ezin izan dira Pokemonaren xehetasun gehigarriak prestatu.",
      "errorea"
    );
  }
}

function aplikatuMotaItxura(elementua, motak) {
  try {
    if (!elementua || !Array.isArray(motak)) return;
    const motaNagusia = String(motak[0] || "normal").toLowerCase();
    const kolorea = POKEMON_MOTA_KOLOREAK[motaNagusia] || "#a8a878";
    elementua.style.setProperty("--mota-kolorea", kolorea);
    elementua.classList.add("mota-koloreduna");

    const motaParagrafoa = Array.from(elementua.querySelectorAll("p")).find(
      (paragrafoa) => paragrafoa.textContent.trim().startsWith("Motak:")
    );
    if (!motaParagrafoa) return;

    motaParagrafoa.classList.add("item-motak");
    motaParagrafoa.replaceChildren();
    const etiketa = document.createElement("strong");
    etiketa.textContent = "Motak: ";
    motaParagrafoa.appendChild(etiketa);

    const badgeMultzoa = document.createElement("span");
    badgeMultzoa.className = "mota-badgeak";
    motak.forEach((mota) => {
      const motaIzena = String(mota).toLowerCase();
      const badgea = document.createElement("span");
      badgea.className = "mota-badgea";
      badgea.textContent = motaIzena;
      badgea.style.setProperty(
        "--badge-mota-kolorea",
        POKEMON_MOTA_KOLOREAK[motaIzena] || "#a8a878"
      );
      badgeMultzoa.appendChild(badgea);
    });
    motaParagrafoa.appendChild(badgeMultzoa);
  } catch (errorea) {
    erakutsiNotifikazioa("Ezin izan dira moten insigniak erakutsi.", "errorea");
  }
}

async function kargatuPokemonSoinua(gehigarriak, id, edukiontzia, eskaeraId) {
  try {
    if (!gehigarriak) return;
    const egoera = gehigarriak.querySelector(".pokemon-audio-egoera");
    const botoia = gehigarriak.querySelector(".pokemon-soinua-botoia");
    if (!egoera || !botoia) return;
    const erantzuna = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(id)}`
    );
    if (!erantzuna.ok) throw new Error("Soinua ezin izan da kargatu.");
    const datuak = await erantzuna.json();
    if (!xehetasunEskaeraIndarrean(edukiontzia, eskaeraId)) return;

    const soinua = datuak && datuak.cries && datuak.cries.latest;
    if (!soinua) {
      botoia.hidden = true;
      egoera.textContent = "Ez dago soinurik eskuragarri.";
      return;
    }

    botoia.hidden = false;
    egoera.textContent = "";
    botoia.addEventListener("click", async () => {
      try {
        const audioa = new Audio(soinua);
        await audioa.play();
      } catch (errorea) {
        erakutsiNotifikazioa("Soinua ezin izan da erreproduzitu.", "errorea");
      }
    });
  } catch (errorea) {
    if (xehetasunEskaeraIndarrean(edukiontzia, eskaeraId)) {
      botoia.hidden = true;
      egoera.textContent = "Soinua ezin izan da kargatu.";
    }
  }
}

async function kargatuBilakaeraKatea(
  gehigarriak,
  id,
  edukiontzia,
  eskaeraId
) {
  try {
    if (!gehigarriak) return;
    const katea = gehigarriak.querySelector(".bilakaera-katea");
    if (!katea) return;
    const espezieErantzuna = await fetch(
      `https://pokeapi.co/api/v2/pokemon-species/${encodeURIComponent(id)}`
    );
    if (!espezieErantzuna.ok) throw new Error("Espeziea ezin izan da kargatu.");
    const espeziea = await espezieErantzuna.json();
    const kateUrl = espeziea && espeziea.evolution_chain && espeziea.evolution_chain.url;
    if (!kateUrl) throw new Error("Ez dago bilakaera-katerik.");

    const kateErantzuna = await fetch(kateUrl);
    if (!kateErantzuna.ok) throw new Error("Bilakaera-katea ezin izan da kargatu.");
    const kateDatuak = await kateErantzuna.json();
    const izenak = bilduBilakaeraIzenak(kateDatuak && kateDatuak.chain);
    if (!izenak.length) throw new Error("Bilakaera-katea hutsik dago.");

    const pokemonak = await Promise.all(
      izenak.map(async (izena) => {
        try {
          const erantzuna = await fetch(
            `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(izena)}`
          );
          if (!erantzuna.ok) throw new Error("Pokemon-a ezin izan da kargatu.");
          const datuak = await erantzuna.json();
          return {
            izena,
            irudia:
              (datuak.sprites &&
                datuak.sprites.front_default) ||
              "",
          };
        } catch (errorea) {
          return { izena, irudia: "" };
        }
      })
    );
    if (!xehetasunEskaeraIndarrean(edukiontzia, eskaeraId)) return;

    katea.replaceChildren();
    pokemonak.forEach((pokemon) => {
      const fasea = document.createElement("div");
      fasea.className = "bilakaera-fasea";
      if (pokemon.irudia) {
        const irudia = document.createElement("img");
        irudia.src = pokemon.irudia;
        irudia.alt = pokemon.izena;
        fasea.appendChild(irudia);
      }
      const izena = document.createElement("span");
      izena.textContent = pokemon.izena;
      fasea.appendChild(izena);
      katea.appendChild(fasea);
    });
  } catch (errorea) {
    if (xehetasunEskaeraIndarrean(edukiontzia, eskaeraId)) {
      katea.textContent = "Bilakaera-katea ezin izan da kargatu.";
    }
  }
}

function bilduBilakaeraIzenak(katea) {
  try {
    if (!katea || typeof katea !== "object") return [];
    const izenak = [];
    const bisitatu = (fasea) => {
      if (!fasea || !fasea.species || !fasea.species.name) return;
      izenak.push(fasea.species.name);
      (Array.isArray(fasea.evolves_to) ? fasea.evolves_to : []).forEach(
        bisitatu
      );
    };
    bisitatu(katea);
    return Array.from(new Set(izenak));
  } catch (errorea) {
    return [];
  }
}

function xehetasunEskaeraIndarrean(edukiontzia, eskaeraId) {
  try {
    return (
      Boolean(edukiontzia) &&
      edukiontzia.isConnected &&
      edukiontzia.dataset.pokemonEskaera === eskaeraId
    );
  } catch (errorea) {
    return false;
  }
}

function marraztuMotakGrafikoa(itemak) {
  try {
    const edukiontzia = document.getElementById("estatistikak-edukia");
    if (!edukiontzia || !Array.isArray(itemak)) return;
    let bilgarri = document.getElementById("motak-grafikoa-bilgarri");
    if (!bilgarri) {
      bilgarri = document.createElement("div");
      bilgarri.id = "motak-grafikoa-bilgarri";
      bilgarri.className = "grafiko-bilgarria kutxa";
      bilgarri.innerHTML =
        '<h4>Pokemon kopurua motaren arabera</h4><canvas id="motak-grafikoa" aria-label="Pokemon kopurua motaren arabera"></canvas>';
      edukiontzia.appendChild(bilgarri);
    }
    motakGrafikokoItemak = itemak;
    marraztuGrafikoarenCanvas();
    if (!motakGrafikokoTamainaEntzulea) {
      window.addEventListener("resize", marraztuGrafikoarenCanvas);
      motakGrafikokoTamainaEntzulea = true;
    }
  } catch (errorea) {
    erakutsiNotifikazioa("Motaren grafikoa ezin izan da sortu.", "errorea");
  }
}

function marraztuGrafikoarenCanvas() {
  try {
    const canvasa = document.getElementById("motak-grafikoa");
    if (!canvasa) return;
    const testuingurua = canvasa.getContext("2d");
    if (!testuingurua) return;

    const kopuruak = motakGrafikokoItemak.reduce((emaitza, itema) => {
      (Array.isArray(itema.motak) ? itema.motak : []).forEach((mota) => {
        const izena = String(mota).toLowerCase();
        emaitza[izena] = (emaitza[izena] || 0) + 1;
      });
      return emaitza;
    }, {});
    const motak = Object.entries(kopuruak).sort((a, b) => a[0].localeCompare(b[0]));
    const errenkadaAltuera = 30;
    const marjina = { goia: 12, behea: 12, ezkerra: 92, eskuina: 24 };
    const zabalera = Math.max(
      320,
      Math.round(canvasa.parentElement.getBoundingClientRect().width - 32)
    );
    const altuera = Math.max(
      84,
      marjina.goia + marjina.behea + motak.length * errenkadaAltuera
    );
    const eskala = window.devicePixelRatio || 1;
    canvasa.width = zabalera * eskala;
    canvasa.height = altuera * eskala;
    canvasa.style.height = `${altuera}px`;
    testuingurua.scale(eskala, eskala);
    testuingurua.clearRect(0, 0, zabalera, altuera);

    const gehienezkoa = Math.max(1, ...motak.map(([, kopurua]) => kopurua));
    const barraZabalera = zabalera - marjina.ezkerra - marjina.eskuina;
    const testuKolorea = getComputedStyle(document.body)
      .getPropertyValue("--testu-kolorea")
      .trim() || "#242424";
    testuingurua.font = "14px Arial, sans-serif";
    testuingurua.textBaseline = "middle";
    motak.forEach(([mota, kopurua], indizea) => {
      const y = marjina.goia + indizea * errenkadaAltuera;
      const zabaleraBarra = (kopurua / gehienezkoa) * barraZabalera;
      testuingurua.fillStyle = testuKolorea;
      testuingurua.textAlign = "right";
      testuingurua.fillText(mota, marjina.ezkerra - 10, y + 10);
      testuingurua.fillStyle = POKEMON_MOTA_KOLOREAK[mota] || "#a8a878";
      testuingurua.fillRect(
        marjina.ezkerra,
        y + 2,
        Math.max(4, zabaleraBarra),
        18
      );
      testuingurua.fillStyle = testuKolorea;
      testuingurua.textAlign = "left";
      testuingurua.fillText(String(kopurua), marjina.ezkerra + zabaleraBarra + 8, y + 10);
    });
  } catch (errorea) {
    erakutsiNotifikazioa("Motaren grafikoa ezin izan da marraztu.", "errorea");
  }
}
