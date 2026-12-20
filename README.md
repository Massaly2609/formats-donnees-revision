# Cahier de Formats et données

Site de révision du cours **Formats et manipulation de données** (Master 1 Informatique, UASZ).

Le site est organisé en parcours de 19 étapes :

| Partie | Étapes |
| --- | --- |
| Le cours | Formats de données, CSV, introduction à XML, syntaxe, espaces de noms, DTD, schémas XML (XSD), JSON, YAML |
| TD et TP corrigés | TD 1, TD 2, TD 3, TD / TP 4 (JSON, avec Python et Java), TP CSV (PostgreSQL, Python, PHP), relecture des fichiers de TP XML, JSON et YAML |
| S'entraîner | QCM blanc (94 questions), sujet sur table chronométré, fiche mémo |

Chaque exercice suit le même plan : l'énoncé, la méthode, puis la correction (fichiers complets et tests valide / invalide).

## Utiliser le site

C'est un site statique : il n'y a rien à installer.

- **En ligne** : avec GitHub Pages, la page d'accueil est `index.html`.
- **Sur ton ordinateur** : lance un petit serveur dans ce dossier, puis ouvre <http://localhost:8000>.

  ```
  python -m http.server 8000
  ```

  En ouvrant `index.html` par un double-clic, la plupart des navigateurs affichent aussi le site.

La progression (étapes cochées, meilleure note au QCM) est enregistrée dans le navigateur (`localStorage`), sur l'appareil utilisé.

## Contenu du dossier

```
index.html              toutes les pages du site
assets/css/style.css    le design
assets/js/questions.js  la banque de questions du QCM
assets/js/formats.js    les lecteurs JSON et YAML, avec messages en français
assets/js/app.js        navigation, recherche (Ctrl K), outils, QCM, progression
corriges/               les fichiers corrigés, téléchargeables depuis le site
  td1/ td2/ td3/          XML, DTD et XSD de chaque exercice
  td4/                    JSON, JSON Schema, Python et Java de la fiche JSON
  yaml/                   les fichiers YAML des exercices
  tp-csv/                 les fichiers CSV d'exemple du TP
  tp-json/                JSON et Python des exercices tirés du TP
```

Les fichiers XML de `corriges/` ont été vérifiés avec un validateur (lxml) : chaque document est valide pour sa DTD et pour son schéma. Les fichiers JSON et YAML ont été relus par des parseurs (Node.js, SnakeYAML, ajv pour JSON Schema) et les programmes Python et Java ont été exécutés. Deux fichiers sont faux exprès, car ils servent d'énoncé : `td4/tp1/universite_erreurs.json` et `yaml/config_erreurs.yaml`.

Pour valider un fichier toi-même :

```
xmllint --noout --valid corriges/td3/ex2/patient.xml
xmllint --noout --schema corriges/td3/ex2/patient.xsd corriges/td3/ex2/patient_xsd.xml
```

## Ce que le dépôt ne contient pas

- Les supports PDF du cours et les fiches de TD : ils appartiennent à l'enseignant et restent hors ligne.
- Aucun mot de passe ni fichier de configuration de base de données.

Le contenu du cours est réexpliqué pour la révision ; les supports originaux font foi.
