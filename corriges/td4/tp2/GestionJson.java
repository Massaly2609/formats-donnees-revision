import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.databind.node.*;
import java.io.File;

public class GestionJson {
  public static void main(String[] args) throws Exception {
    ObjectMapper mapper = new ObjectMapper();

    // 1. Parser : le fichier devient un arbre de noeuds
    ObjectNode racine = (ObjectNode) mapper.readTree(new File("universite.json"));

    // 2. Lire des valeurs
    String sigle = racine.get("universite").get("sigle").asText();
    int credits = racine.at("/cours/0/credits").asInt();      // chemin dans l'arbre
    System.out.println(sigle + " : premier cours à " + credits + " crédits");
    for (JsonNode e : racine.get("etudiants"))
      System.out.println(" - " + e.get("matricule").asText() + " " + e.get("nom").asText());

    // 3. Modifier une valeur
    ((ObjectNode) racine.get("cours").get(0)).put("credits", 6);

    // 4. Ajouter un élément dans un tableau
    ArrayNode etudiants = (ArrayNode) racine.get("etudiants");
    ObjectNode n = etudiants.addObject();
    n.put("matricule", "ET004").put("nom", "Sarr").put("prenom", "Fatou");
    n.putArray("langues").add("fr");

    // 5. Sérialiser : l'arbre redevient du texte
    mapper.writerWithDefaultPrettyPrinter()
          .writeValue(new File("universite_java.json"), racine);
    System.out.println("Export terminé : " + etudiants.size() + " étudiants");
  }
}
