class Item {
  constructor(datuak, balorazioa = 3, iruzkina = "", gordetakoData = null) {
    this.id = datuak.id;
    this.izena = datuak.izena || datuak.name;
    this.irudia =
      datuak.irudia ||
      (datuak.sprites && datuak.sprites.front_default) ||
      "";
    this.motak = datuak.motak
      ? datuak.motak
      : datuak.types.map((t) => t.type.name);
    // PokeAPIk dezimetrotan eta hektogramotan itzultzen ditu
    this.altuera =
      datuak.altuera !== undefined ? datuak.altuera : datuak.height / 10;
    this.pisua =
      datuak.pisua !== undefined ? datuak.pisua : datuak.weight / 10;
    this.legendarioa = Boolean(datuak.legendarioa);
    this.balorazioa = Number(balorazioa);
    this.iruzkina = iruzkina;
    this.gordetakoData = gordetakoData || new Date().toISOString();
  }

  toHTML() {
    return `
      <div class="item-txartela" data-id="${this.id}">
        <img src="${this.irudia}" alt="${this.izena}">
        <h4>#${this.id} ${this.izena.toUpperCase()}</h4>
        <p>Motak: ${this.motak.join(", ")}</p>
        ${this.balorazioa ? `<p>Balorazioa: ${this.balorazioa}/5</p>` : ""}
      </div>
    `;
  }

  toXehetasunHTML(gordetzekoAukera = true) {
    let formularioaHTML = "";
    if (gordetzekoAukera) {
      formularioaHTML = `
        <hr style="margin: 12px 0;">
        <label for="balorazioa-input">Balorazioa (1-5):</label>
        <input type="number" id="balorazioa-input" min="1" max="5" value="5">
        <br><br>
        <label for="iruzkina-input">Iruzkina:</label><br>
        <textarea id="iruzkina-input" rows="3" style="width: 100%;" placeholder="Idatzi hemen zure iritzia..."></textarea>
        <br><br>
        <button id="gorde-bilduman-btn" class="botoi-nagusia">Gehitu bildumara</button>
        <p id="gorde-mezua" style="margin-top: 8px;"></p>
      `;
    } else {
      formularioaHTML = `
        <hr style="margin: 12px 0;">
        <p><strong>Balorazioa:</strong> ${this.balorazioa} / 5</p>
        <p><strong>Iruzkina:</strong> ${this.iruzkina || "Iruzkinik gabe"}</p>
        <p><strong>Gordetako data:</strong> ${new Date(this.gordetakoData).toLocaleString()}</p>
      `;
    }

    return `
      <div>
        <img class="xehetasun-irudia" src="${this.irudia}" alt="${this.izena}">
        <h3>#${this.id} ${this.izena.toUpperCase()}</h3>
        <p><strong>Motak:</strong> ${this.motak.join(", ")}</p>
        <p><strong>Altuera:</strong> ${this.altuera} m</p>
        <p><strong>Pisua:</strong> ${this.pisua} kg</p>
        <p><strong>Legendarioa:</strong> ${this.legendarioa ? "Bai" : "Ez"}</p>
        ${formularioaHTML}
      </div>
    `;
  }

  toStorageObject() {
    return {
      id: this.id,
      izena: this.izena,
      irudia: this.irudia,
      motak: this.motak,
      altuera: this.altuera,
      pisua: this.pisua,
      legendarioa: this.legendarioa,
      balorazioa: this.balorazioa,
      iruzkina: this.iruzkina,
      gordetakoData: this.gordetakoData,
    };
  }

  static fromStorageObject(obj) {
    return new Item(obj, obj.balorazioa, obj.iruzkina, obj.gordetakoData);
  }
}
