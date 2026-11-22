class bildumaStorage {
  static KEY = "pokeBilduma";

  static denakLortu() {
    const datuak = localStorage.getItem(this.KEY);
    return datuak ? JSON.parse(datuak) : [];
  }

  static gorde(item) {
    const bilduma = this.denakLortu();
    const badago = bilduma.some((x) => x.id === item.id);
    if (badago) {
      return false;
    }
    bilduma.push(item.toStorageObject());
    localStorage.setItem(this.KEY, JSON.stringify(bilduma));
    return true;
  }

  static itemBezalaLortu() {
    return this.denakLortu().map((obj) => Item.fromStorageObject(obj));
  }

  static ezabatu(id) {
    const berria = this.denakLortu().filter((x) => x.id !== Number(id));
    localStorage.setItem(this.KEY, JSON.stringify(berria));
  }

  static eguneratu(item) {
    const berria = this.denakLortu().map((x) =>
      x.id === item.id ? item.toStorageObject() : x
    );
    localStorage.setItem(this.KEY, JSON.stringify(berria));
  }

  static hustu() {
    localStorage.removeItem(this.KEY);
  }
}
