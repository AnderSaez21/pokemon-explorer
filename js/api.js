async function lortuPokemonOsoa(izenaEdoId) {
  const res = await fetch(
    `https://pokeapi.co/api/v2/pokemon/${String(izenaEdoId).toLowerCase().trim()}`
  );
  if (!res.ok) {
    throw new Error("Ez da Pokemonik aurkitu");
  }
  const datuak = await res.json();

  // Legendarioa den jakiteko pokemon-species kontsultatu
  let legendarioa = false;
  try {
    const resEspezie = await fetch(
      `https://pokeapi.co/api/v2/pokemon-species/${datuak.id}`
    );
    if (resEspezie.ok) {
      const espezieDatuak = await resEspezie.json();
      legendarioa = espezieDatuak.is_legendary || espezieDatuak.is_mythical;
    }
  } catch (e) {
    legendarioa = false;
  }

  datuak.legendarioa = legendarioa;
  return new Item(datuak, 0, "");
}

async function bilatuApi(kontsulta, bilaketaMota) {
  if (!kontsulta || !kontsulta.trim()) {
    throw new Error("Idatzi zerbait bilatzeko");
  }

  if (bilaketaMota === "izena" || bilaketaMota === "id") {
    const pokemon = await lortuPokemonOsoa(kontsulta);
    return [pokemon];
  }

  if (bilaketaMota === "mota") {
    const res = await fetch(
      `https://pokeapi.co/api/v2/type/${kontsulta.toLowerCase().trim()}`
    );
    if (!res.ok) {
      throw new Error("Mota hori ez da existitzen (adib: fire, water, electric)");
    }
    const datuak = await res.json();
    const lehenengoak = datuak.pokemon.slice(0, 8);
    const emaitzak = [];

    for (const sarrera of lehenengoak) {
      const p = await lortuPokemonOsoa(sarrera.pokemon.name);
      emaitzak.push(p);
    }
    return emaitzak;
  }

  return [];
}
