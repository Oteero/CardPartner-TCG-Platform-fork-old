package controladores;

import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import datos.ComentarioDAO;
import datos.ConnectionPool;
import datos.ValoracionDAO;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.BufferedReader;
import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import modelo.Comentario;
import modelo.Usuario;
import modelo.Valoracion;

@WebServlet(name = "ApiSocialServlet", urlPatterns = {"/api/social/*"})
public class ApiSocialServlet extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        HttpSession session = request.getSession(false);
        Usuario usuario = (session != null) ? (Usuario) session.getAttribute("usuarioActivo") : null;
        if (usuario == null) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_UNAUTHORIZED,
                    "Debes iniciar sesión para realizar esta acción.");
            return;
        }

        String pathInfo = request.getPathInfo();
        if (pathInfo == null) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Acción no especificada.");
            return;
        }

        JsonObject body = readJsonBody(request);
        try {
            switch (pathInfo) {
                case "/valorar":
                    handleValorar(response, usuario, body);
                    break;
                case "/comentar":
                    handleComentar(response, usuario, body);
                    break;
                case "/comentario/borrar":
                    handleBorrarComentario(response, usuario, body);
                    break;
                case "/wishlist":
                    handleToggleWishlist(response, usuario, body);
                    break;
                case "/favorito":
                    handleToggleFavorito(response, usuario, body);
                    break;
                default:
                    ApiJsonUtil.sendError(response, HttpServletResponse.SC_NOT_FOUND, "Ruta social desconocida.");
            }
        } catch (SQLException e) {
            System.err.println("Error en ApiSocialServlet (" + pathInfo + "): " + e.getMessage());
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Error interno al procesar la operación.");
        }
    }

    private void handleValorar(HttpServletResponse response, Usuario usuario, JsonObject body)
            throws IOException, SQLException {
        if (!body.has("idMazo") || !body.has("puntuacion")) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Faltan parámetros.");
            return;
        }
        int idMazo = body.get("idMazo").getAsInt();
        float puntuacion = body.get("puntuacion").getAsFloat();
        if (puntuacion < 1f || puntuacion > 5f) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST,
                    "La puntuación debe estar entre 1 y 5.");
            return;
        }

        ValoracionDAO dao = new ValoracionDAO();
        Valoracion v = new Valoracion();
        v.setIdUsuario(usuario.getIdUsuario());
        v.setIdMazo(idMazo);
        v.setPuntuacion(puntuacion);
        dao.guardarValoracion(v);

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("notaMedia", dao.obtenerMediaPorMazo(idMazo));
        payload.put("totalVotos", dao.contarVotosPorMazo(idMazo));
        payload.put("miVoto", (double) puntuacion);
        ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
    }

    private void handleComentar(HttpServletResponse response, Usuario usuario, JsonObject body)
            throws IOException, SQLException {
        if (!body.has("idMazo") || !body.has("contenido")) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Faltan parámetros.");
            return;
        }
        int idMazo = body.get("idMazo").getAsInt();
        String contenido = body.get("contenido").getAsString().trim();
        if (contenido.isEmpty()) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST,
                    "El comentario no puede estar vacío.");
            return;
        }
        if (contenido.length() > 1200) {
            contenido = contenido.substring(0, 1200);
        }

        ComentarioDAO dao = new ComentarioDAO();
        Comentario c = new Comentario();
        c.setIdMazoDestino(idMazo);
        c.setContenido(contenido);
        c.setUsuarioAutor(usuario);
        dao.crearComentario(c);

        sendFreshComments(response, dao, idMazo);
    }

    private void handleBorrarComentario(HttpServletResponse response, Usuario usuario, JsonObject body)
            throws IOException, SQLException {
        if (!body.has("idComentario") || !body.has("idMazo")) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Faltan parámetros.");
            return;
        }
        int idComentario = body.get("idComentario").getAsInt();
        int idMazo = body.get("idMazo").getAsInt();
        String rol = usuario.getRol() != null ? usuario.getRol().toUpperCase() : "";
        boolean esStaff = "SUPERADMIN".equals(rol) || "MODERADOR".equals(rol);

        ComentarioDAO dao = new ComentarioDAO();
        boolean borrado = esStaff
                ? dao.borrarComentarioPorModerador(idComentario)
                : dao.borrarComentario(idComentario, usuario.getIdUsuario());

        if (!borrado) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_FORBIDDEN,
                    "No tienes permisos para eliminar este comentario.");
            return;
        }
        sendFreshComments(response, dao, idMazo);
    }

    private void sendFreshComments(HttpServletResponse response, ComentarioDAO dao, int idMazo)
            throws IOException, SQLException {
        List<Comentario> lista = dao.obtenerComentariosPorMazo(idMazo);
        List<Map<String, Object>> dto = new ArrayList<>();
        for (Comentario c : lista) {
            dto.add(ApiJsonUtil.toComentarioDto(c));
        }
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("comentarios", dto);
        ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
    }

    private void handleToggleWishlist(HttpServletResponse response, Usuario usuario, JsonObject body)
            throws IOException, SQLException {
        if (!body.has("idCarta")) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Falta idCarta.");
            return;
        }
        String idCarta = body.get("idCarta").getAsString().trim();
        boolean enWishlist;

        ConnectionPool pool = ConnectionPool.getInstance();
        Connection con = pool.getConnection();
        try {
            boolean existe = false;
            try (PreparedStatement ps = con.prepareStatement(
                    "SELECT 1 FROM WISHLIST WHERE id_usuario = ? AND id_carta = ?")) {
                ps.setInt(1, usuario.getIdUsuario());
                ps.setString(2, idCarta);
                try (ResultSet rs = ps.executeQuery()) {
                    existe = rs.next();
                }
            }
            if (existe) {
                try (PreparedStatement ps = con.prepareStatement(
                        "DELETE FROM WISHLIST WHERE id_usuario = ? AND id_carta = ?")) {
                    ps.setInt(1, usuario.getIdUsuario());
                    ps.setString(2, idCarta);
                    ps.executeUpdate();
                }
                enWishlist = false;
            } else {
                try (PreparedStatement ps = con.prepareStatement(
                        "INSERT INTO WISHLIST (id_usuario, id_carta) VALUES (?, ?)")) {
                    ps.setInt(1, usuario.getIdUsuario());
                    ps.setString(2, idCarta);
                    ps.executeUpdate();
                }
                enWishlist = true;
            }
        } finally {
            pool.freeConnection(con);
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("enWishlist", enWishlist);
        ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
    }

    private void handleToggleFavorito(HttpServletResponse response, Usuario usuario, JsonObject body)
            throws IOException, SQLException {
        if (!body.has("idMazo")) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Falta idMazo.");
            return;
        }
        int idMazo = body.get("idMazo").getAsInt();
        boolean enFavoritos;

        ConnectionPool pool = ConnectionPool.getInstance();
        Connection con = pool.getConnection();
        try {
            boolean existe = false;
            try (PreparedStatement ps = con.prepareStatement(
                    "SELECT 1 FROM GUARDA_MAZO WHERE id_usuario = ? AND id_mazo = ?")) {
                ps.setInt(1, usuario.getIdUsuario());
                ps.setInt(2, idMazo);
                try (ResultSet rs = ps.executeQuery()) {
                    existe = rs.next();
                }
            }
            if (existe) {
                try (PreparedStatement ps = con.prepareStatement(
                        "DELETE FROM GUARDA_MAZO WHERE id_usuario = ? AND id_mazo = ?")) {
                    ps.setInt(1, usuario.getIdUsuario());
                    ps.setInt(2, idMazo);
                    ps.executeUpdate();
                }
                enFavoritos = false;
            } else {
                try (PreparedStatement ps = con.prepareStatement(
                        "INSERT INTO GUARDA_MAZO (id_usuario, id_mazo) VALUES (?, ?)")) {
                    ps.setInt(1, usuario.getIdUsuario());
                    ps.setInt(2, idMazo);
                    ps.executeUpdate();
                }
                enFavoritos = true;
            }
        } finally {
            pool.freeConnection(con);
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("enFavoritos", enFavoritos);
        ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
    }

    private JsonObject readJsonBody(HttpServletRequest request) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader reader = request.getReader()) {
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
        }
        if (sb.isEmpty()) {
            return new JsonObject();
        }
        return JsonParser.parseString(sb.toString()).getAsJsonObject();
    }
}
