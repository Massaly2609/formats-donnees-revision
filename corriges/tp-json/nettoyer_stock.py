import json, re

def date_iso(s):
    """30-05-2024 ou 30/12/2023 -> 2024-05-30 ; chaîne vide -> None (null)"""
    if not s:
        return None
    m = re.fullmatch(r"(\d{2})[-/](\d{2})[-/](\d{4})", s)
    return f"{m[3]}-{m[2]}-{m[1]}" if m else s      # déjà au bon format

with open("stock_brut.json", encoding="utf-8") as f:
    brut = json.load(f)

propre = []
for p in brut:
    propre.append({
        "reference": p.get("idDesignation") or p.get("Reference"),   # une seule clé
        "designation": p.get("designation") or p.get("libeleProduit"),
        "quantite": int(p["quantite"]),                              # de vrais nombres
        "prixUnitaire": int(p["prixunitaire"]),
        "dateExpiration": date_iso(p["dateExpiration"]),
    })

with open("stock_propre.json", "w", encoding="utf-8") as f:
    json.dump(propre, f, ensure_ascii=False, indent=2)
print("Valeur du stock :", sum(p["quantite"] * p["prixUnitaire"] for p in propre))
