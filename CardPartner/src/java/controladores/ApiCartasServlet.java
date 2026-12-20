package controladores;

import datos.CartaDAO;
import datos.UsuarioDAO;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.IOException;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import modelo.Carta;
import modelo.Usuario;

@WebServlet(name = "ApiCartasServlet", urlPatterns = {"/api/cartas", "/api/cartas/*"})
public class ApiCartasServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        String pathInfo = request.getPathInfo();
        String idParam = request.getParameter("id");

        if (pathInfo != null && pathInfo.length() > 1) {
            String pathId = pathInfo.substring(1).trim();
            if (!pathId.isEmpty()) {
                mostrarDetalle(request, response, pathId);
                return;
            }
        }
        if (idParam != null && !idParam.trim().isEmpty()) {
            mostrarDetalle(request, response, idParam.trim());
            return;
        }

        mostrarCatalogo(request, response);
    }

    private void mostrarCatalogo(HttpServletRequest request, HttpServletResponse response)
            throws IOException {
        String nombre = request.getParameter("nombre");
        String[] colores = request.getParameterValues("color");
        String[] tipos = request.getParameterValues("tipo");
        String[] atributos = request.getParameterValues("atributo");
        String[] expansiones = request.getParameterValues("expansion");
        String categoriaSet = request.getParameter("categoria");
        Boolean soloPromos = "true".equalsIgnoreCase(request.getParameter("soloPromos"));
        Boolean soloAltArt = "true".equalsIgnoreCase(request.getParameter("soloAltArt"));
        Double precioMin = parseDoubleOrNull(request.getParameter("precioMin"));
        Double precioMax = parseDoubleOrNull(request.getParameter("precioMax"));
        String orden = request.getParameter("orden");

        int limite = parseIntOrDefault(request.getParameter("size"), 24, 1, 200);
        int pagina = parseIntOrDefault(request.getParameter("pagina"), 1, 1, 10000);
        int offset = (pagina - 1) * limite;

        try {
            CartaDAO cartaDAO = new CartaDAO();
            List<Carta> listaCartas = cartaDAO.filtrarCartasAvanzado(
                    nombre, colores, tipos, atributos, expansiones, categoriaSet,
                    soloPromos, soloAltArt, precioMin, precioMax, orden, limite, offset);
            int totalCartas = cartaDAO.contarCartasAvanzado(
                    nombre, colores, tipos, atributos, expansiones, categoriaSet,
                    soloPromos, soloAltArt, precioMin, precioMax);
            int totalPaginas = (int) Math.ceil((double) totalCartas / limite);
            List<Map<String, Object>> expansionesDisponibles = cartaDAO.obtenerExpansionesDisponibles();

            List<Map<String, Object>> items = new ArrayList<>();
            for (Carta c : listaCartas) {
                items.add(ApiJsonUtil.toCartaDto(c));
            }

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("items", items);
            payload.put("paginaActual", pagina);
            payload.put("totalPaginas", Math.max(totalPaginas, 1));
            payload.put("totalRegistros", totalCartas);
            payload.put("registrosPorPagina", limite);
            payload.put("expansionesDisponibles", expansionesDisponibles);

            ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
        } catch (SQLException e) {
            System.err.println("Error en ApiCartasServlet (catalogo): " + e.getMessage());
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Error al cargar el catálogo de cartas.");
        }
    }

    private Double parseDoubleOrNull(String raw) {
        if (raw == null || raw.trim().isEmpty()) {
            return null;
        }
        try {
            double val = Double.parseDouble(raw.trim());
            return val >= 0 ? val : null;
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private void mostrarDetalle(HttpServletRequest request, HttpServletResponse response, String idCarta)
            throws IOException {
        try {
            CartaDAO cartaDAO = new CartaDAO();
            Carta carta = cartaDAO.obtenerCartaPorId(idCarta);
            if (carta == null) {
                ApiJsonUtil.sendError(response, HttpServletResponse.SC_NOT_FOUND, "Carta no encontrada.");
                return;
            }

            boolean enWishlist = false;
            HttpSession session = request.getSession(false);
            if (session != null && session.getAttribute("usuarioActivo") != null) {
                Usuario usuario = (Usuario) session.getAttribute("usuarioActivo");
                UsuarioDAO uDao = new UsuarioDAO();
                enWishlist = uDao.estaEnWishlist(usuario.getIdUsuario(), carta.getIdCarta());
            }

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("carta", ApiJsonUtil.toCartaDto(carta));
            payload.put("enWishlist", enWishlist);

            ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
        } catch (SQLException e) {
            System.err.println("Error en ApiCartasServlet (detalle): " + e.getMessage());
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Error al cargar el detalle de la carta.");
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
