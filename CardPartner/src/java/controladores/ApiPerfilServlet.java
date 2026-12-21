package controladores;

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
import modelo.Carta;
import modelo.Mazo;
import modelo.Usuario;

@WebServlet(name = "ApiPerfilServlet", urlPatterns = {"/api/perfil"})
public class ApiPerfilServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        HttpSession session = request.getSession(false);
        Usuario usuario = (session != null) ? (Usuario) session.getAttribute("usuarioActivo") : null;
        if (usuario == null) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_UNAUTHORIZED,
                    "Debes iniciar sesión para ver tu perfil.");
            return;
        }

        int uid = usuario.getIdUsuario();
        try {
            MazoDAO mazoDAO = new MazoDAO();
            List<Mazo> misMazos = mazoDAO.obtenerMazosPorUsuario(uid);
            List<Mazo> favoritos = mazoDAO.obtenerMazosGuardados(uid);
            List<Carta> wishlist = obtenerWishlist(uid);

            List<Map<String, Object>> misMazosDto = new ArrayList<>();
            for (Mazo m : misMazos) {
                misMazosDto.add(ApiJsonUtil.toMazoDto(m));
            }
            List<Map<String, Object>> favoritosDto = new ArrayList<>();
            for (Mazo m : favoritos) {
                favoritosDto.add(ApiJsonUtil.toMazoDto(m));
            }
            List<Map<String, Object>> wishlistDto = new ArrayList<>();
            for (Carta c : wishlist) {
                wishlistDto.add(ApiJsonUtil.toCartaDto(c));
            }

            Map<String, Object> stats = new LinkedHashMap<>();
            stats.put("totalMazosCreados", misMazosDto.size());
            stats.put("totalFavoritos", favoritosDto.size());
            stats.put("totalWishlist", wishlistDto.size());

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("usuario", ApiJsonUtil.toUsuarioResumenDto(usuario));
            payload.put("misMazos", misMazosDto);
            payload.put("favoritos", favoritosDto);
            payload.put("wishlist", wishlistDto);
            payload.put("stats", stats);

            ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
        } catch (SQLException e) {
            System.err.println("Error en ApiPerfilServlet: " + e.getMessage());
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Error al cargar el perfil.");
        }
    }

    private List<Carta> obtenerWishlist(int idUsuario) throws SQLException {
        List<Carta> lista = new ArrayList<>();
        String sql = "SELECT c.* FROM WISHLIST w " +
                "INNER JOIN CARTA c ON w.id_carta = c.id_carta " +
                "WHERE w.id_usuario = ? ORDER BY w.fecha_añadido DESC";

        ConnectionPool pool = ConnectionPool.getInstance();
        Connection con = pool.getConnection();
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, idUsuario);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Carta c = new Carta();
                    c.setIdCarta(rs.getString("id_carta"));
                    c.setNombreCarta(rs.getString("nombre_carta"));
                    c.setImagen(rs.getString("imagen"));
                    c.setTipo(rs.getString("tipo"));
                    c.setArquetipo(rs.getString("arquetipo"));
                    c.setColor(rs.getString("color"));
                    c.setCoste(rs.getInt("coste"));
                    c.setPoder(rs.getInt("poder"));
                    c.setAtributoCarta(rs.getString("atributo_combate"));
                    c.setPrecio(rs.getDouble("precio_mercado"));
                    lista.add(c);
                }
            }
        } finally {
            pool.freeConnection(con);
        }
        return lista;
    }
}
