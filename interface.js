"use strict";

const chemins = {
  dashboard:'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
  box:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
  arrows:'<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', plus:'<path d="M12 5v14M5 12h14"/>',
  user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  reset:'<path d="M3 10a9 9 0 1 1 1 8M3 4v6h6"/>',
  laptop:'<rect x="4" y="4" width="16" height="12" rx="1.5"/><path d="m4 16-2 3v1h20v-1l-2-3"/>',
  projector:'<rect x="2" y="7" width="20" height="11" rx="2"/><circle cx="16" cy="12.5" r="3"/><path d="M5 11h4m-4 3h4M5 18v2m14-2v2"/>',
  monitor:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
  headset:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="12" width="4" height="8" rx="2"/><rect x="17" y="12" width="4" height="8" rx="2"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
  close:'<path d="m6 6 12 12m0-12L6 18"/>', list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1"/>'
};
function icone(cle) {
  return '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+chemins[cle]+'</svg>';
}
function html(valeur) {
  return String(valeur).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function dateLisible(date, long = false) {
  return new Intl.DateTimeFormat("fr-FR", long ? { weekday:"long", day:"numeric", month:"long", year:"numeric" } :
    { day:"numeric", month:"short", year:"numeric" }).format(new Date(date+"T12:00:00"));
}
const page = document.querySelector("main");
const dialogue = document.querySelector("dialog");
const filtre = { recherche:"", categorie:"", statut:"", prets:"actifs" };
let parc;
let minuteur;
function notifier(texte) {
  const zone = document.querySelector("#message");
  zone.textContent = texte;
  clearTimeout(minuteur);
  minuteur = setTimeout(() => zone.textContent = "", 5200);
}
function route() {
  const nom = location.hash.slice(1);
  return ["catalogue","prets"].includes(nom) ? nom : "accueil";
}
function entete(titre, description, action) {
  return `<div class="entete"><div><h1>${titre}</h1><p>${description}</p></div>${action}</div>`;
}
function bouton(texte, action, cl = "principal", symbole = "plus", id = "") {
  return `<button type="button" class="btn ${cl}" data-action="${action}" data-id="${html(id)}">${icone(symbole)}${texte}</button>`;
}
function etiquette(texte, classe) { return `<span class="badge ${classe}"><i></i>${texte}</span>`; }
function statutPret(p) {
  if (!p.actif) return etiquette("Restitué","neutre");
  if (p.enRetard) return etiquette("En retard","rouge");
  if (p.echeance === jour()) return etiquette("Aujourd’hui","ambre");
  return etiquette("En cours","bleu");
}
function statutMateriel(m) {
  const statuts = {
    dispo: ["Disponible", "vert"],
    prete: ["En prêt", "bleu"],
    maintenance: ["En maintenance", "ambre"]
  };
  return etiquette(...statuts[parc.statutMateriel(m.id)]);
}
function vignette(m) {
  return `<span class="vignette ${m.categorie}">${icone(categories[m.categorie].icone)}</span>`;
}
function celluleMateriel(m) {
  return `<div class="item">${vignette(m)}<div><button type="button" class="nom-materiel" data-action="fiche" data-id="${html(m.id)}">${html(m.nom)}</button><small class="ref">${html(m.id)}</small></div></div>`;
}
function ficheChiffre(valeur, titre, symbole, teinte, action, detail) {
  return `<button class="chiffre" data-action="${action}"><span class="stat-icon ${teinte}">${icone(symbole)}</span><span class="valeur">${valeur}</span><span class="stat-label">${titre}</span><span class="detail">${detail}</span></button>`;
}
function accueil() {
  const actifs = parc.prets.filter(p => p.actif).sort((a,b)=>a.echeance.localeCompare(b.echeance));
  const retards = actifs.filter(p=>p.enRetard).length;
  const total = parc.materiels.length;
  const maintenance = parc.materiels.filter(m => m.panneActive).length;
  const disponibles = parc.materiels.filter(m => parc.statutMateriel(m.id) === "dispo").length;
  const vedette = parc.materiels.find(m=>m.id==="VP-001");
  const vedettePretee = parc.pretActif(vedette.id);
  const lignes = actifs.slice(0,3).map(p => {
    const m = parc.materiels.find(m => m.id === p.materielId);
    const e = parc.employes.find(e => e.id === p.employeId);
    return `<tr><td>${celluleMateriel(m)}</td><td>${html(e.nom)}</td><td>${dateLisible(p.echeance)}</td><td>${statutPret(p)}</td></tr>`;
  }).join("");
  return entete("Vue d’ensemble", "Disponibilités du parc et suivi des prêts.", bouton("Nouveau prêt","preter")) +
    `<section class="hero" aria-label="Matériel à la une"><div class="hero-photo"></div><div class="hero-copy"><div class="mono hero-kicker"><span></span>MATÉRIEL À LA UNE</div>
    <h2>Vidéoprojecteur Atlas</h2><p><span class="hero-ref">VP-001</span><span class="divider"></span>${vedette.panneActive?"En maintenance":vedettePretee?"En prêt":"Disponible au prêt"}</p>
    ${vedette.panneActive ? bouton("Voir la fiche","fiche","lime","arrow",vedette.id) : vedettePretee ? bouton("Consulter le prêt","voir-vedette","lime","arrow") : bouton("Prêter ce matériel","preter","lime","arrow",vedette.id)}</div></section>
    <div class="chiffres">
    ${ficheChiffre(total,"Matériels","box","gris","tous","dans le catalogue")}
    ${ficheChiffre(disponibles,"Disponibles","check","vert","disponibles","prêts à être utilisés")}
    ${ficheChiffre(actifs.length,"Prêts en cours","arrows","lavande","actifs","matériels empruntés")}
    ${ficheChiffre(retards,"En retard","clock","peche","retards","échéance dépassée")}
    </div>
    ${maintenance ? `<div class="maintenance-banner"><div><strong>${maintenance} matériel${maintenance>1?"s":""} en maintenance</strong><p>Les appareils signalés en panne restent indisponibles jusqu’à leur remise en service.</p></div>${bouton("Voir le matériel","maintenance","secondaire","arrow")}</div>` : ""}
    <div class="grille-bas"><section class="panel"><div class="panel-head"><h2>Prochains retours</h2><a href="#prets" data-action="actifs">Voir les prêts ${icone("arrow")}</a></div>
    ${lignes ? `<div class="table-scroll"><table><thead><tr><th>Matériel</th><th>Emprunteur</th><th>Échéance</th><th>Statut</th></tr></thead><tbody>${lignes}</tbody></table></div>` : '<p class="vide">Aucun retour de prêt à suivre.</p>'}</section>
    <section class="panel repartition"><div class="panel-head"><h2>Répartition du parc</h2></div>
    ${Object.entries(categories).map(([cle,cat])=>{const n=parc.materiels.filter(m=>m.categorie===cle).length; return `<div class="bar-row"><div><span>${cat.nom}</span><b>${n}</b></div><div class="rail"><i class="${cle}" style="width:${100*n/total}%"></i></div></div>`;}).join("")}</section></div>`;
}
function normalise(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(); }
function optionsCategories() {
  return Object.entries(categories).map(([cle,cat])=>`<option value="${cle}">${cat.nom}</option>`).join("");
}
function listeCatalogue() {
  const resultats = parc.materiels.filter(m => {
    const statut = parc.statutMateriel(m.id);
    return (!filtre.categorie || m.categorie === filtre.categorie) &&
      (!filtre.statut || statut === filtre.statut) &&
      normalise(m.nom+" "+m.id).includes(normalise(filtre.recherche.trim()));
  });
  const lignes = resultats.map(m => {
    const p = parc.pretActif(m.id);
    return `<tr><td>${celluleMateriel(m)}</td><td>${categories[m.categorie].nom}</td><td>${statutMateriel(m)}</td><td class="actions">${bouton("Fiche","fiche","leger","list",m.id)} ${m.panneActive ? "" : p?bouton("Voir le prêt","detail","leger","list",p.id):bouton("Prêter","preter","leger","arrow",m.id)}</td></tr>`;
  }).join("");
  return lignes ? `<div class="table-scroll"><table><thead><tr><th>Matériel</th><th>Catégorie</th><th>Disponibilité</th><th><span class="sr">Action</span></th></tr></thead><tbody>${lignes}</tbody></table></div>` : '<p class="vide">Aucun matériel ne correspond à ces critères.</p>';
}
function catalogue() {
  return entete("Catalogue", "Consultez le matériel et sa disponibilité.",bouton("Ajouter un matériel","ajouter")) +
    `<section class="panel"><div class="tools"><label class="search">${icone("search")}<input id="recherche" aria-label="Rechercher un matériel" placeholder="Rechercher un nom, une référence…" value="${html(filtre.recherche)}"></label>
    <select id="categorie" aria-label="Catégorie"><option value="">Toutes les catégories</option>${optionsCategories()}</select>
    <select id="statut" aria-label="Disponibilité"><option value="">Toutes les disponibilités</option><option value="dispo">Disponible</option><option value="prete">En prêt</option><option value="maintenance">En maintenance</option></select></div>
    <div id="resultats">${listeCatalogue()}</div></section>`;
}
function pagePrets() {
  const modes = [["actifs","En cours"],["retards","En retard"],["historique","Historique des retours"]];
  const ps = parc.prets.filter(p => filtre.prets==="historique"?!p.actif:filtre.prets==="retards"?p.enRetard:p.actif);
  ps.sort((a,b)=>filtre.prets==="historique"?b.retour.localeCompare(a.retour) || b.restitution.localeCompare(a.restitution):a.echeance.localeCompare(b.echeance));
  const lignes = ps.map(p => {
    const m = parc.materiels.find(m=>m.id===p.materielId);
    const e = parc.employes.find(e=>e.id===p.employeId);
    return `<tr><td>${celluleMateriel(m)}</td><td><strong>${html(e.nom)}</strong><small>${html(e.service)}</small></td><td>${dateLisible(p.debut)}</td><td>${dateLisible(p.retour||p.echeance)}</td><td>${statutPret(p)}</td><td class="actions">${bouton(p.actif?"Restituer":"Détails",p.actif?"retour":"detail","leger",p.actif?"reset":"list",p.id)}</td></tr>`;
  }).join("");
  return entete("Suivi des prêts","Retrouvez les emprunteurs, les échéances et les restitutions.",bouton("Nouveau prêt","preter"))+
  `<section class="panel"><div class="tabs">${modes.map(([id,t])=>`<button data-action="${id}" aria-pressed="${filtre.prets===id}">${t}</button>`).join("")}</div>
  ${lignes?`<div class="table-scroll"><table><thead><tr><th>Matériel</th><th>Emprunteur</th><th>Départ</th><th>${filtre.prets==="historique"?"Retour effectif":"Échéance"}</th><th>Statut</th><th><span class="sr">Action</span></th></tr></thead><tbody>${lignes}</tbody></table></div>`:'<p class="vide">Aucun prêt dans cette liste.</p>'}</section>`;
}
function afficher() {
  const vue = route();
  document.querySelectorAll("nav a").forEach(a=>{
    if (a.hash==="#"+vue) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current");
  });
  page.innerHTML = vue==="accueil"?accueil():vue==="catalogue"?catalogue():pagePrets();
  if (vue==="catalogue") {
    document.querySelector("#categorie").value=filtre.categorie;
    document.querySelector("#statut").value=filtre.statut;
  }
  document.title = page.querySelector("h1").textContent + " · ParcPrêt";
}
function aller(vue) {
  if (route()===vue) afficher(); else location.hash=vue;
}
function ouvrir(titre, corps, large = false) {
  dialogue.classList.toggle("fiche-dialog", large);
  document.querySelector("#dialog-content").innerHTML = `<div class="dialog-head"><h2 id="titre-dialogue">${titre}</h2><button type="button" class="x" aria-label="Fermer" data-action="fermer">${icone("close")}</button></div>${corps}`;
  if (!dialogue.open) dialogue.showModal();
}
function finForm(texte) {
  return `<p class="erreur" role="alert"></p><div class="form-actions"><button type="button" class="btn secondaire" data-action="fermer">Annuler</button><button class="btn principal" type="submit">${texte}</button></div></form>`;
}
function nouveauPret(id) {
  const disponibles = parc.materiels.filter(m=>parc.statutMateriel(m.id)==="dispo");
  if (!disponibles.length) { ouvrir("Nouveau prêt",'<p>Aucun matériel disponible. Consultez les prêts en cours et les appareils en maintenance.</p>'); return; }
  if (id && !disponibles.some(m=>m.id===id)) { notifier("Ce matériel est indisponible."); afficher(); return; }
  ouvrir("Nouveau prêt", `<form data-type="pret"><label>Matériel<select name="materiel" aria-label="Matériel" required><option value="">Choisir un matériel</option>${disponibles.map(m=>`<option value="${html(m.id)}" ${m.id===id?"selected":""}>${html(m.nom)} · ${html(m.id)}</option>`).join("")}</select></label>
  <label>Emprunteur<select name="employe" aria-label="Emprunteur" required><option value="">Choisir un emprunteur</option>${parc.employes.map(e=>`<option value="${html(e.id)}">${html(e.nom)} · ${html(e.service)}</option>`).join("")}<option value="nouveau">＋ Ajouter un employé</option></select></label>
  <div id="nouvel-employe" hidden><label>Nom complet<input name="nom" maxlength="80" disabled></label><label>Service<input name="service" maxlength="80" disabled></label></div>
  <label>Retour prévu le<input required type="date" name="echeance" min="${jour()}" value="${jour(7)}"></label>${finForm("Enregistrer le prêt")}`);
}
function details(id, retour=false) {
  const p = parc.prets.find(p=>p.id===id);
  if (!p) { notifier("Prêt introuvable."); return; }
  const m=parc.materiels.find(m=>m.id===p.materielId), e=parc.employes.find(e=>e.id===p.employeId);
  const corps=`<div class="resume">${celluleMateriel(m)}${statutPret(p)}</div><dl>
    <dt>Emprunteur</dt><dd>${html(e.nom)} · ${html(e.service)}</dd><dt>Date de départ</dt><dd>${dateLisible(p.debut)}</dd><dt>Retour prévu</dt><dd>${dateLisible(p.echeance)}</dd>
    ${p.retour?`<dt>Retour effectif</dt><dd>${dateLisible(p.retour)}</dd><dt>État au retour</dt><dd>${p.etatRetour==="panne"?"Panne signalée":p.etatRetour==="bon"?"Bon état":"Non renseigné"}</dd>`:""}</dl>
    ${p.anomalie?`<div class="incident"><strong>Panne signalée au retour</strong><p>${html(p.anomalie)}</p></div>`:""}`;
  ouvrir(retour?"Enregistrer le retour":"Détail du prêt",corps+(retour?
    `<form data-type="retour"><input type="hidden" name="id" value="${html(id)}">
    <label>État au retour<select name="etat" aria-label="État au retour"><option value="bon">Bon état</option><option value="panne">Panne signalée</option></select></label>
    <div id="signalement" hidden><label>Description de la panne<textarea name="anomalie" rows="3" maxlength="500" disabled placeholder="Ex. L’image clignote après quelques minutes."></textarea></label></div>
    <p id="consequence-retour" class="aide">Le matériel sera de nouveau disponible au prêt.</p>${finForm("Confirmer le retour")}` :
    p.actif?bouton("Enregistrer le retour","retour","principal","reset",id):""));
}

function ficheMateriel(id) {
  const m = parc.materiels.find(m => m.id === id);
  if (!m) { notifier("Matériel introuvable."); return; }
  const actif = parc.pretActif(id);
  const emprunts = parc.prets.filter(p => p.materielId === id);
  const evenements = [];
  emprunts.forEach(p => {
    const e = parc.employes.find(e => e.id === p.employeId);
    evenements.push({ date:p.debut, instant:p.creation, titre:"Prêt enregistré",
      texte:e.nom + " · " + e.service + " · Retour prévu le " + dateLisible(p.echeance) });
    if (p.retour) evenements.push({ date:p.retour, instant:p.restitution, titre:"Retour enregistré",
      texte:e.nom + " · " + (p.etatRetour==="bon"?"Bon état":p.etatRetour==="panne"?"Panne signalée":"État non renseigné") });
  });
  m.incidents.forEach(incident => {
    evenements.push({ date:incident.date, instant:incident.signalement, titre:"Passage en maintenance", texte:incident.description });
    if (incident.resolution) evenements.push({ date:incident.resolution, instant:incident.reparation, titre:"Remise en service",
      texte:"Appareil vérifié et disponible au prêt." });
  });
  // À date égale, les événements les plus récemment enregistrés apparaissent en premier.
  evenements.reverse().sort((a,b) => b.date.localeCompare(a.date) || (b.instant || "").localeCompare(a.instant || ""));
  const e = actif && parc.employes.find(e => e.id === actif.employeId);
  const action = m.panneActive ? bouton("Remettre en service","reparer","principal","check",id) :
    actif ? bouton("Enregistrer le retour","retour","principal","reset",actif.id) :
    bouton("Prêter ce matériel","preter","principal","arrow",id);
  ouvrir("Fiche matériel", `<div class="fiche-identite">${vignette(m)}<div><h3>${html(m.nom)}</h3><p class="mono">${html(m.id)} · ${categories[m.categorie].nom}</p></div>${statutMateriel(m)}</div>
    ${m.panneActive ? `<section class="incident"><h3>Panne en cours</h3><p>${html(m.panneActive.description)}</p><small>Signalée le ${dateLisible(m.panneActive.date)}</small></section>` : ""}
    <dl class="fiche-infos"><dt>Emprunteur actuel</dt><dd>${e?html(e.nom)+" · "+html(e.service):"Aucun"}</dd>
    ${actif?`<dt>Retour prévu</dt><dd>${dateLisible(actif.echeance)} ${statutPret(actif)}</dd>`:""}
    <dt>Nombre de prêts</dt><dd>${emprunts.length}</dd></dl>
    <div class="fiche-action">${action}</div>
    <section class="historique"><h3>Historique du matériel</h3><p>Prêts, retours et interventions.</p>
    ${evenements.length?`<ol class="timeline">${evenements.map(ev=>`<li><time datetime="${ev.date}">${dateLisible(ev.date)}</time><strong>${ev.titre}</strong><p>${html(ev.texte)}</p></li>`).join("")}</ol>`:'<p class="vide">Aucun événement enregistré pour cet appareil.</p>'}</section>`, true);
}

function agir(action,id) {
  if (action==="fermer") { dialogue.close(); return; }
  if (["actifs","retards","historique"].includes(action)) { filtre.prets=action; aller("prets"); return; }
  if (["tous","disponibles","maintenance"].includes(action)) {
    Object.assign(filtre,{statut:action==="tous"?"":action==="maintenance"?"maintenance":"dispo",categorie:"",recherche:""}); aller("catalogue"); return;
  }
  if (action==="fiche") ficheMateriel(id);
  if (action==="reparer") {
    const m = parc.materiels.find(m => m.id === id);
    if (!m?.panneActive) { notifier("Ce matériel est déjà en service."); return; }
    ouvrir("Remettre en service", `<div class="resume">${celluleMateriel(m)}${statutMateriel(m)}</div>
      <p class="confirmation">Confirmez que l’appareil a été vérifié et peut être prêté de nouveau. Le signalement restera dans son historique.</p>
      <form data-type="reparation"><input type="hidden" name="id" value="${html(id)}">${finForm("Confirmer la remise en service")}`);
  }
  if (action==="preter") nouveauPret(id);
  if (action==="detail" || action==="retour") details(id,action==="retour");
  if (action==="voir-vedette") {
    const p=parc.pretActif("VP-001"); if (p) details(p.id); else nouveauPret("VP-001");
  }
  if (action==="ajouter") ouvrir("Ajouter un matériel",`<form data-type="materiel">
    <label>Nom du matériel<input name="nom" required maxlength="80" placeholder="Ex. Écran de réunion"></label>
    <label>Référence d’inventaire<input name="id" required minlength="2" maxlength="20" pattern="(?:[A-Za-z0-9]|-){2,20}" placeholder="Ex. EC-004"></label>
    <label>Catégorie<select name="categorie" aria-label="Catégorie">${optionsCategories()}</select></label>${finForm("Ajouter au catalogue")}`);
}
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-action]");
  if (b) { ev.preventDefault(); agir(b.dataset.action,b.dataset.id); }
});
document.addEventListener("input",ev=>{
  if (["recherche","categorie","statut"].includes(ev.target.id)) {
    filtre[ev.target.id]=ev.target.value; document.querySelector("#resultats").innerHTML=listeCatalogue();
  }
});
dialogue.addEventListener("change",ev=>{
  if (ev.target.name==="etat") {
    const panne = ev.target.value === "panne";
    const bloc = dialogue.querySelector("#signalement");
    bloc.hidden = !panne;
    const champ = bloc.querySelector("textarea");
    champ.disabled = !panne;
    champ.required = panne;
    dialogue.querySelector("#consequence-retour").textContent = panne ?
      "Le prêt sera clôturé. L’appareil passera en maintenance et son prêt sera bloqué." :
      "Le matériel sera de nouveau disponible au prêt.";
  }
  if (ev.target.name==="employe") {
    const bloc=dialogue.querySelector("#nouvel-employe"); bloc.hidden=ev.target.value!=="nouveau";
    bloc.querySelectorAll("input").forEach(i=>{i.disabled=bloc.hidden; i.required=!bloc.hidden;});
  }
});
dialogue.addEventListener("submit",async ev=>{
  ev.preventDefault();
  const form=ev.target;
  const data=Object.fromEntries(new FormData(form));
  const type=form.dataset.type;
  const submit=form.querySelector('[type="submit"]');
  submit.disabled=true;
  function appliquer() {
    const courant=type==="reset"?Parc.demonstration():Parc.charger();
    if (type==="pret") {
      const employe=data.employe==="nouveau"?courant.ajouterEmploye(data.nom,data.service):data.employe;
      courant.preter(data.materiel,employe,data.echeance);
    }
    if (type==="retour") courant.restituer(data.id, data.etat, data.anomalie);
    if (type==="reparation") courant.remettreEnService(data.id);
    if (type==="materiel") courant.ajouterMateriel(data.id.trim().toUpperCase(),data.nom,data.categorie);
    courant.sauvegarder(); parc=courant;
  }
  try {
    if (navigator.locks) await navigator.locks.request("parcpret-ecriture",appliquer); else appliquer();
    dialogue.close();
    if (type==="pret" || type==="retour") { filtre.prets=type==="pret"?"actifs":"historique"; aller("prets"); }
    else if (type==="reset") { Object.assign(filtre,{recherche:"",categorie:"",statut:"",prets:"actifs"}); aller("accueil"); }
    else if (type==="reparation") { afficher(); ficheMateriel(data.id); }
    else { Object.assign(filtre,{recherche:"",categorie:"",statut:""}); afficher(); }
    notifier({pret:"Prêt enregistré.",retour:data.etat==="panne"?"Retour enregistré. Le matériel est en maintenance.":"Retour enregistré. Le matériel est disponible.",reparation:"Matériel remis en service.",materiel:"Matériel ajouté.",reset:"Données de démonstration restaurées."}[type]);
  } catch (err) {
    form.querySelector(".erreur").textContent=err.name==="QuotaExceededError"?"Stockage plein. La modification n’a pas été enregistrée.":err.message;
    submit.disabled=false;
  }
});
document.querySelector("#reset").onclick=()=>ouvrir("Réinitialiser la démo ?",`<p>Les matériels, employés et prêts de ce navigateur seront remplacés par les exemples de départ.</p><form data-type="reset">${finForm("Réinitialiser")}`);
function demarrer() {
  try { parc=Parc.charger(); afficher(); }
  catch { page.innerHTML='<h1>Données locales inaccessibles</h1><p>Autorisez le stockage dans votre navigateur ou réinitialisez les données de démonstration.</p>'; }
}
window.addEventListener("hashchange",()=>{ if(dialogue.open) dialogue.close(); demarrer(); window.scrollTo(0,0); });
window.addEventListener("storage",ev=>{if (!ev.key || ev.key==="parcpret.v1") demarrer();});
document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icone(el.dataset.icon));
demarrer();



