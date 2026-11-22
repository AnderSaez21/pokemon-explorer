const ATALAK = [
  "hasiera",
  "bilatzailea",
  "bilduma",
  "kudeatuBilduma",
  "estatistikak",
  "ezarpenak",
];

let bilaketaEmaitzak = [];
let hautatutakoItema = null;

document.addEventListener("DOMContentLoaded", async () => {
  aplikatuGordetakoGaia();
  await kargatuTxantiloiak();
  konfiguratuMenua();
  konfiguratuBilatzailea();
  konfiguratuBilduma();
  konfiguratuKudeatu();
  konfiguratuEzarpenak();
  eguneratuEstatistikak();
});

async function kargatuTxantiloiak() {
  for (const atala of ATALAK) {
    const fitxategia =
      atala === "bilatzailea" ? "bilatzaile.html" : `${atala}.html`;
    const erantzuna = await fetch(`templates/${fitxategia}`);
    const html = await erantzuna.text();
    document.getElementById(atala).innerHTML = html;
  }
}

function konfiguratuMenua() {
  const botoiak = document.querySelectorAll("#menu-nagusia button");
  botoiak.forEach((botoia) => {
    botoia.addEventListener("click", () => {
      const helburua = botoia.dataset.atala;

      botoiak.forEach((b) => b.classList.remove("active"));
      botoia.classList.add("active");

      ATALAK.forEach((atala) => {
        const sekzioa = document.getElementById(atala);
        if (atala === helburua) {
          sekzioa.classList.remove("ezkutuan");
        } else {
          sekzioa.classList.add("ezkutuan");
        }
      });

      if (helburua === "bilduma") erakutsiBilduma();
      if (helburua === "kudeatuBilduma") erakutsiKudeatu();
      if (helburua === "estatistikak") eguneratuEstatistikak();
    });
  });
}

// 1. URRATSA: BILATZAILEA
function konfiguratuBilatzailea() {
  const form = document.getElementById("bilaketa-form");
  const emaitzakDiv = document.getElementById("bilaketa-emaitzak");
  const xehetasunakDiv = document.getElementById("bilaketa-xehetasunak");
  const egoeraP = document.getElementById("bilaketa-egoera");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const testua = document.getElementById("bilaketa-testua").value;
    const mota = document.getElementById("bilaketa-mota").value;

    egoeraP.textContent = "Kargatzen...";
    emaitzakDiv.innerHTML = "";
    xehetasunakDiv.innerHTML = "<p>Hautatu Pokemon bat xehetasunak ikusteko.</p>";

    try {
      bilaketaEmaitzak = await bilatuApi(testua, mota);
      egoeraP.textContent = `${bilaketaEmaitzak.length} emaitza aurkitu dira.`;
      emaitzakDiv.innerHTML = bilaketaEmaitzak
        .map((item) => item.toHTML())
        .join("");
      hobetuPokemonZerrenda(emaitzakDiv, bilaketaEmaitzak);
    } catch (errorea) {
      egoeraP.textContent = errorea.message;
    }
  });

  emaitzakDiv.addEventListener("click", (e) => {
    const txartela = e.target.closest(".item-txartela");
    if (!txartela) return;

    document
      .querySelectorAll("#bilaketa-emaitzak .item-txartela")
      .forEach((t) => t.classList.remove("hautatuta"));
    txartela.classList.add("hautatuta");

    const id = Number(txartela.dataset.id);
    hautatutakoItema = bilaketaEmaitzak.find((p) => p.id === id);
    if (!hautatutakoItema) return;

    xehetasunakDiv.innerHTML = hautatutakoItema.toXehetasunHTML(true);
    prestatuPokemonXehetasunak(xehetasunakDiv, hautatutakoItema);

    document
      .getElementById("gorde-bilduman-btn")
      .addEventListener("click", () => {
        const balorazioa = Number(
          document.getElementById("balorazioa-input").value
        );
        const iruzkina = document.getElementById("iruzkina-input").value;

        if (balorazioa < 1 || balorazioa > 5) {
          erakutsiNotifikazioa(
            "Balorazioak 1 eta 5 artekoa izan behar du.",
            "errorea"
          );
          return;
        }

        try {
          hautatutakoItema.balorazioa = balorazioa;
          hautatutakoItema.iruzkina = iruzkina;
          hautatutakoItema.gordetakoData = new Date().toISOString();

          const gordeta = bildumaStorage.gorde(hautatutakoItema);
          erakutsiNotifikazioa(
            gordeta
              ? "Bilduman gorde da!"
              : "Pokemon hau badago zure bilduman.",
            gordeta ? "arrakasta" : "info"
          );
        } catch (errorea) {
          erakutsiNotifikazioa("Ezin izan da Pokemon-a gorde.", "errorea");
        }
      });
  });
}

