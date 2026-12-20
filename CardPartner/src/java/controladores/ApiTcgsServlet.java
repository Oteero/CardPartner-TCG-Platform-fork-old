package controladores;

import datos.CartaDAO;
import datos.MazoDAO;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@WebServlet(name = "ApiTcgsServlet", urlPatterns = {"/api/tcgs"})
public class ApiTcgsServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        int totalCartas = 0;
        int totalMazos = 0;
        try {
            CartaDAO cartaDAO = new CartaDAO();
            MazoDAO mazoDAO = new MazoDAO();
            totalCartas = cartaDAO.contarTotalCartas(null, null, null, null);
            totalMazos = mazoDAO.contarTotalMazosFiltrados(null, null, null, null, null);
        } catch (SQLException e) {
            System.err.println("Aviso en ApiTcgsServlet al leer contadores: " + e.getMessage());
        }

        List<Map<String, Object>> items = new ArrayList<>();

        Map<String, Object> optcg = new LinkedHashMap<>();
        optcg.put("id", "one-piece");
        optcg.put("nombre", "One Piece TCG");
        optcg.put("estado", "active");
        optcg.put("logo", "/CardPartner/img/one-Piece-Logo.jpg");
        optcg.put("descripcion", "Catálogo completo, constructor de mazos con reglas automáticas, noticias, torneos y guías.");
        optcg.put("totalCartas", totalCartas);
        optcg.put("totalMazos", totalMazos);
        optcg.put("ruta", "/");
        items.add(optcg);

        Map<String, Object> mtg = new LinkedHashMap<>();
        mtg.put("id", "magic");
        mtg.put("nombre", "Magic: The Gathering");
        mtg.put("estado", "coming_soon");
        mtg.put("logo", "/CardPartner/img/magic-The-Gathering-logo.jpg");
        mtg.put("descripcion", "Próxima integración con catálogo de cartas y formatos Commander y Standard.");
        mtg.put("totalCartas", 0);
        mtg.put("totalMazos", 0);
        mtg.put("ruta", null);
        items.add(mtg);

        Map<String, Object> ygo = new LinkedHashMap<>();
        ygo.put("id", "yugioh");
        ygo.put("nombre", "Yu-Gi-Oh!");
        ygo.put("estado", "coming_soon");
        ygo.put("logo", "/CardPartner/img/yu-Gi-Oh-logo.jpg");
        ygo.put("descripcion", "Próxima integración con arquetipos, banlist y constructor de mazos.");
        ygo.put("totalCartas", 0);
        ygo.put("totalMazos", 0);
        ygo.put("ruta", null);
        items.add(ygo);

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("items", items);
        ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
    }
}
