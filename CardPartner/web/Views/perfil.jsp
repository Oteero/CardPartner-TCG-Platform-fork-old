<%@page import="java.text.SimpleDateFormat"%>
<%@page import="java.util.ArrayList"%>
<%@page import="java.util.List"%>
<%@page import="modelo.Mazo"%>
<%@page import="modelo.Carta"%>
<%@page import="modelo.Usuario"%>
<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%
    Usuario usuarioActual = (Usuario) session.getAttribute("usuarioActivo");
    List<Mazo> misMazos = (List<Mazo>) request.getAttribute("listaMisMazos");
    List<Mazo> misFavoritos = (List<Mazo>) request.getAttribute("listaMisFavoritos");
    List<Carta> misCartasDeseadas = (List<Carta>) request.getAttribute("listaMisCartas");

    if (usuarioActual == null) {
        request.setAttribute("mensajeError", "Debes iniciar sesión para acceder a tu perfil.");
        request.getRequestDispatcher("/Views/error.jsp").forward(request, response);
        return;
    }
    if (misMazos == null) misMazos = new ArrayList<>();
    if (misFavoritos == null) misFavoritos = new ArrayList<>();
    if (misCartasDeseadas == null) misCartasDeseadas = new ArrayList<>();

    SimpleDateFormat sdf = new SimpleDateFormat("dd/MM/yyyy");
    String fechaBonita = (usuarioActual.getFechaRegistro() != null) ? sdf.format(usuarioActual.getFechaRegistro()) : "Desconocida";
