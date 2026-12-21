package controladores;

import datos.CartaDAO;
import datos.ComentarioDAO;
import datos.ConnectionPool;
import datos.MazoDAO;
import datos.ValoracionDAO;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import modelo.Carta;
import modelo.Comentario;
import modelo.ContieneCarta;
import modelo.Mazo;
import modelo.Usuario;
import modelo.Valoracion;

@WebServlet(name = "ApiMazosServlet", urlPatterns = {"/api/mazos", "/api/mazos/*"})
public class ApiMazosServlet extends HttpServlet {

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
        String nombreBuscado = request.getParameter("nombre");
        String idLider = request.getParameter("lider");
        String colorLider = request.getParameter("color");
        String tipoMazoStr = request.getParameter("tipo_mazo");

        Boolean esOficial = null;
        if ("oficial".equalsIgnoreCase(tipoMazoStr)) {
            esOficial = true;
        } else if ("comunidad".equalsIgnoreCase(tipoMazoStr)) {
            esOficial = false;
        }

        int limite = parseIntOrDefault(request.getParameter("size"), 15, 1, 100);
        int pagina = parseIntOrDefault(request.getParameter("pagina"), 1, 1, 10000);
        int offset = (pagina - 1) * limite;

        try {
            MazoDAO mazoDAO = new MazoDAO();
            List<Mazo> listaMazos = mazoDAO.filtrarMazosPublicos(esOficial, null, nombreBuscado, idLider, colorLider, limite, offset);
            int totalMazos = mazoDAO.contarTotalMazosFiltrados(esOficial, null, nombreBuscado, idLider, colorLider);
            int totalPaginas = (int) Math.ceil((double) totalMazos / limite);

            List<Map<String, Object>> items = new ArrayList<>();
            for (Mazo m : listaMazos) {
                items.add(ApiJsonUtil.toMazoDto(m));
            }

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("items", items);
            payload.put("paginaActual", pagina);
            payload.put("totalPaginas", Math.max(totalPaginas, 1));
            payload.put("totalRegistros", totalMazos);
            payload.put("tipoMazoActivo", tipoMazoStr != null ? tipoMazoStr : "todos");

            ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
        } catch (SQLException e) {
            System.err.println("Error en ApiMazosServlet (catalogo): " + e.getMessage());
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Error al cargar el catálogo de mazos.");
        }
    }

    private void mostrarDetalle(HttpServletRequest request, HttpServletResponse response, String idStr)
            throws IOException {
        int idMazo;
        try {
            idMazo = Integer.parseInt(idStr);
        } catch (NumberFormatException e) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST, "ID de mazo inválido.");
            return;
        }

        try {
            MazoDAO mazoDAO = new MazoDAO();
            CartaDAO cartaDAO = new CartaDAO();
            Mazo mazo = mazoDAO.obtenerMazoPorId(idMazo);
            if (mazo == null) {
                ApiJsonUtil.sendError(response, HttpServletResponse.SC_NOT_FOUND, "Mazo no encontrado.");
                return;
            }

            Carta lider = cartaDAO.obtenerCartaPorId(mazo.getIdCartaLider());
            mazo.setCartaLider(lider);

            List<ContieneCarta> listaCartas = mazoDAO.obtenerCartasDeUnMazo(idMazo);
            List<Map<String, Object>> cartasDto = new ArrayList<>();
            double precioEstimado = 0.0;
            for (ContieneCarta cc : listaCartas) {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("idCarta", cc.getIdCarta());
                item.put("cantidad", cc.getCantidad());
                item.put("carta", ApiJsonUtil.toCartaDto(cc.getCarta()));
                cartasDto.add(item);
                if (cc.getCarta() != null && cc.getCarta().getPrecio() > 0 && !cc.getIdCarta().equals(mazo.getIdCartaLider())) {
                    precioEstimado += cc.getCantidad() * cc.getCarta().getPrecio();
                }
            }

            ComentarioDAO comentarioDAO = new ComentarioDAO();
            ValoracionDAO valoracionDAO = new ValoracionDAO();
            List<Comentario> listaComentarios = comentarioDAO.obtenerComentariosPorMazo(idMazo);
            List<Map<String, Object>> comentariosDto = new ArrayList<>();
            for (Comentario c : listaComentarios) {
                comentariosDto.add(ApiJsonUtil.toComentarioDto(c));
            }

            double notaMedia = valoracionDAO.obtenerMediaPorMazo(idMazo);
            int totalVotos = valoracionDAO.contarVotosPorMazo(idMazo);

            Double miVoto = null;
            boolean esMiMazo = false;
            boolean enFavoritos = false;
            HttpSession session = request.getSession(false);
            if (session != null && session.getAttribute("usuarioActivo") != null) {
                Usuario usuarioActivo = (Usuario) session.getAttribute("usuarioActivo");
                esMiMazo = (mazo.getIdUsuarioCreador() == usuarioActivo.getIdUsuario());
                Valoracion v = valoracionDAO.obtenerValoracionUsuario(idMazo, usuarioActivo.getIdUsuario());
                if (v != null) {
                    miVoto = (double) v.getPuntuacion();
                }
                enFavoritos = estaEnFavoritos(usuarioActivo.getIdUsuario(), idMazo);
            }

            String traduccionMazo = null;
            if ("true".equalsIgnoreCase(request.getParameter("traducirMazo"))) {
                traduccionMazo = GeminiAPI.traducir(mazo.getDescripcion(), "MAZO");
            }

            Integer idComentarioTraducido = null;
            String traduccionComentario = null;
            String traducirComId = request.getParameter("traducirCom");
            if (traducirComId != null && !traducirComId.trim().isEmpty()) {
                for (Comentario c : listaComentarios) {
                    if (String.valueOf(c.getIdComentario()).equals(traducirComId.trim())) {
                        idComentarioTraducido = c.getIdComentario();
                        traduccionComentario = GeminiAPI.traducir(c.getContenido(), "COMENTARIO");
                        break;
                    }
                }
            }

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("mazo", ApiJsonUtil.toMazoDto(mazo));
            payload.put("cartas", cartasDto);
            payload.put("comentarios", comentariosDto);
            payload.put("notaMedia", notaMedia);
            payload.put("totalVotos", totalVotos);
            payload.put("miVoto", miVoto);
            payload.put("esMiMazo", esMiMazo);
            payload.put("enFavoritos", enFavoritos);
            payload.put("precioEstimado", Math.round(precioEstimado * 100.0) / 100.0);
            payload.put("traduccionMazo", traduccionMazo);
            payload.put("idComentarioTraducido", idComentarioTraducido);
            payload.put("traduccionComentario", traduccionComentario);

            ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
        } catch (SQLException e) {
            System.err.println("Error en ApiMazosServlet (detalle): " + e.getMessage());
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Error al cargar el detalle del mazo.");
        }
    }

    private boolean estaEnFavoritos(int idUsuario, int idMazo) throws SQLException {
        ConnectionPool pool = ConnectionPool.getInstance();
        Connection con = pool.getConnection();
        try (PreparedStatement ps = con.prepareStatement(
                "SELECT 1 FROM GUARDA_MAZO WHERE id_usuario = ? AND id_mazo = ?")) {
            ps.setInt(1, idUsuario);
            ps.setInt(2, idMazo);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        } finally {
            pool.freeConnection(con);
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
