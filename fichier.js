// ============================================================
//  GESTION DES ÉTUDIANTS — fichier.js
//  Données chargées depuis fichier.json via fetch()
// ============================================================

let data = { etudiants: [], notes: [] };

// ---------- Chargement initial ----------
async function chargerDonnees() {
  try {
    const response = await fetch("fichier.json");
    data = await response.json();
    afficherListeEtudiants();
  } catch (e) {
    console.error("Erreur de chargement du JSON :", e);
  }
}

// ============================================================
// 1. Ajouter un étudiant
// ============================================================
function ajouterEtudiant(nom, prenom, email) {
  const nouvelId = data.etudiants.length
    ? Math.max(...data.etudiants.map(e => e.id)) + 1
    : 1;
  const etudiant = { id: nouvelId, nom, prenom, email };
  data.etudiants.push(etudiant);
  afficherMessage(`✅ Étudiant ${prenom} ${nom} ajouté (ID : ${nouvelId}).`);
  return etudiant;
}

// ============================================================
// 2. Supprimer un étudiant
// ============================================================
function supprimerEtudiant(id) {
  const index = data.etudiants.findIndex(e => e.id === id);
  if (index === -1) {
    afficherMessage(`❌ Aucun étudiant avec l'ID ${id}.`);
    return false;
  }
  const supprime = data.etudiants.splice(index, 1)[0];
  // Supprimer aussi ses notes
  data.notes = data.notes.filter(n => n.etudiantId !== id);
  afficherMessage(`🗑️ Étudiant ${supprime.prenom} ${supprime.nom} supprimé.`);
  return true;
}

// ============================================================
// 3. Liste des étudiants
// ============================================================
function listeEtudiants() {
  return data.etudiants;
}

// ============================================================
// 4. Ajouter une note
// ============================================================
function ajouterNote(etudiantId, matiere, valeur) {
  const etudiant = data.etudiants.find(e => e.id === etudiantId);
  if (!etudiant) {
    afficherMessage(`❌ Étudiant ID ${etudiantId} introuvable.`);
    return false;
  }
  if (valeur < 0 || valeur > 20) {
    afficherMessage("❌ La note doit être entre 0 et 20.");
    return false;
  }
  const nouvelId = data.notes.length
    ? Math.max(...data.notes.map(n => n.id)) + 1
    : 1;
  const note = { id: nouvelId, etudiantId, matiere, valeur };
  data.notes.push(note);
  afficherMessage(`✅ Note ${valeur}/20 en ${matiere} ajoutée pour ${etudiant.prenom} ${etudiant.nom}.`);
  return note;
}

// ============================================================
// 5. Supprimer une note
// ============================================================
function supprimerNote(noteId) {
  const index = data.notes.findIndex(n => n.id === noteId);
  if (index === -1) {
    afficherMessage(`❌ Aucune note avec l'ID ${noteId}.`);
    return false;
  }
  data.notes.splice(index, 1);
  afficherMessage(`🗑️ Note ID ${noteId} supprimée.`);
  return true;
}

// ============================================================
// 6. Liste de toutes les notes
// ============================================================
function listeNotes() {
  return data.notes.map(n => {
    const etudiant = data.etudiants.find(e => e.id === n.etudiantId);
    return {
      ...n,
      etudiant: etudiant ? `${etudiant.prenom} ${etudiant.nom}` : "Inconnu"
    };
  });
}

// ============================================================
// 7. Liste des notes d'un étudiant
// ============================================================
function listeNotesEtudiant(etudiantId) {
  return data.notes.filter(n => n.etudiantId === etudiantId);
}

// ============================================================
// 8. Liste des notes avec moyennes (tous les étudiants)
// ============================================================
function listeAvecMoyennes() {
  return data.etudiants.map(etudiant => {
    const notes = data.notes.filter(n => n.etudiantId === etudiant.id);
    const moyenne =
      notes.length > 0
        ? (notes.reduce((sum, n) => sum + n.valeur, 0) / notes.length).toFixed(2)
        : "—";
    return { ...etudiant, notes, moyenne };
  });
}

// ============================================================
// 9. Moyenne d'un étudiant
// ============================================================
function moyenneEtudiant(etudiantId) {
  const notes = data.notes.filter(n => n.etudiantId === etudiantId);
  if (notes.length === 0) return null;
  return (notes.reduce((sum, n) => sum + n.valeur, 0) / notes.length).toFixed(2);
}

// ============================================================
// 10. Classement par ordre de mérite
// ============================================================
function classementMerite() {
  return listeAvecMoyennes()
    .filter(e => e.moyenne !== "—")
    .sort((a, b) => parseFloat(b.moyenne) - parseFloat(a.moyenne))
    .map((e, index) => ({ rang: index + 1, ...e }));
}

// ============================================================
// Helpers UI
// ============================================================
function afficherMessage(msg) {
  const zone = document.getElementById("message");
  if (zone) {
    zone.textContent = msg;
    zone.className = msg.startsWith("❌") ? "msg error" : "msg success";
    setTimeout(() => { zone.textContent = ""; zone.className = "msg"; }, 4000);
  }
}

function afficherListeEtudiants() {
  afficherResultat(listeEtudiants(), ["id", "nom", "prenom", "email"]);
}

function afficherResultat(tableau, colonnes) {
  const zone = document.getElementById("resultat");
  if (!zone || !tableau) return;

  if (!Array.isArray(tableau) || tableau.length === 0) {
    zone.innerHTML = "<p class='vide'>Aucun résultat.</p>";
    return;
  }

  const cols = colonnes || Object.keys(tableau[0]);
  let html = "<table><thead><tr>";
  cols.forEach(c => { html += `<th>${c}</th>`; });
  html += "</tr></thead><tbody>";
  tableau.forEach(row => {
    html += "<tr>";
    cols.forEach(c => { html += `<td>${row[c] ?? "—"}</td>`; });
    html += "</tr>";
  });
  html += "</tbody></table>";
  zone.innerHTML = html;
}

// Expose pour usage HTML inline
window.ajouterEtudiant   = ajouterEtudiant;
window.supprimerEtudiant = supprimerEtudiant;
window.listeEtudiants    = listeEtudiants;
window.ajouterNote       = ajouterNote;
window.supprimerNote     = supprimerNote;
window.listeNotes        = listeNotes;
window.listeNotesEtudiant= listeNotesEtudiant;
window.listeAvecMoyennes = listeAvecMoyennes;
window.moyenneEtudiant   = moyenneEtudiant;
window.classementMerite  = classementMerite;
window.afficherResultat  = afficherResultat;
window.afficherListeEtudiants = afficherListeEtudiants;

// Démarrage
document.addEventListener("DOMContentLoaded", chargerDonnees);