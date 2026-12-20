package controladores;

import datos.CartaDAO;
import modelo.Carta;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;
import java.util.HashMap;
import java.util.ArrayList;
import java.util.List;

public class OptcgAPI {

    private static final String[] API_URLS = {
        "https://www.optcgapi.com/api/allSetCards/",
        "https://www.optcgapi.com/api/allSTCards/",
        "https://www.optcgapi.com/api/allPromos/"
    };

    public static String sincronizarBaseDeDatos() {
        try {
            System.out.println("Iniciando sincronización completa con OPTCG API (Sets + Starter Decks + Promos)...");
            CartaDAO cartaDAO = new CartaDAO();
            int cartasInsertadas = 0;

            // Contador compartido entre los 3 endpoints para no sobrescribir reimpresiones/artes alternativos
            HashMap<String, Integer> conteoCartas = new HashMap<>();
            List<String> resumen = new ArrayList<>();

            for (String endpoint : API_URLS) {
                int insertadasEndpoint = 0;
                try {
                    URL url = URI.create(endpoint).toURL();
                    HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                    conn.setRequestMethod("GET");
                    conn.setRequestProperty("User-Agent", "Mozilla/5.0");
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(45000);

                    int code = conn.getResponseCode();
                    if (code != 200) {
                        System.err.println("[OPTCG API] Aviso: HTTP " + code + " en " + endpoint);
                        resumen.add(endpoint + ": HTTP " + code);
                        continue;
                    }

                    StringBuilder responseStr = new StringBuilder();
                    try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), "UTF-8"))) {
                        String line;
                        while ((line = br.readLine()) != null) {
                            responseStr.append(line);
                        }
                    }

                    JsonArray jsonArray = JsonParser.parseString(responseStr.toString()).getAsJsonArray();

                    for (JsonElement element : jsonArray) {
                        JsonObject jsonCarta = element.getAsJsonObject();

                        if (!jsonCarta.has("card_set_id") || jsonCarta.get("card_set_id").isJsonNull()) {
                            continue;
                        }
                        String idBase = jsonCarta.get("card_set_id").getAsString().trim();
                        if (idBase.equals("NULL") || idBase.isEmpty()) {
                            continue;
                        }

                        int apariciones = conteoCartas.getOrDefault(idBase, 0);
                        String idFinal = idBase;
                        String nombreOriginal = obtenerTexto(jsonCarta, "card_name", "Desconocido");
                        String nombreFinal = nombreOriginal;

                        if (apariciones > 0) {
                            idFinal = idBase + "_p" + apariciones;
                            nombreFinal = nombreOriginal + " (Arte Alternativo " + apariciones + ")";
                        }
                        conteoCartas.put(idBase, apariciones + 1);

                        Carta carta = new Carta();
                        carta.setIdCarta(idFinal);
                        carta.setNombreCarta(nombreFinal);
                        carta.setImagen(obtenerTexto(jsonCarta, "card_image", null));
                        carta.setArquetipo(obtenerTexto(jsonCarta, "sub_types", null));
                        carta.setTipo(mapearTipo(obtenerTexto(jsonCarta, "card_type", "")));
                        carta.setColor(extraerYTraducirColores(jsonCarta.get("card_color")));
                        carta.setAtributoCarta(mapearAtributo(obtenerTexto(jsonCarta, "attribute", "")));
                        carta.setCoste(obtenerEnteroSeguro(obtenerTexto(jsonCarta, "card_cost", "0")));
                        carta.setPoder(obtenerEnteroSeguro(obtenerTexto(jsonCarta, "card_power", "0")));
                        carta.setPrecio((float) obtenerNumero(jsonCarta, "market_price", 0.0));

                        cartaDAO.insertarOActualizarCarta(carta);
                        insertadasEndpoint++;
                        cartasInsertadas++;
                    }

