# Changelog

Toutes les modifications notables de Synk sont documentées ici.
Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versioning [SemVer](https://semver.org/lang/fr/).

## [1.1.0] - 2026-12-13

### Ajouté

- Tailles par coupe : un choix de coupe (ajustée, classique, ample, oversize,
  baggy) en tête de l'onglet Tailles, gardé d'un lancement à l'autre. Chaque
  carte donne la taille dans la coupe choisie, puis dans chacune des autres.
  Oversize et baggy sont des estimations, à confirmer à l'essayage.
- Sept catégories de plus : blouson ou manteau, jogging ou short, ceinture,
  casquette et bonnet, bracelet ou montre, gants, chaussettes. Chaque grille
  cite ses sources.
- Une carte à qui il manque une mesure dit laquelle prendre, et le jean demande
  l'entrejambe pour sa longueur.

### Corrigé

- L'intervalle de synchronisation automatique choisi dans Paramètres, Sources,
  tient d'un lancement à l'autre au lieu de revenir à 6 heures.
- Une taille estimée enregistrée ne s'affiche plus comme « votre taille ».
- Le PDF de la carte d'identité et l'écran Profil nomment les catégories de
  tailles par leur libellé.

### Sécurité

- Dépendances mises à jour : react-router 7.18.5 (GHSA-2rq8-3rm6-2w8f,
  GHSA-qhgm-jj2j-75wj), serde_json (RUSTSEC-2026-0649, RUSTSEC-2026-0650),
  cookie 0.18.3 (RUSTSEC-2026-0594), url 2.5.9 (RUSTSEC-2026-0592) et
  pin-project-lite 0.2.19.

## [1.0.1] - 2026-11-14

### Corrigé

- Import FIT : un fichier dont un champ de développeur arrive avant sa description (montre ou appli Connect IQ) s'importe, au lieu d'être refusé en entier.
- Les tests ne laissent plus de bases de test dans le dossier temporaire de Windows, et le test d'une sauvegarde refusée ne tombe plus au hasard.

### Sécurité

- Dépendances Rust mises à jour, dont la correction de GHSA-jh2m-fhpj-3vr7.

## [1.0.0] - 2026-11-11

Première version publique. Synk rassemble vos données de santé sur votre machine, sans compte ni télémétrie.

### Ajouté

- Synchronisation de Withings, Oura, Polar, Whoop et Google Health par OAuth, chaque marque avec votre propre application.
- Import de fichiers exportés : Apple Santé, FIT, GPX, TCX et CSV.
- Composition corporelle, tension, sommeil, activité, entraînements, cœur et ECG, vitaux, mensurations, médicaments, analyses de laboratoire et journal.
- Constats automatiques tirés de vos mesures, carte d'identité santé et export PDF.
- Base SQLite locale, jetons OAuth chiffrés dans le Gestionnaire d'identification de Windows, sauvegardes vérifiées.