// 2. URRATSA: NIRE BILDUMA
function konfiguratuBilduma() {
  document
    .getElementById("filtro-mota")
    .addEventListener("change", erakutsiBilduma);
  document
    .getElementById("filtro-balorazioa")
    .addEventListener("change", erakutsiBilduma);
  document
    .getElementById("ordenatu-eremua")
    .addEventListener("change", erakutsiBilduma);
  document
    .getElementById("ordenatu-norabidea")
    .addEventListener("change", erakutsiBilduma);

  document
    .getElementById("bilduma-zerrenda")
    .addEventListener("click", (e) => {
      const txartela = e.target.closest(".item-txartela");
      if (!txartela) return;

      const id = Number(txartela.dataset.id);
      const item = bildumaStorage.itemBezalaLortu().find((p) => p.id === id);
      if (item) {
        document.getElementById("bilduma-xehetasunak").innerHTML =
          item.toXehetasunHTML(false);
        prestatuPokemonXehetasunak(
          document.getElementById("bilduma-xehetasunak"),
          item
        );
      }
    });
}

function erakutsiBilduma() {
  const zerrendaDiv = document.getElementById("bilduma-zerrenda");
  const filtroMota = document.getElementById("filtro-mota").value;
  const filtroBal = Number(document.getElementById("filtro-balorazioa").value);
  const ordenaEremua = document.getElementById("ordenatu-eremua").value;
  const ordenaNorabidea = document.getElementById("ordenatu-norabidea").value;

  let itemak = bildumaStorage.itemBezalaLortu();

  // filter()
  itemak = itemak.filter((p) => {
    const motaBetetzen =
      filtroMota === "denak" || p.motak.includes(filtroMota);
    const balBetetzen = p.balorazioa >= filtroBal;
    return motaBetetzen && balBetetzen;
  });

  // sort()
  itemak.sort((a, b) => {
    let emaitza = 0;
    if (ordenaEremua === "izena") {
      emaitza = a.izena.localeCompare(b.izena);
    } else if (ordenaEremua === "balorazioa") {
      emaitza = a.balorazioa - b.balorazioa;
    } else {
      emaitza = a.id - b.id;
    }
    return ordenaNorabidea === "goranzkoa" ? emaitza : -emaitza;
  });

  if (itemak.length === 0) {
    zerrendaDiv.innerHTML = "<p>Ez dago Pokemonik filtro horiekin.</p>";
    return;
  }

  // map()
  zerrendaDiv.innerHTML = itemak.map((p) => p.toHTML()).join("");
  hobetuPokemonZerrenda(zerrendaDiv, itemak);
}

// 3. URRATSA: BILDUMA KUDEATU
function konfiguratuKudeatu() {
  const zerrendaDiv = document.getElementById("kudeatu-zerrenda");
  const hustuBtn = document.getElementById("hustu-bilduma-btn");

  // Gertaeren delegazioa
  zerrendaDiv.addEventListener("click", (e) => {
    const txartela = e.target.closest(".kudeatu-txartela");
    if (!txartela) return;
    const id = Number(txartela.dataset.id);

    if (e.target.classList.contains("ezabatu-btn")) {
      bildumaStorage.ezabatu(id);
      erakutsiKudeatu();
    }

    if (e.target.classList.contains("eguneratu-btn")) {
      const balBerria = Number(
        txartela.querySelector(".edit-balorazioa").value
      );
      const iruzkinBerria = txartela.querySelector(".edit-iruzkina").value;

      const item = bildumaStorage.itemBezalaLortu().find((p) => p.id === id);
      if (item && balBerria >= 1 && balBerria <= 5) {
        item.balorazioa = balBerria;
        item.iruzkina = iruzkinBerria;
        bildumaStorage.eguneratu(item);
        erakutsiNotifikazioa("Aldaketak gorde dira!", "arrakasta");
        erakutsiKudeatu();
      }
    }
  });

  hustuBtn.addEventListener("click", () => {
    if (confirm("Ziur zaude bilduma osoa hustu nahi duzula?")) {
      bildumaStorage.hustu();
      erakutsiKudeatu();
    }
  });
}

