import json

def lire(nom):
    with open(nom, encoding="utf-8") as f:
        return json.load(f)

etudiants = lire("etudiants.json")
notes = lire("notes.json")

# 1. Ranger les notes par matricule : {"ET001": [note, note], ...}
par_matricule = {}
for n in notes:
    cle = n.pop("matricule")                  # inutile de le répéter dans chaque note
    par_matricule.setdefault(cle, []).append(n)

# 2. Accrocher à chaque étudiant sa liste de notes
for e in etudiants:
    e["notes"] = par_matricule.pop(e["matricule"], [])
    if not e["notes"]:
        print("Attention, aucune note pour", e["matricule"])

# 3. Ce qui reste ne correspond à aucun étudiant
for cle in par_matricule:
    print("Attention, notes sans étudiant :", cle)

with open("etudiants_notes.json", "w", encoding="utf-8") as f:
    json.dump(etudiants, f, ensure_ascii=False, indent=2)
print("Écrit :", len(etudiants), "étudiants")