                    String label = endpoint.substring(endpoint.indexOf("/api/") + 5).replace("/", "");
                    resumen.add(label + ": " + insertadasEndpoint);
                    System.out.println("[OPTCG API] " + label + " sincronizado: " + insertadasEndpoint + " cartas.");
                } catch (Exception ex) {
                    System.err.println("[OPTCG API] Error en " + endpoint + ": " + ex.getMessage());
                    resumen.add(endpoint + ": ERROR");
                }
            }

            return "¡Éxito! Se han sincronizado " + cartasInsertadas + " cartas totales (" + String.join(", ", resumen) + ").";

        } catch (Exception e) {
            e.printStackTrace();
            return "Error crítico durante la sincronización: " + e.getMessage();
        }
    }

    // ==========================================
    // ESCUDOS ANTIMISSILES (Métodos de Seguridad)
    // ==========================================
    
    private static String obtenerTexto(JsonObject json, String clave, String valorPorDefecto) {
        if (json.has(clave) && !json.get(clave).isJsonNull()) {
            return json.get(clave).getAsString();
        }
        return valorPorDefecto;
    }

    private static double obtenerNumero(JsonObject json, String clave, double valorPorDefecto) {
        if (json.has(clave) && !json.get(clave).isJsonNull()) {
            try { return json.get(clave).getAsDouble(); } 
            catch (Exception e) { return valorPorDefecto; }
        }
        return valorPorDefecto;
    }

    private static int obtenerEnteroSeguro(String valor) {
        if (valor == null || valor.equals("NULL") || valor.isEmpty()) return 0;
        try {
            return Integer.parseInt(valor.replaceAll("[^0-9-]", ""));
        } catch (NumberFormatException e) {
            return 0; 
        }
    }

    // ==========================================
    // MÉTODOS DE TRADUCCIÓN A NUESTRA BD
    // ==========================================

    private static String mapearTipo(String tipoEn) {
        if (tipoEn == null || tipoEn.isEmpty()) return "PERSONAJE";
        return switch (tipoEn.toUpperCase()) {
            case "LEADER" -> "LIDER";
            case "CHARACTER" -> "PERSONAJE";
            case "EVENT" -> "EVENTO";
            case "STAGE" -> "ESCENARIO";
            default -> "PERSONAJE";
        };
    }

    // NUEVO: Escáner inteligente de colores que soporta múltiples colores sin colapsar
    private static String extraerYTraducirColores(JsonElement colElement) {
        if (colElement == null || colElement.isJsonNull()) return "MULTICOLOR";
        
        List<String> coloresEncontrados = new ArrayList<>();
        
        // Si la API devuelve un array: ["Red", "Green"]
        if (colElement.isJsonArray()) {
            JsonArray arr = colElement.getAsJsonArray();
            for (JsonElement c : arr) {
                if (c != null && !c.isJsonNull()) {
                    aniadirColor(c.getAsString(), coloresEncontrados);
                }
            }
        } else {
            // Si devuelve un solo String: "Red/Green" o "Red Green"
            String colorStr = colElement.getAsString();
            aniadirColor(colorStr, coloresEncontrados);
        }
        
        if (coloresEncontrados.isEmpty()) return "MULTICOLOR";
        
        // Une los colores encontrados con comas. Ej: "ROJO, VERDE"
        return String.join(", ", coloresEncontrados);
    }

    // Función auxiliar que busca palabras clave en inglés y añade la española a la lista
    private static void aniadirColor(String texto, List<String> lista) {
        if (texto == null || texto.isEmpty()) return;
        String upper = texto.toUpperCase();
        
        if (upper.contains("RED") && !lista.contains("ROJO")) lista.add("ROJO");
        if (upper.contains("GREEN") && !lista.contains("VERDE")) lista.add("VERDE");
        if (upper.contains("BLUE") && !lista.contains("AZUL")) lista.add("AZUL");
        if (upper.contains("YELLOW") && !lista.contains("AMARILLO")) lista.add("AMARILLO");
        if (upper.contains("PURPLE") && !lista.contains("MORADO")) lista.add("MORADO");
        if (upper.contains("BLACK") && !lista.contains("NEGRO")) lista.add("NEGRO");
    }

    private static String mapearAtributo(String attrEn) {
        if (attrEn == null || attrEn.equals("NULL") || attrEn.isEmpty()) return null;
        
        String upper = attrEn.toUpperCase().trim();
        if (upper.equals("SLASH") || upper.equals("STRIKE") || upper.equals("RANGED") || 
            upper.equals("SPECIAL") || upper.equals("WISDOM")) {
            return upper;
        }
        
        return null; 
    }
}