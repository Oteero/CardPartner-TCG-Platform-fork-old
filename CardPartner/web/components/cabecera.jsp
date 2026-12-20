<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%
    modelo.Usuario usuario = (modelo.Usuario) session.getAttribute("usuarioActivo");
%>
<header class="cabecera">
    <div class="nav-inner">
        <a href="${pageContext.request.contextPath}/InicioServlet" class="logo">
            <img src="${pageContext.request.contextPath}/img/logo.png" alt="Logo CardPartner">
            <span class="logo-text">Card<span>Partner</span></span>
        </a>

        <button type="button" id="nav-toggle" class="nav-toggle" aria-label="Abrir menú" aria-expanded="false">
            <i class="fas fa-bars"></i>
        </button>

        <div id="nav-menu" class="nav-menu">
            <nav class="nav-links" aria-label="Navegación principal">
                <a href="${pageContext.request.contextPath}/TcgServlet" class="nav-btn">
                    <i class="fas fa-gamepad"></i> TCGs
                </a>

                <div class="nav-dropdown">
                    <button type="button" class="nav-btn nav-dropdown-trigger">
                        <span><i class="fas fa-newspaper"></i> Social</span>
                        <i class="fas fa-chevron-down" style="font-size:0.7rem;"></i>
                    </button>
                    <div class="nav-submenu">
                        <a href="${pageContext.request.contextPath}/ArticuloServlet?tipo=NOTICIA">
                            <i class="fas fa-bolt"></i> Noticias
                        </a>
                        <a href="${pageContext.request.contextPath}/ArticuloServlet?tipo=TORNEO">
                            <i class="fas fa-trophy"></i> Torneos
                        </a>
                        <a href="${pageContext.request.contextPath}/ArticuloServlet?tipo=GUIA">
                            <i class="fas fa-book-open"></i> Guías
                        </a>
                    </div>
                </div>

                <div class="nav-dropdown">
                    <button type="button" class="nav-btn nav-dropdown-trigger">
                        <span><i class="fas fa-layer-group"></i> Mazos</span>
                        <i class="fas fa-chevron-down" style="font-size:0.7rem;"></i>
                    </button>
                    <div class="nav-submenu">
                        <a href="${pageContext.request.contextPath}/CatalogoMazosServlet?accion=listar&tipo_mazo=comunidad">
                            <i class="fas fa-users"></i> Mazos de la Comunidad
                        </a>
                        <a href="${pageContext.request.contextPath}/CatalogoMazosServlet?accion=listar&tipo_mazo=oficial">
                            <i class="fas fa-crown"></i> Mazos META
                        </a>
                        <a href="${pageContext.request.contextPath}/DeckBuilderServlet">
                            <i class="fas fa-hammer"></i> Constructor de Mazos
                        </a>
                    </div>
                </div>

                <a href="${pageContext.request.contextPath}/CartasServlet?accion=listar" class="nav-btn">
                    <i class="fas fa-clone"></i> Cartas
                </a>
            </nav>

            <div class="nav-actions">
                <% if (usuario != null) { %>
                    <a href="${pageContext.request.contextPath}/UsuarioServlet?accion=mi_perfil" class="nav-user-pill" title="Ir al perfil de <%= usuario.getApodoUsuario() %>">
                        <img src="${pageContext.request.contextPath}/AvatarServlet?id=<%= usuario.getIdUsuario() %>"
                             alt="Avatar de <%= usuario.getApodoUsuario() %>"
                             class="nav-avatar"
                             onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/default-avatar.png';">
                        <span class="nav-username"><%= usuario.getApodoUsuario() %></span>
                    </a>
                    <a href="${pageContext.request.contextPath}/LogoutServlet" class="btn btn-ghost btn-sm" title="Cerrar sesión">
                        <i class="fas fa-sign-out-alt"></i> Salir
                    </a>
                <% } else { %>
                    <a href="${pageContext.request.contextPath}/LoginServlet" class="btn btn-ghost btn-sm">
                        Entrar
                    </a>
                    <a href="${pageContext.request.contextPath}/RegistroServlet" class="btn btn-primary btn-sm">
                        Registrarse
                    </a>
                <% } %>
            </div>
        </div>
    </div>
</header>

<script>
    (function () {
        var toggle = document.getElementById('nav-toggle');
        var menu = document.getElementById('nav-menu');
        if (toggle && menu) {
            toggle.addEventListener('click', function () {
                var open = menu.classList.toggle('is-open');
                toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
                var icon = toggle.querySelector('i');
                if (icon) {
                    icon.className = open ? 'fas fa-times' : 'fas fa-bars';
                }
            });
        }
        var triggers = document.querySelectorAll('.nav-dropdown-trigger');
        triggers.forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                if (window.innerWidth <= 960) {
                    e.preventDefault();
                    var parent = btn.closest('.nav-dropdown');
                    if (parent) parent.classList.toggle('open');
                }
            });
        });
    })();
</script>