function erakutsiKudeatu() {
  const zerrendaDiv = document.getElementById("kudeatu-zerrenda");
  const itemak = bildumaStorage.itemBezalaLortu();

  if (itemak.length === 0) {
    zerrendaDiv.innerHTML = "<p>Bilduma hutsik dago.</p>";
    return;
  }

  zerrendaDiv.innerHTML = itemak
    .map(
      (p) => `
      <div class="kudeatu-txartela" data-id="${p.id}">
        <img src="${p.irudia}" alt="${p.izena}">
        <div style="flex: 1;">
          <h4>#${p.id} ${p.izena.toUpperCase()}</h4>
          <label>Balorazioa (1-5):
            <input type="number" class="edit-balorazioa" min="1" max="5" value="${p.balorazioa}" style="width: 65px;">
          </label>
          <br><br>
          <input type="text" class="edit-iruzkina" value="${p.iruzkina}" style="width: 100%;" placeholder="Iruzkina">
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <button class="eguneratu-btn botoi-nagusia">Gorde</button>
          <button class="ezabatu-btn botoi-arriskua">Ezabatu</button>
        </div>
      </div>
    `
    )
    .join("");
}

// 4. URRATSA: ESTATISTIKAK (reduce erabiliz)
function eguneratuEstatistikak() {
  const edukiontzia = document.getElementById("estatistikak-edukia");
  const itemak = bildumaStorage.itemBezalaLortu();

  if (itemak.length === 0) {
    edukiontzia.innerHTML = "<p>Oraindik ez dago Pokemonik bilduman.</p>";
    marraztuMotakGrafikoa(itemak);
    return;
  }

  const guztira = itemak.length;

  const batura = itemak.reduce((acc, p) => acc + p.balorazioa, 0);
  const batezBestekoa = (batura / guztira).toFixed(2);

  const onena = itemak.reduce((max, p) =>
    p.balorazioa > max.balorazioa ? p : max
  );
  const txarrena = itemak.reduce((min, p) =>
    p.balorazioa < min.balorazioa ? p : min
  );

  const legendarioak = itemak.reduce(
    (acc, p) => acc + (p.legendarioa ? 1 : 0),
    0
  );

  const motakKopurua = itemak.reduce((acc, p) => {
    p.motak.forEach((m) => {
      acc[m] = (acc[m] || 0) + 1;
    });
    return acc;
  }, {});

  const motakZerrenda = Object.entries(motakKopurua)
    .map(([mota, kop]) => `<li>${mota}: <strong>${kop}</strong></li>`)
    .join("");

  edukiontzia.innerHTML = `
    <div class="estatistika-grid">
      <div class="kutxa">
        <h4>Guztira</h4>
        <p style="font-size: 24px;"><strong>${guztira}</strong> Pokemon</p>
      </div>
      <div class="kutxa">
        <h4>Batez besteko balorazioa</h4>
        <p style="font-size: 24px;"><strong>${batezBestekoa}</strong> / 5</p>
      </div>
      <div class="kutxa">
        <h4>Legendarioak</h4>
        <p style="font-size: 24px;"><strong>${legendarioak}</strong></p>
      </div>
      <div class="kutxa">
        <h4>Hobekien baloratua</h4>
        <p><strong>${onena.izena.toUpperCase()}</strong> (${onena.balorazioa}/5)</p>
      </div>
      <div class="kutxa">
        <h4>Txarren baloratua</h4>
        <p><strong>${txarrena.izena.toUpperCase()}</strong> (${txarrena.balorazioa}/5)</p>
      </div>
    </div>
    <div class="kutxa">
      <h4>Pokemon kopurua motaren arabera</h4>
      <ul style="margin-left: 20px; margin-top: 8px;">${motakZerrenda}</ul>
    </div>
  `;
  marraztuMotakGrafikoa(itemak);
}

// 5. URRATSA: EZARPENAK
function aplikatuGordetakoGaia() {
  const gaia = localStorage.getItem("gaia");
  if (gaia === "iluna") {
    document.body.classList.add("iluna");
  }
}

function konfiguratuEzarpenak() {
  const checkbox = document.getElementById("modu-iluna-toggle");
  checkbox.checked = localStorage.getItem("gaia") === "iluna";

  checkbox.addEventListener("change", () => {
    if (checkbox.checked) {
      document.body.classList.add("iluna");
      localStorage.setItem("gaia", "iluna");
    } else {
      document.body.classList.remove("iluna");
      localStorage.setItem("gaia", "argia");
    }
  });
}
