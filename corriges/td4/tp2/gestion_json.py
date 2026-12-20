import json

# 1. Lire : texte JSON -> dictionnaires et listes Python
with open("universite.json", "r", encoding="utf-8") as f:
    data = json.load(f)

# 2. Extraire la liste des étudiants
print("Étudiants :")
for e in data["etudiants"]:
    print(" -", e["matricule"], e["prenom"], e["nom"])

# 3. Ajouter un étudiant (en refusant un matricule déjà pris)
nouveau = {"matricule": "ET004", "nom": "Sarr", "prenom": "Fatou", "langues": ["fr"]}
if all(e["matricule"] != nouveau["matricule"] for e in data["etudiants"]):
    data["etudiants"].append(nouveau)

# 4. Supprimer un cours ET ses inscriptions, sinon elles pointent dans le vide
code = "INF412"
data["cours"] = [c for c in data["cours"] if c["code"] != code]
data["inscriptions"] = [i for i in data["inscriptions"] if i["cours"] != code]

# 5. Compter les inscriptions
print("Nombre total d'inscriptions :", len(data["inscriptions"]))

# 6. Réexporter : dictionnaires Python -> texte JSON
with open("universite_modifie.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
print("Export terminé :", len(data["etudiants"]), "étudiants,", len(data["cours"]), "cours")
