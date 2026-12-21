package controladores;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.google.gson.JsonSyntaxException;
import datos.UsuarioDAO;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.MultipartConfig;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.servlet.http.Part;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import modelo.Usuario;

@WebServlet(name = "ApiAuthServlet", urlPatterns = {"/api/auth/*"})
@MultipartConfig(maxFileSize = 1024 * 1024 * 5)
public class ApiAuthServlet extends HttpServlet {

    private static final Gson GSON = new Gson();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        String path = normalizePath(request.getPathInfo());
        if ("/me".equals(path)) {
            HttpSession session = request.getSession(false);
            Usuario usuario = (session != null) ? (Usuario) session.getAttribute("usuarioActivo") : null;
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("authenticated", usuario != null);
            payload.put("usuario", ApiJsonUtil.toUsuarioResumenDto(usuario));
            ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
            return;
        }
        ApiJsonUtil.sendError(response, HttpServletResponse.SC_NOT_FOUND, "Ruta de autenticación no encontrada.");
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        String path = normalizePath(request.getPathInfo());
        switch (path) {
            case "/login":
                handleLogin(request, response);
                break;
            case "/register":
                handleRegister(request, response);
                break;
            case "/google":
                handleGoogleLogin(request, response);
                break;
            case "/logout":
                handleLogout(request, response);
                break;
            default:
                ApiJsonUtil.sendError(response, HttpServletResponse.SC_NOT_FOUND, "Acción no válida.");
                break;
        }
    }

    private void handleLogin(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String email = null;
        String password = null;
        boolean recordar = false;

        String ct = request.getContentType();
        if (ct != null && ct.toLowerCase().contains("application/json")) {
            JsonObject body = readJsonBody(request);
            if (body != null) {
                email = getString(body, "email");
                password = getString(body, "password");
                recordar = body.has("recordar") && !body.get("recordar").isJsonNull()
                        && body.get("recordar").getAsBoolean();
            }
        } else {
            email = request.getParameter("email");
            password = request.getParameter("password");
            recordar = request.getParameter("recordar") != null;
        }

        if (email == null || email.trim().isEmpty() || password == null || password.isEmpty()) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST,
                    "Introduce tu correo electrónico y contraseña.");
            return;
        }

        try {
            UsuarioDAO dao = new UsuarioDAO();
            Usuario usuario = dao.obtenerUsuarioPorEmail(email.trim());
            boolean valid = (usuario != null) && PasswordUtil.verifyPassword(password, usuario.getPassword());

            if (!valid) {
                ApiJsonUtil.sendError(response, HttpServletResponse.SC_UNAUTHORIZED,
                        "Correo electrónico o contraseña incorrectos.");
                return;
            }

            HttpSession session = request.getSession(true);
            session.setAttribute("usuarioActivo", usuario);
            session.setMaxInactiveInterval(60 * 60 * 24);

            if (recordar) {
                Cookie cookie = new Cookie("correoRecordado", email.trim());
                cookie.setMaxAge(60 * 60 * 24 * 30);
                cookie.setPath("/");
                response.addCookie(cookie);
            }

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("usuario", ApiJsonUtil.toUsuarioResumenDto(usuario));
            ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
        } catch (SQLException e) {
            System.err.println("Error en ApiAuthServlet (login): " + e.getMessage());
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Problemas técnicos al iniciar sesión. Inténtalo más tarde.");
        }
    }

    private void handleRegister(HttpServletRequest request, HttpServletResponse response)
            throws IOException, ServletException {
        String apodo = null;
        String email = null;
        String passwordPlana = null;
        String repetirPassword = null;
        InputStream avatarStream = null;

        String ct = request.getContentType();
        if (ct != null && ct.toLowerCase().contains("application/json")) {
            JsonObject body = readJsonBody(request);
            if (body != null) {
                apodo = firstNonNull(getString(body, "nuevo_usuario"), getString(body, "apodo"));
                email = getString(body, "email");
                passwordPlana = firstNonNull(getString(body, "nueva_password"), getString(body, "password"));
                repetirPassword = firstNonNull(getString(body, "repetir_password"), getString(body, "repetirPassword"));
            }
        } else {
            apodo = firstNonNull(request.getParameter("nuevo_usuario"), request.getParameter("apodo"));
            email = request.getParameter("email");
            passwordPlana = firstNonNull(request.getParameter("nueva_password"), request.getParameter("password"));
            repetirPassword = firstNonNull(request.getParameter("repetir_password"), request.getParameter("repetirPassword"));

            if (ct != null && ct.toLowerCase().contains("multipart/form-data")) {
                Part filePart = request.getPart("avatar");
                if (filePart != null && filePart.getSize() > 0) {
                    avatarStream = filePart.getInputStream();
                }
            }
        }

        if (apodo == null || email == null || passwordPlana == null || repetirPassword == null
                || apodo.trim().isEmpty() || email.trim().isEmpty() || passwordPlana.trim().isEmpty()) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST,
                    "Por favor, completa todos los campos obligatorios.");
            return;
        }

        if (!passwordPlana.equals(repetirPassword)) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST,
                    "Las contraseñas no coinciden.");
            return;
        }

        try {
            UsuarioDAO usuarioDAO = new UsuarioDAO();
            if (usuarioDAO.existeEmail(email.trim())) {
                ApiJsonUtil.sendError(response, HttpServletResponse.SC_CONFLICT,
                        "Ese correo electrónico ya está registrado.");
                return;
            }

            Usuario nuevoUsuario = new Usuario();
            nuevoUsuario.setApodoUsuario(apodo.trim());
            nuevoUsuario.setEmail(email.trim());
            nuevoUsuario.setPassword(PasswordUtil.hashPassword(passwordPlana));
            nuevoUsuario.setRol("JUGADOR");
            nuevoUsuario.setAvatar(avatarStream);

            int idGenerado = usuarioDAO.registrarUsuario(nuevoUsuario);
            if (idGenerado <= 0) {
                ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                        "No se pudo crear la cuenta.");
                return;
            }

            nuevoUsuario.setIdUsuario(idGenerado);
            HttpSession session = request.getSession(true);
            session.setAttribute("usuarioActivo", nuevoUsuario);
            session.setMaxInactiveInterval(60 * 60 * 24);

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("usuario", ApiJsonUtil.toUsuarioResumenDto(nuevoUsuario));
            ApiJsonUtil.sendJson(response, HttpServletResponse.SC_CREATED, payload);
        } catch (SQLException e) {
            System.err.println("Error en ApiAuthServlet (register): " + e.getMessage());
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Problemas técnicos al crear la cuenta. Inténtalo más tarde.");
        }
    }

    private void handleGoogleLogin(HttpServletRequest request, HttpServletResponse response) throws IOException {
        JsonObject body = readJsonBody(request);
        String tokenRecibido = getString(body, "credential");
        if (tokenRecibido == null || tokenRecibido.trim().isEmpty()) {
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST,
                    "No se recibió el token de Google.");
            return;
        }

        try {
            String[] chunks = tokenRecibido.split("\\.");
            if (chunks.length != 3) {
                ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Token de Google inválido.");
                return;
            }
            String payloadJson = new String(Base64.getUrlDecoder().decode(chunks[1]), StandardCharsets.UTF_8);
            JsonObject claims = GSON.fromJson(payloadJson, JsonObject.class);
            String emailGoogle = getString(claims, "email");
            String nombreGoogle = getString(claims, "name");

            if (emailGoogle == null || emailGoogle.trim().isEmpty()) {
                ApiJsonUtil.sendError(response, HttpServletResponse.SC_BAD_REQUEST,
                        "El token de Google no contiene un correo válido.");
                return;
            }

            UsuarioDAO dao = new UsuarioDAO();
            Usuario usuarioActual = dao.obtenerUsuarioPorEmail(emailGoogle.trim());

            if (usuarioActual == null) {
                usuarioActual = new Usuario();
                usuarioActual.setEmail(emailGoogle.trim());
                usuarioActual.setApodoUsuario(
                        nombreGoogle != null && !nombreGoogle.trim().isEmpty()
                                ? nombreGoogle.trim()
                                : "UsuarioGoogle"
                );
                usuarioActual.setRol("JUGADOR");
                usuarioActual.setPassword(PasswordUtil.hashPassword(UUID.randomUUID().toString()));
                int idGenerado = dao.registrarUsuario(usuarioActual);
                if (idGenerado <= 0) {
                    ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                            "No se pudo registrar el usuario de Google.");
                    return;
                }
                usuarioActual.setIdUsuario(idGenerado);
            }

            HttpSession session = request.getSession(true);
            session.setAttribute("usuarioActivo", usuarioActual);
            session.setMaxInactiveInterval(60 * 60 * 24);

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("usuario", ApiJsonUtil.toUsuarioResumenDto(usuarioActual));
            ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
        } catch (Exception e) {
            System.err.println("Error en ApiAuthServlet (google): " + e.getMessage());
            ApiJsonUtil.sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Error al iniciar sesión con Google.");
        }
    }

    private void handleLogout(HttpServletRequest request, HttpServletResponse response) throws IOException {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        Cookie cookie = new Cookie("correoRecordado", "");
        cookie.setMaxAge(0);
        cookie.setPath("/");
        response.addCookie(cookie);

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("ok", true);
        ApiJsonUtil.sendJson(response, HttpServletResponse.SC_OK, payload);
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

    private String firstNonNull(String a, String b) {
        return a != null ? a : b;
    }
}
