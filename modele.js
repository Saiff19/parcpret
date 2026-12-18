"use strict";

// Une date métier est un jour du calendrier local, au format AAAA-MM-JJ.
function jour(decalage = 0) {
  const date = new Date();
  date.setDate(date.getDate() + decalage);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")].join("-");
}

const categories = {
  PC: { nom: "Ordinateurs", icone: "laptop" },
  VP: { nom: "Projection", icone: "projector" },
  EC: { nom: "Écrans", icone: "monitor" },
  AC: { nom: "Accessoires", icone: "headset" }
};

class Materiel {
  constructor(id, nom, categorie, incidents = []) {
    Object.assign(this, { id, nom, categorie, incidents });
  }
  get panneActive() { return this.incidents.find(incident => !incident.resolution); }
}

class Employe {
  constructor(id, nom, service) {
    Object.assign(this, { id, nom, service });
  }
}

class Pret {
  constructor(id, materielId, employeId, debut, echeance, retour = null, etatRetour = null, anomalie = "", creation = "", restitution = "") {
    Object.assign(this, { id, materielId, employeId, debut, echeance, retour, etatRetour, anomalie, creation, restitution });
  }
  get actif() { return this.retour === null; }
  get enRetard() { return this.actif && this.echeance < jour(); }
}

function identifiant() {
  return crypto.randomUUID ? crypto.randomUUID() :
    Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
}

class Parc {
  constructor(materiels, employes, prets) {
    Object.assign(this, { materiels, employes, prets });
  }
  pretActif(id) {
    return this.prets.find(p => p.materielId === id && p.actif);
  }
  statutMateriel(id) {
    const materiel = this.materiels.find(m => m.id === id);
    if (!materiel) throw Error("Matériel introuvable.");
    if (materiel.panneActive) return "maintenance";
    return this.pretActif(id) ? "prete" : "dispo";
  }
  preter(materielId, employeId, echeance) {
    if (!this.materiels.some(m => m.id === materielId)) throw Error("Matériel introuvable.");
    if (this.pretActif(materielId)) throw Error("Ce matériel est déjà en prêt.");
    if (this.statutMateriel(materielId) === "maintenance") throw Error("Ce matériel est en maintenance.");
    if (!this.employes.some(e => e.id === employeId)) throw Error("Choisissez un emprunteur.");
    const dateRetour = new Date(echeance + "T12:00:00Z");
    if (Number.isNaN(dateRetour.getTime()) || dateRetour.toISOString().slice(0, 10) !== echeance ||
        echeance < jour()) throw Error("Choisissez une échéance égale ou postérieure à aujourd’hui.");
    const pret = new Pret(identifiant(), materielId, employeId, jour(), echeance);
    pret.creation = new Date().toISOString();
    this.prets.push(pret);
  }
  restituer(id, etat = "bon", anomalie = "") {
    const pret = this.prets.find(p => p.id === id);
    if (!pret || !pret.actif) throw Error("Ce prêt est déjà clôturé ou introuvable.");
    if (!["bon", "panne"].includes(etat)) throw Error("Choisissez l’état du matériel au retour.");
    const description = anomalie.trim();
    if (etat === "panne" && (!description || description.length > 500))
      throw Error("Décrivez la panne en 1 à 500 caractères.");
    const materiel = this.materiels.find(m => m.id === pret.materielId);
    const instant = new Date().toISOString();
    if (etat === "panne") materiel.incidents.push({ date: jour(), description, resolution: null, signalement: instant });
    pret.retour = jour();
    pret.etatRetour = etat;
    pret.anomalie = etat === "panne" ? description : "";
    pret.restitution = instant;
  }
  remettreEnService(id) {
    const materiel = this.materiels.find(m => m.id === id);
    if (!materiel?.panneActive) throw Error("Ce matériel est déjà en service ou introuvable.");
    const incident = materiel.panneActive;
    incident.resolution = jour();
    incident.reparation = new Date().toISOString();
  }
  ajouterMateriel(id, nom, categorie) {
    if (!/^[A-Z0-9-]{2,20}$/.test(id) || !nom.trim() || !Object.hasOwn(categories, categorie))
      throw Error("Vérifiez la référence, le nom et la catégorie.");
    if (this.materiels.some(m => m.id === id)) throw Error("Cette référence existe déjà.");
    this.materiels.push(new Materiel(id, nom.trim(), categorie));
  }
  ajouterEmploye(nom, service) {
    if (!nom.trim() || !service.trim()) throw Error("Indiquez le nom et le service.");
    const employe = new Employe(identifiant(), nom.trim(), service.trim());
    this.employes.push(employe);
    return employe.id;
  }
  static demonstration() {
    const materiels = [
      ["VP-001", "Vidéoprojecteur Atlas", "VP"], ["PC-001", "ThinkPad T14", "PC"],
      ["EC-001", "Écran Dell 27″", "EC"], ["AC-001", "Casque Jabra Evolve", "AC"],
      ["PC-002", "MacBook Air 13″", "PC"], ["PC-003", "Latitude 5440", "PC"],
      ["VP-002", "Projecteur de réunion", "VP"], ["EC-002", "Écran LG 24″", "EC"],
      ["PC-004", "EliteBook 840", "PC"], ["AC-002", "Station USB-C", "AC"],
      ["AC-003", "Webcam de conférence", "AC"], ["EC-003", "Moniteur ProArt", "EC"]
    ].map(row => new Materiel(...row));
    const employes = [["E1", "Inès Laurent", "Design"], ["E2", "Adam Benali", "Commercial"],
      ["E3", "Nora Diallo", "Communication"], ["E4", "Hugo Martin", "Informatique"],
      ["E5", "Lina Moreau", "Ressources humaines"]].map(row => new Employe(...row));
    const prets = [
      new Pret("P1", "PC-001", "E1", jour(-6), jour(-1)),
      new Pret("P2", "EC-001", "E2", jour(-3), jour()),
      new Pret("P3", "AC-001", "E3", jour(-1), jour(2)),
      new Pret("P4", "PC-004", "E4", jour(-2), jour(4)),
      new Pret("P5", "VP-001", "E3", jour(-8), jour(-5), jour(-5))
    ];
    return new Parc(materiels, employes, prets);
  }
  static charger() {
    const brut = localStorage.getItem("parcpret.v1");
    if (brut === null) {
      const parc = Parc.demonstration();
      parc.sauvegarder();
      return parc;
    }
    const { materiels, employes, prets } = JSON.parse(brut);
    return new Parc(materiels.map(m => new Materiel(m.id, m.nom, m.categorie, m.incidents)),
      employes.map(e => new Employe(e.id, e.nom, e.service)),
      prets.map(p => new Pret(p.id, p.materielId, p.employeId, p.debut, p.echeance, p.retour, p.etatRetour, p.anomalie, p.creation, p.restitution)));
  }
  sauvegarder() { localStorage.setItem("parcpret.v1", JSON.stringify(this)); }
}