%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CardPartner — Mi Perfil</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800&family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/theme.css?v=1">
</head>
<body>
    <div class="app-shell">
        <jsp:include page="/components/cabecera.jsp" />

        <main class="page-content">
            <%
                String exito = request.getParameter("exito");
                String error = request.getParameter("error");
                if (exito != null) {
                    String msg = "Operación completada.";
                    if (exito.equals("pass_ok")) msg = "¡Contraseña actualizada con éxito!";
                    else if (exito.equals("perfil_actualizado")) msg = "¡Perfil actualizado correctamente!";
                    else if (exito.equals("mazo_borrado")) msg = "Mazo eliminado correctamente.";
                    else if (exito.equals("favorito_quitado")) msg = "Mazo quitado de favoritos.";
                    else if (exito.equals("bienvenida")) msg = "¡Bienvenido a CardPartner! Tu cuenta ha sido creada con éxito.";
                    else if (exito.equals("wishlist_quitada")) msg = "Carta eliminada de tu Wishlist.";
            %>
                <div class="alert alert-success"><i class="fas fa-check-circle"></i> <%= msg %></div>
            <% } else if (error != null) {
                    String msg = "Ha ocurrido un error.";
                    if (error.equals("pass_incorrecta")) msg = "La contraseña actual introducida no es correcta.";
                    else if (error.equals("pass_no_coincide")) msg = "Las contraseñas nuevas no coinciden.";
                    else if (error.equals("perfil_fail")) msg = "No se pudo actualizar el perfil.";
            %>
                <div class="alert alert-error"><i class="fas fa-exclamation-circle"></i> <%= msg %></div>
            <% } %>

            <section class="profile-hero">
                <img src="${pageContext.request.contextPath}/AvatarServlet?id=<%= usuarioActual.getIdUsuario() %>&t=<%= System.currentTimeMillis() %>"
                     alt="Avatar de <%= usuarioActual.getApodoUsuario() %>"
                     class="profile-avatar-lg"
                     onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/default-avatar.png';">

                <div class="profile-meta">
                    <h1>
                        <%= usuarioActual.getApodoUsuario() %>
                        <span class="badge badge-gold"><%= usuarioActual.getRol() != null ? usuarioActual.getRol() : "JUGADOR" %></span>
                    </h1>
                    <p><i class="fas fa-envelope"></i> <%= usuarioActual.getEmail() %></p>
                    <p><i class="fas fa-calendar-alt"></i> Miembro desde <%= fechaBonita %></p>
                </div>

                <div class="profile-actions">
                    <a href="#modal-editar-perfil" class="btn btn-secondary">
                        <i class="fas fa-edit"></i> Editar Datos
                    </a>
                    <a href="#modal-password" class="btn btn-primary">
                        <i class="fas fa-key"></i> Cambiar Contraseña
                    </a>
                </div>
            </section>

            <section class="profile-section">
                <div class="section-heading">
                    <h2><i class="fas fa-layer-group"></i> Mis Mazos Creados</h2>
                    <a href="${pageContext.request.contextPath}/DeckBuilderServlet" class="btn btn-primary btn-sm">
                        <i class="fas fa-plus"></i> Crear Nuevo
                    </a>
                </div>
                <div class="decks-grid">
                    <% if (!misMazos.isEmpty()) {
                        for (Mazo m : misMazos) {
                            String visibilidad = m.isEsPublico() ? "Público" : "Privado";
                            Carta lider = m.getCartaLider();
                            String imgRaw = (lider != null && lider.getImagen() != null) ? lider.getImagen().trim() : "";
                            String imgFinal = (!imgRaw.isEmpty() && imgRaw.toLowerCase().startsWith("http"))
                                    ? "https://images.weserv.nl/?url=" + imgRaw
                                    : request.getContextPath() + (imgRaw.isEmpty() ? "/img/logo.png" : imgRaw);
                    %>
                        <div class="deck-tile">
                            <a href="${pageContext.request.contextPath}/CatalogoMazosServlet?accion=detalle&id=<%= m.getIdMazo() %>">
                                <div class="deck-tile-img">
                                    <img src="<%= imgFinal %>" alt="Líder del mazo" loading="lazy" referrerpolicy="no-referrer"
                                         onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                                </div>
                                <div class="deck-tile-body">
                                    <span class="badge <%= m.isEsPublico() ? "badge-emerald" : "badge-accent" %>" style="align-self:flex-start;"><%= visibilidad %></span>
                                    <h3><%= m.getNombreMazo() %></h3>
                                    <p class="deck-tile-meta"><strong>Color:</strong> <%= (lider != null) ? lider.getColor() : "Desconocido" %></p>
                                </div>
                            </a>
                            <div class="deck-tile-footer">
                                <a href="${pageContext.request.contextPath}/DeckBuilderServlet?accion=editar&id=<%= m.getIdMazo() %>" class="btn btn-secondary btn-sm">
                                    <i class="fas fa-pen"></i> Editar
                                </a>
                                <form action="${pageContext.request.contextPath}/UsuarioServlet" method="POST" onsubmit="return confirm('¿Seguro que quieres borrar este mazo?');">
                                    <input type="hidden" name="accion" value="borrar_mazo">
                                    <input type="hidden" name="id" value="<%= m.getIdMazo() %>">
                                    <button type="submit" class="btn btn-danger btn-sm btn-block"><i class="fas fa-trash"></i> Borrar</button>
                                </form>
                            </div>
                        </div>
                    <% }
                    } else { %>
                        <div class="empty-state">
                            <i class="fas fa-layer-group"></i>
                            <p>Aún no has creado ningún mazo. ¡Anímate en el Constructor de Mazos!</p>
                        </div>
                    <% } %>
                </div>
            </section>

            <section class="profile-section">
                <div class="section-heading">
                    <h2><i class="fas fa-bookmark"></i> Mazos Guardados</h2>
                </div>
                <div class="decks-grid">
                    <% if (!misFavoritos.isEmpty()) {
                        for (Mazo fav : misFavoritos) {
                            Carta lider = fav.getCartaLider();
                            String imgRaw = (lider != null && lider.getImagen() != null) ? lider.getImagen().trim() : "";
                            String imgFinal = (!imgRaw.isEmpty() && imgRaw.toLowerCase().startsWith("http"))
                                    ? "https://images.weserv.nl/?url=" + imgRaw
                                    : request.getContextPath() + (imgRaw.isEmpty() ? "/img/logo.png" : imgRaw);
                    %>
                        <div class="deck-tile">
                            <a href="${pageContext.request.contextPath}/CatalogoMazosServlet?accion=detalle&id=<%= fav.getIdMazo() %>">
                                <div class="deck-tile-img">
                                    <img src="<%= imgFinal %>" alt="Líder del mazo" loading="lazy" referrerpolicy="no-referrer"
                                         onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                                </div>
                                <div class="deck-tile-body">
                                    <span class="badge badge-blue" style="align-self:flex-start;"><%= (lider != null) ? lider.getColor() : "Varios" %></span>
                                    <h3><%= fav.getNombreMazo() %></h3>
                                    <p class="deck-tile-meta">Creador ID: <%= fav.getIdUsuarioCreador() %></p>
                                </div>
                            </a>
                            <div class="deck-tile-footer">
                                <form action="${pageContext.request.contextPath}/UsuarioServlet" method="POST">
                                    <input type="hidden" name="accion" value="quitar_favorito">
                                    <input type="hidden" name="id" value="<%= fav.getIdMazo() %>">
                                    <button type="submit" class="btn btn-danger btn-sm btn-block">
                                        <i class="fas fa-heart-broken"></i> Quitar
                                    </button>
                                </form>
                            </div>
                        </div>
                    <% }
                    } else { %>
                        <div class="empty-state">
                            <i class="fas fa-bookmark"></i>
                            <p>No tienes ningún mazo guardado en favoritos.</p>
                        </div>
                    <% } %>
                </div>
            </section>

            <section class="profile-section">
                <div class="section-heading">
                    <h2><i class="fas fa-heart"></i> Mi Wishlist</h2>
                </div>
                <div class="cards-grid">
                    <% if (!misCartasDeseadas.isEmpty()) {
                        for (Carta c : misCartasDeseadas) {
                            String imgRawC = (c.getImagen() != null) ? c.getImagen().trim() : "";
                            String imgFinalC = (!imgRawC.isEmpty() && imgRawC.toLowerCase().startsWith("http"))
                                    ? "https://images.weserv.nl/?url=" + imgRawC
                                    : request.getContextPath() + (imgRawC.isEmpty() ? "/img/logo.png" : imgRawC);
                    %>
                        <div class="card-tile">
                            <a href="${pageContext.request.contextPath}/CartasServlet?accion=detalle&id=<%= c.getIdCarta() %>">
                                <div class="card-tile-img">
                                    <img src="<%= imgFinalC %>" alt="<%= c.getNombreCarta() %>" loading="lazy" referrerpolicy="no-referrer"
                                         onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                                </div>
                                <div class="card-tile-info">
                                    <h3><%= c.getNombreCarta() %></h3>
                                    <p><%= c.getIdCarta() %></p>
                                </div>
                            </a>
                            <div style="padding: 0 12px 12px;">
                                <form action="${pageContext.request.contextPath}/UsuarioServlet" method="POST">
                                    <input type="hidden" name="accion" value="quitar_wishlist">
                                    <input type="hidden" name="idCarta" value="<%= c.getIdCarta() %>">
                                    <button type="submit" class="btn btn-danger btn-sm btn-block">
                                        <i class="fas fa-trash"></i> Quitar
                                    </button>
                                </form>
                            </div>
                        </div>
                    <% }
                    } else { %>
                        <div class="empty-state">
                            <i class="fas fa-heart"></i>
                            <p>No tienes ninguna carta en tu Wishlist.</p>
                        </div>
                    <% } %>
                </div>
            </section>
        </main>

        <jsp:include page="/components/footer.jsp" />
    </div>

    <div id="modal-editar-perfil" class="modal-overlay">
        <div class="modal-content">
            <a href="#" class="modal-close" aria-label="Cerrar">&times;</a>
            <h2><i class="fas fa-user-edit" style="color: var(--accent-hover);"></i> Editar Perfil</h2>

            <form action="${pageContext.request.contextPath}/UsuarioServlet" method="POST" enctype="multipart/form-data">
                <input type="hidden" name="accion" value="editar_datos">

                <div class="form-group">
                    <label class="form-label">Apodo</label>
                    <input type="text" name="apodo" class="input" style="width:100%;" value="<%= usuarioActual.getApodoUsuario() %>" required>
                </div>

                <div class="form-group">
                    <label class="form-label">Correo Electrónico</label>
                    <input type="email" name="email" class="input" style="width:100%;" value="<%= usuarioActual.getEmail() %>" required>
                </div>

                <div class="file-upload-box">
                    <label>Foto de Perfil (Avatar)</label>
                    <p class="form-hint">Sube una nueva imagen o marca la casilla para eliminar la actual.</p>
                    <input type="file" name="avatar" accept="image/*">
                </div>

                <label class="auth-check" style="color:#fca5a5;">
                    <input type="checkbox" id="eliminar_avatar" name="eliminar_avatar">
                    Eliminar foto de perfil actual
                </label>

                <button type="submit" class="btn btn-primary btn-block btn-lg">Guardar Cambios</button>
            </form>
        </div>
    </div>

    <div id="modal-password" class="modal-overlay">
        <div class="modal-content">
            <a href="#" class="modal-close" aria-label="Cerrar">&times;</a>
            <h2><i class="fas fa-lock" style="color: var(--accent-hover);"></i> Cambiar Contraseña</h2>

            <form id="form-password" action="${pageContext.request.contextPath}/UsuarioServlet" method="POST">
                <input type="hidden" name="accion" value="cambiar_password">

                <div class="input-group">
                    <i class="fas fa-lock input-icon"></i>
                    <input type="password" id="passActual" name="passActual" placeholder="Contraseña actual" required>
                    <i class="fas fa-eye toggle-password" onclick="togglePassword('passActual', this)"></i>
                </div>
                <div class="input-group">
                    <i class="fas fa-key input-icon"></i>
                    <input type="password" id="passNueva" name="passNueva" placeholder="Nueva contraseña" required>
                    <i class="fas fa-eye toggle-password" onclick="togglePassword('passNueva', this)"></i>
                </div>
                <div class="input-group">
                    <i class="fas fa-check-double input-icon"></i>
                    <input type="password" id="passConfirmacion" name="passConfirmacion" placeholder="Repite la nueva contraseña" required>
                    <i class="fas fa-eye toggle-password" onclick="togglePassword('passConfirmacion', this)"></i>
                </div>
                <div id="perfil-pw-msg" class="pw-feedback" aria-live="polite"></div>

                <button type="submit" id="btn-cambiar-pass" class="btn btn-primary btn-block btn-lg">Actualizar Contraseña</button>
            </form>
        </div>
    </div>

    <script>
        function togglePassword(inputId, iconElement) {
            var input = document.getElementById(inputId);
            if (input.type === "password") {
                input.type = "text";
                iconElement.classList.remove("fa-eye");
                iconElement.classList.add("fa-eye-slash");
            } else {
                input.type = "password";
                iconElement.classList.remove("fa-eye-slash");
                iconElement.classList.add("fa-eye");
            }
        }

        (function () {
            var form = document.getElementById("form-password");
            var pass = document.getElementById("passNueva");
            var confirm = document.getElementById("passConfirmacion");
            var msg = document.getElementById("perfil-pw-msg");
            var btn = document.getElementById("btn-cambiar-pass");

            function checkMatch() {
                if (confirm.value.length === 0) {
                    msg.style.display = "none";
                    confirm.style.borderColor = "";
                    confirm.setCustomValidity("");
                    btn.disabled = false;
                    return true;
                }
                if (pass.value !== confirm.value) {
                    msg.style.display = "block";
                    msg.style.color = "#fca5a5";
                    msg.textContent = "Las contraseñas no coinciden.";
                    confirm.style.borderColor = "#ef4444";
                    confirm.setCustomValidity("Las contraseñas no coinciden.");
                    btn.disabled = true;
                    return false;
                }
                msg.style.display = "block";
                msg.style.color = "#6ee7b7";
                msg.textContent = "Las contraseñas coinciden.";
                confirm.style.borderColor = "#10b981";
                confirm.setCustomValidity("");
                btn.disabled = false;
                return true;
            }

            pass.addEventListener("input", checkMatch);
            confirm.addEventListener("input", checkMatch);
            form.addEventListener("submit", function (e) {
                if (!checkMatch() || pass.value !== confirm.value) {
                    e.preventDefault();
                    confirm.focus();
                }
            });
        })();
    </script>
</body>
</html>
