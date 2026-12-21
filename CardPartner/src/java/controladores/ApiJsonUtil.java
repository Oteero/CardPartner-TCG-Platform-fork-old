package controladores;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.LinkedHashMap;
import java.util.Map;
import modelo.Articulo;
import modelo.Carta;
import modelo.Comentario;
import modelo.Mazo;
import modelo.Usuario;

/**
 * Utilidad centralizada para serializar respuestas JSON seguras en los endpoints /api/*.
 * Utiliza Gson (ya incluido en lib/gson-2.10.1.jar) y evita exponer campos sensibles.
 */
public final class ApiJsonUtil {

    private static final Gson GSON = new GsonBuilder().serializeNulls().create();

    private ApiJsonUtil() {
    }

    public static void sendJson(HttpServletResponse response, int status, Object payload) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        response.setCharacterEncoding("UTF-8");
        response.setHeader("Cache-Control", "no-store");
        try (PrintWriter out = response.getWriter()) {
            out.print(GSON.toJson(payload));
            out.flush();
        }
    }

    public static void sendError(HttpServletResponse response, int status, String message) throws IOException {
        Map<String, Object> err = new LinkedHashMap<>();
        err.put("error", message);
        err.put("status", status);
        sendJson(response, status, err);
    }

    /**
     * Normaliza rutas de imagen evitando el proxy externo images.weserv.nl (ERR_BLOCKED_BY_ORB).
     * Devuelve URLs absolutas https/http tal cual y prefija rutas locales con /CardPartner.
     */
    public static String normalizeImageUrl(String raw, String fallbackLocalPath) {
        if (raw == null || raw.trim().isEmpty()) {
            return (fallbackLocalPath != null && !fallbackLocalPath.isEmpty())
                    ? fallbackLocalPath
                    : null;
        }
        String trimmed = raw.trim();
        String lower = trimmed.toLowerCase();
        if (lower.startsWith("http://") || lower.startsWith("https://")) {
            return trimmed;
        }
        if (trimmed.startsWith("/CardPartner/")) {
            return trimmed;
        }
        if (trimmed.startsWith("/")) {
            return "/CardPartner" + trimmed;
        }
        if (trimmed.startsWith("img/")) {
            return "/CardPartner/" + trimmed;
        }
        return "/CardPartner/img/" + trimmed;
    }

    public static Map<String, Object> toCartaDto(Carta c) {
        if (c == null) {
            return null;
        }
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("idCarta", c.getIdCarta());
        map.put("nombreCarta", c.getNombreCarta());
        map.put("imagen", normalizeImageUrl(c.getImagen(), null));
        map.put("tipo", c.getTipo());
        map.put("arquetipo", c.getArquetipo());
        map.put("color", c.getColor());
        map.put("coste", c.getCoste());
        map.put("poder", c.getPoder());
        map.put("atributoCarta", c.getAtributoCarta());
        map.put("precio", c.getPrecio());
        return map;
    }

    public static Map<String, Object> toUsuarioResumenDto(Usuario u) {
        if (u == null) {
            return null;
        }
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("idUsuario", u.getIdUsuario());
        map.put("apodoUsuario", u.getApodoUsuario());
        map.put("email", u.getEmail());
        map.put("rol", u.getRol());
        map.put("fechaRegistro", u.getFechaRegistro() != null ? u.getFechaRegistro().toInstant().toString() : null);
        map.put("avatarUrl", "/CardPartner/AvatarServlet?id=" + u.getIdUsuario());
        return map;
    }

    public static Map<String, Object> toMazoDto(Mazo m) {
        if (m == null) {
            return null;
        }
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("idMazo", m.getIdMazo());
        map.put("nombreMazo", m.getNombreMazo());
        map.put("descripcion", m.getDescripcion());
        map.put("fechaCreacion", m.getFechaCreacion() != null ? m.getFechaCreacion().toInstant().toString() : null);
        map.put("esPublico", m.isEsPublico());
        map.put("esOficial", m.isEsOficial());
        map.put("winrate", m.getWinrate());
        map.put("idUsuarioCreador", m.getIdUsuarioCreador());
        map.put("idCartaLider", m.getIdCartaLider());
        map.put("cartaLider", toCartaDto(m.getCartaLider()));
        map.put("usuarioCreador", toUsuarioResumenDto(m.getUsuarioCreador()));
        return map;
    }

    public static Map<String, Object> toArticuloDto(Articulo a) {
        if (a == null) {
            return null;
        }
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("idArticulo", a.getIdArticulo());
        map.put("titulo", a.getTitulo());
        map.put("descripcion", a.getDescripcion());
        map.put("categoria", a.getCategoria());
        map.put("fechaCreacion", a.getFechaCreacion() != null ? a.getFechaCreacion().toInstant().toString() : null);
        map.put("fechaEdicion", a.getFechaEdicion() != null ? a.getFechaEdicion().toInstant().toString() : null);
        map.put("enlaceExterno", a.getEnlaceExterno());
        String catFallback = "/CardPartner/img/editorial/banner-noticia.jpg";
        if ("TORNEO".equalsIgnoreCase(a.getCategoria())) {
            catFallback = "/CardPartner/img/editorial/banner-torneo.jpg";
        } else if ("GUIA".equalsIgnoreCase(a.getCategoria())) {
            catFallback = "/CardPartner/img/editorial/banner-guia.jpg";
        }
        map.put("portada", normalizeImageUrl(a.getPortada(), catFallback));
        map.put("idAdminAutor", a.getIdAdminAutor());
        return map;
    }

    public static Map<String, Object> toComentarioDto(Comentario c) {
        if (c == null) {
            return null;
        }
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("idComentario", c.getIdComentario());
        map.put("contenido", c.getContenido());
        map.put("fechaCreacion", c.getFechaCreacion() != null ? c.getFechaCreacion().toInstant().toString() : null);
        map.put("usuarioAutor", toUsuarioResumenDto(c.getUsuarioAutor()));
        return map;
    }
}
