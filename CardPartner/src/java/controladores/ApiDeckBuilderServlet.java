package controladores;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.google.gson.JsonSyntaxException;
import datos.CartaDAO;
import datos.MazoDAO;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.BufferedReader;
import java.io.IOException;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import modelo.Carta;
import modelo.ContieneCarta;
import modelo.Mazo;
import modelo.Usuario;

@WebServlet(name = "ApiDeckBuilderServlet", urlPatterns = {"/api/deck-builder", "/api/deck-builder/*"})
public class ApiDeckBuilderServlet extends HttpServlet {

    private static final Gson GSON = new Gson();
    private static final int PAGE_SIZE = 30;

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        HttpSession sesion = request.getSession(false);
        if (sesion == null || sesion.getAttribute("usuarioActivo") == null) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_UNAUTHORIZED,
                    "Debes iniciar sesión para usar el Constructor de Mazos.");
            return;
        }

        String colorFiltro = request.getParameter("color");
        String tipoFiltro = request.getParameter("tipo");
        int pagina = parseIntOrDefault(request.getParameter("page"), 1, 1, 1000);
        int offset = (pagina - 1) * PAGE_SIZE;

        try {
            CartaDAO dao = new CartaDAO();
            Carta lider = (Carta) sesion.getAttribute("liderSeleccionado");

            ArrayList<Carta> catalogo = dao.obtenerCatalogoFiltrado(colorFiltro, tipoFiltro, PAGE_SIZE, offset, lider);
            int totalCatalogo = dao.contarCartasFiltradas(colorFiltro, tipoFiltro, lider);
            int totalPaginas = (int) Math.ceil((double) totalCatalogo / PAGE_SIZE);

            List<Map<String, Object>> catalogoDto = new ArrayList<>();
            for (Carta c : catalogo) {
                catalogoDto.add(ApiJsonUtil.toCartaDto(c));
            }

            Map<String, Object> payload = buildDeckStatePayload(sesion);
            payload.put("catalogo", catalogoDto);
            payload.put("paginaActual", pagina);
            payload.put("totalPaginas", Math.max(totalPaginas, 1));
            payload.put("totalCatalogo", totalCatalogo);
            payload.put("colorFiltro", colorFiltro != null ? colorFiltro : "");
            payload.put("tipoFiltro", tipoFiltro != null ? tipoFiltro : "");

            ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
        } catch (SQLException e) {
            System.err.println("Error en ApiDeckBuilderServlet (GET): " + e.getMessage());
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Error al cargar el catálogo del constructor.");
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        HttpSession sesion = request.getSession(false);
        if (sesion == null || sesion.getAttribute("usuarioActivo") == null) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_UNAUTHORIZED,
                    "Debes iniciar sesión para usar el Constructor de Mazos.");
            return;
        }
        Usuario usuario = (Usuario) sesion.getAttribute("usuarioActivo");

        String path = normalizePath(request.getPathInfo());
        try {
            switch (path) {
                case "/agregar":
                    handleAgregar(request, response, sesion);
                    break;
                case "/quitar":
                    handleQuitar(request, response, sesion);
                    break;
                case "/limpiar":
                    handleLimpiar(response, sesion);
                    break;
                case "/guardar":
                    handleGuardar(request, response, sesion, usuario);
                    break;
                default:
                    ApiJsonUtil.sendError(response, HttpServletResponse.SC_NOT_FOUND, "Acción no encontrada.");
                    break;
            }
        } catch (SQLException e) {
            System.err.println("Error en ApiDeckBuilderServlet (POST " + path + "): " + e.getMessage());
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Error de base de datos en el constructor.");
        }
    }

    @SuppressWarnings("unchecked")
    private void handleAgregar(HttpServletRequest request, HttpServletResponse response, HttpSession sesion)
            throws IOException, SQLException {
        JsonObject body = readJsonBody(request);
        String idCarta = getString(body, "idCarta");
        if (idCarta == null || idCarta.trim().isEmpty()) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Falta el ID de la carta.");
            return;
        }

        CartaDAO dao = new CartaDAO();
        Carta nuevaCarta = dao.obtenerCartaPorId(idCarta.trim());
        if (nuevaCarta == null) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_NOT_FOUND, "La carta seleccionada no existe.");
            return;
        }

        Carta lider = (Carta) sesion.getAttribute("liderSeleccionado");
        ArrayList<Carta> mazo = (ArrayList<Carta>) sesion.getAttribute("mazoTemporal");
        if (mazo == null) {
            mazo = new ArrayList<>();
        }

        if ("LIDER".equalsIgnoreCase(nuevaCarta.getTipo())) {
            sesion.setAttribute("liderSeleccionado", nuevaCarta);
            mazo.clear();
            sesion.setAttribute("mazoTemporal", mazo);
            Map<String, Object> payload = buildDeckStatePayload(sesion);
            payload.put("message", "Líder seleccionado: " + nuevaCarta.getNombreCarta());
            ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
            return;
        }

        if (lider == null) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST,
                    "Elige primero un Líder antes de añadir cartas.");
            return;
        }

        if (mazo.size() >= 50) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST,
                    "Tu mazo ya tiene el máximo de 50 cartas.");
            return;
        }

        String idBaseNueva = nuevaCarta.getIdCarta().split("_")[0];
        int copias = 0;
        for (Carta cMazo : mazo) {
            if (cMazo.getIdCarta().split("_")[0].equals(idBaseNueva)) {
                copias++;
            }
        }
        if (copias >= 4) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST,
                    "Límite alcanzado: máximo 4 copias de esta carta.");
            return;
        }

        mazo.add(nuevaCarta);
        sesion.setAttribute("mazoTemporal", mazo);
        Map<String, Object> payload = buildDeckStatePayload(sesion);
        payload.put("message", "Carta añadida: " + nuevaCarta.getNombreCarta());
        ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
    }

    @SuppressWarnings("unchecked")
    private void handleQuitar(HttpServletRequest request, HttpServletResponse response, HttpSession sesion)
            throws IOException {
        JsonObject body = readJsonBody(request);
        String idCarta = getString(body, "idCarta");
        ArrayList<Carta> mazo = (ArrayList<Carta>) sesion.getAttribute("mazoTemporal");

        if (mazo != null && idCarta != null) {
            for (int i = 0; i < mazo.size(); i++) {
                if (mazo.get(i).getIdCarta().equals(idCarta.trim())) {
                    mazo.remove(i);
                    break;
                }
            }
            sesion.setAttribute("mazoTemporal", mazo);
        }

        ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, buildDeckStatePayload(sesion));
    }

    private void handleLimpiar(HttpServletResponse response, HttpSession sesion) throws IOException {
        sesion.removeAttribute("mazoTemporal");
        sesion.removeAttribute("liderSeleccionado");
        sesion.removeAttribute("mazoEditandoId");
        Map<String, Object> payload = buildDeckStatePayload(sesion);
        payload.put("message", "Mazo temporal limpiado.");
        ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
    }

    @SuppressWarnings("unchecked")
    private void handleGuardar(HttpServletRequest request, HttpServletResponse response,
            HttpSession sesion, Usuario creador) throws IOException, SQLException {
        JsonObject body = readJsonBody(request);
        String nombre = getString(body, "nombre");
        String descripcion = getString(body, "descripcion");
        String visibilidad = getString(body, "visibilidad");
        float winrate = 0.0f;
        if (body != null && body.has("winrate") && !body.get("winrate").isJsonNull()) {
            try {
                winrate = body.get("winrate").getAsFloat();
            } catch (NumberFormatException | UnsupportedOperationException ignored) {
                winrate = 0.0f;
            }
        }

        Carta lider = (Carta) sesion.getAttribute("liderSeleccionado");
        ArrayList<Carta> mazoTemporal = (ArrayList<Carta>) sesion.getAttribute("mazoTemporal");

        if (lider == null) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Debes seleccionar un Líder.");
            return;
        }
        if (mazoTemporal == null || mazoTemporal.size() != 50) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST,
                    "Tu mazo debe tener exactamente 50 cartas.");
            return;
        }
        if (nombre == null || nombre.trim().isEmpty()) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST,
                    "Escribe un nombre para tu mazo.");
            return;
        }

        boolean esPublico = false;
        boolean esOficial = false;
        if ("Público".equalsIgnoreCase(visibilidad)) {
            esPublico = true;
        } else if ("Meta".equalsIgnoreCase(visibilidad)) {
            esPublico = true;
            if (creador.getRol() != null && creador.getRol().equalsIgnoreCase("SUPERADMIN")) {
                esOficial = true;
            }
        }

        Map<String, Integer> grouped = new LinkedHashMap<>();
        for (Carta c : mazoTemporal) {
            grouped.put(c.getIdCarta(), grouped.getOrDefault(c.getIdCarta(), 0) + 1);
        }
        ArrayList<ContieneCarta> listaParaGuardar = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : grouped.entrySet()) {
            ContieneCarta cc = new ContieneCarta();
            cc.setIdCarta(entry.getKey());
            cc.setCantidad(entry.getValue());
            listaParaGuardar.add(cc);
        }

        Mazo nuevoMazo = new Mazo();
        nuevoMazo.setNombreMazo(nombre.trim());
        nuevoMazo.setDescripcion(descripcion != null ? descripcion.trim() : "");
        nuevoMazo.setEsPublico(esPublico);
        nuevoMazo.setEsOficial(esOficial);
        nuevoMazo.setIdUsuarioCreador(creador.getIdUsuario());
        nuevoMazo.setIdCartaLider(lider.getIdCarta());
        nuevoMazo.setWinrate(esOficial ? winrate : 0.0f);

        MazoDAO dao = new MazoDAO();
        Integer editId = (Integer) sesion.getAttribute("mazoEditandoId");
        int savedId;

        if (editId != null && editId > 0) {
            Mazo existente = dao.obtenerMazoPorId(editId);
            if (existente == null || existente.getIdUsuarioCreador() != creador.getIdUsuario()) {
                ApiJsonUtil.sendError(response, HttpServletResponse.SC_FORBIDDEN,
                        "No tienes permiso para editar este mazo.");
                return;
            }
            nuevoMazo.setIdMazo(editId);
            if (!dao.actualizarMazo(nuevoMazo)) {
                ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                        "No se pudo actualizar el mazo.");
                return;
            }
            dao.borrarCartasDeMazo(editId);
            dao.añadirCartasAMazo(editId, listaParaGuardar);
            savedId = editId;
        } else {
            savedId = dao.crearMazo(nuevoMazo);
            if (savedId <= 0) {
                ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                        "No se pudo crear el mazo.");
                return;
            }
            dao.añadirCartasAMazo(savedId, listaParaGuardar);
        }

        sesion.removeAttribute("mazoTemporal");
        sesion.removeAttribute("liderSeleccionado");
        sesion.removeAttribute("mazoEditandoId");

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("idMazo", savedId);
        payload.put("message", "Mazo guardado correctamente.");
        ApiJsonUtil.sendJson(response, HttpServletResponse.SC_CREATED, payload);
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> buildDeckStatePayload(HttpSession sesion) {
        Carta lider = (Carta) sesion.getAttribute("liderSeleccionado");
        ArrayList<Carta> mazoTemporal = (ArrayList<Carta>) sesion.getAttribute("mazoTemporal");
        if (mazoTemporal == null) {
            mazoTemporal = new ArrayList<>();
        }

        Map<String, Integer> conteo = new LinkedHashMap<>();
        Map<String, Carta> cartasPorId = new LinkedHashMap<>();
        for (Carta c : mazoTemporal) {
            conteo.put(c.getIdCarta(), conteo.getOrDefault(c.getIdCarta(), 0) + 1);
            cartasPorId.put(c.getIdCarta(), c);
        }

        List<Map<String, Object>> items = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : conteo.entrySet()) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("cantidad", entry.getValue());
            row.put("carta", ApiJsonUtil.toCartaDto(cartasPorId.get(entry.getKey())));
            items.add(row);
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("lider", ApiJsonUtil.toCartaDto(lider));
        payload.put("items", items);
        payload.put("totalCartas", mazoTemporal.size());
        payload.put("mazoEditandoId", sesion.getAttribute("mazoEditandoId"));
        return payload;
    }

    private String normalizePath(String pathInfo) {
        if (pathInfo == null || pathInfo.isEmpty()) {
            return "/";
        }
        return pathInfo.endsWith("/") && pathInfo.length() > 1
                ? pathInfo.substring(0, pathInfo.length() - 1)
                : pathInfo;
    }

    private JsonObject readJsonBody(HttpServletRequest request) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader reader = request.getReader()) {
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
        }
        if (sb.length() == 0) {
            return null;
        }
        try {
            return GSON.fromJson(sb.toString(), JsonObject.class);
        } catch (JsonSyntaxException e) {
            return null;
        }
    }

    private String getString(JsonObject obj, String key) {
        if (obj == null || !obj.has(key) || obj.get(key).isJsonNull()) {
            return null;
        }
        return obj.get(key).getAsString();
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
