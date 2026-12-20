package controladores;

import datos.ArticuloDAO;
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
import modelo.Articulo;

@WebServlet(name = "ApiArticulosServlet", urlPatterns = {"/api/articulos"})
public class ApiArticulosServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        String tipo = request.getParameter("tipo");
        if (tipo == null || (!tipo.equals("NOTICIA") && !tipo.equals("GUIA") && !tipo.equals("TORNEO"))) {
            tipo = "NOTICIA";
        }

        int pagina = parseIntOrDefault(request.getParameter("pagina"), 1, 1, 1000);
        int limite = parseIntOrDefault(request.getParameter("size"), 10, 1, 50);
        int offset = (pagina - 1) * limite;

        try {
            ArticuloDAO dao = new ArticuloDAO();
            List<Articulo> lista = dao.obtenerPorCategoria(tipo, limite, offset);
            int total = dao.contarPorCategoria(tipo);
            int totalPaginas = (int) Math.ceil((double) total / limite);

            Integer idArticuloTraducido = null;
            String traduccionArticulo = null;
            String traducirId = request.getParameter("traducir");
            if (traducirId != null && !traducirId.trim().isEmpty()) {
                for (Articulo a : lista) {
                    if (String.valueOf(a.getIdArticulo()).equals(traducirId.trim())) {
                        idArticuloTraducido = a.getIdArticulo();
                        traduccionArticulo = GeminiAPI.traducir(a.getDescripcion(), "ARTICULO");
                        break;
                    }
                }
            }

            List<Map<String, Object>> items = new ArrayList<>();
            for (Articulo a : lista) {
                items.add(ApiJsonUtil.toArticuloDto(a));
            }

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("tipo", tipo);
            payload.put("items", items);
            payload.put("paginaActual", pagina);
            payload.put("totalPaginas", Math.max(totalPaginas, 1));
            payload.put("totalRegistros", total);
            payload.put("idArticuloTraducido", idArticuloTraducido);
            payload.put("traduccionArticulo", traduccionArticulo);

            ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
        } catch (SQLException e) {
            System.err.println("Error en ApiArticulosServlet: " + e.getMessage());
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Error al cargar los artículos.");
        }
    }

    private int parseIntOrDefault(String raw, int fallback, int min, int max) {
        if (raw == null || raw.trim().isEmpty()) {
            return fallback;
        }
        try {
            int val = Integer.parseInt(raw.trim());
            if (val < min) return min;
            if (val > max) return max;
            return val;
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}
