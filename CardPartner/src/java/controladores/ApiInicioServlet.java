package controladores;

import datos.ArticuloDAO;
import datos.CartaDAO;
import datos.ConnectionPool;
import datos.MazoDAO;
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
import modelo.Articulo;
import modelo.Carta;
import modelo.Mazo;
import modelo.Usuario;

@WebServlet(name = "ApiInicioServlet", urlPatterns = {"/api/inicio"})
public class ApiInicioServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        MazoDAO mazoDao = new MazoDAO();
        ArticuloDAO articuloDao = new ArticuloDAO();
        CartaDAO cartaDao = new CartaDAO();

        try {
            List<Mazo> mazos = mazoDao.filtrarMazosPublicos(null, null, null, null, null, 3, 0);
            List<Articulo> guias = articuloDao.obtenerPorCategoria("GUIA", 2, 0);
            List<Articulo> noticias = articuloDao.obtenerPorCategoria("NOTICIA", 3, 0);
            List<Articulo> torneos = articuloDao.obtenerPorCategoria("TORNEO", 2, 0);
            List<Carta> cartasDestacadas = new ArrayList<>();
            for (String lid : new String[]{"OP09-001", "OP05-060", "OP09-081"}) {
                Carta c = cartaDao.obtenerCartaPorId(lid);
                if (c != null) {
                    cartasDestacadas.add(c);
                }
            }
            if (cartasDestacadas.size() < 3) {
                cartasDestacadas = cartaDao.filtrarCartas(null, null, new String[]{"LIDER"}, null, 3, 0);
            }

            int totalCartas = cartaDao.contarTotalCartas(null, null, null, null);
            int totalMazos = mazoDao.contarTotalMazosFiltrados(null, null, null, null, null);
            int totalArticulos = articuloDao.contarPorCategoria("NOTICIA")
                    + articuloDao.contarPorCategoria("GUIA")
                    + articuloDao.contarPorCategoria("TORNEO");
            int totalUsuarios = contarUsuarios();

            List<Map<String, Object>> mazosDto = new ArrayList<>();
            for (Mazo m : mazos) {
                mazosDto.add(ApiJsonUtil.toMazoDto(m));
            }
            List<Map<String, Object>> guiasDto = new ArrayList<>();
            for (Articulo a : guias) {
                guiasDto.add(ApiJsonUtil.toArticuloDto(a));
            }
            List<Map<String, Object>> noticiasDto = new ArrayList<>();
            for (Articulo a : noticias) {
                noticiasDto.add(ApiJsonUtil.toArticuloDto(a));
            }
            List<Map<String, Object>> torneosDto = new ArrayList<>();
            for (Articulo a : torneos) {
                torneosDto.add(ApiJsonUtil.toArticuloDto(a));
            }
            List<Map<String, Object>> cartasDto = new ArrayList<>();
            for (Carta c : cartasDestacadas) {
                cartasDto.add(ApiJsonUtil.toCartaDto(c));
            }

            Map<String, Object> stats = new LinkedHashMap<>();
            stats.put("totalCartas", totalCartas);
            stats.put("totalMazos", totalMazos);
            stats.put("totalArticulos", totalArticulos);
            stats.put("totalUsuarios", totalUsuarios);

            HttpSession session = request.getSession(false);
            Usuario usuarioActivo = (session != null) ? (Usuario) session.getAttribute("usuarioActivo") : null;

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("mazosRecomendados", mazosDto);
            payload.put("guiasRecomendadas", guiasDto);
            payload.put("noticiasRecientes", noticiasDto);
            payload.put("torneosRecientes", torneosDto);
            payload.put("cartasDestacadas", cartasDto);
            payload.put("stats", stats);
            payload.put("usuario", ApiJsonUtil.toUsuarioResumenDto(usuarioActivo));

            ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
        } catch (SQLException e) {
            System.err.println("Error en ApiInicioServlet: " + e.getMessage());
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Error al cargar los datos de inicio.");
        }
    }

    private int contarUsuarios() throws SQLException {
        ConnectionPool pool = ConnectionPool.getInstance();
        Connection con = pool.getConnection();
        try (PreparedStatement ps = con.prepareStatement("SELECT COUNT(*) FROM USUARIO");
             ResultSet rs = ps.executeQuery()) {
            return rs.next() ? rs.getInt(1) : 0;
        } finally {
            pool.freeConnection(con);
        }
    }
}
