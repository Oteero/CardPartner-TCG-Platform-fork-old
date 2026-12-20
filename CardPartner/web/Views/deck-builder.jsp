<%@page import="java.util.HashMap"%>
<%@page import="java.util.Map"%>
<%@page import="java.util.List"%>
<%@page import="java.util.ArrayList"%>
<%@page import="modelo.Carta"%>
<%@page import="modelo.Usuario"%>
<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%
    Usuario usuarioLogueado = (Usuario) session.getAttribute("usuarioActivo");
    List<Carta> catalogo = (List<Carta>) request.getAttribute("catalogo");
    if (usuarioLogueado == null || catalogo == null) {
        request.setAttribute("mensajeError", "Debes iniciar sesión y acceder al constructor desde el menú principal.");
        request.getRequestDispatcher("/Views/error.jsp").forward(request, response);
        return;
    }

    Integer paginaActual = (Integer) request.getAttribute("paginaActual");
    Integer totalPaginas = (Integer) request.getAttribute("totalPaginas");
    if (paginaActual == null) paginaActual = 1;
    if (totalPaginas == null) totalPaginas = 1;
    String colorFiltro = (request.getAttribute("colorFiltro") != null) ? (String) request.getAttribute("colorFiltro") : "";
    String tipoFiltro = (request.getAttribute("tipoFiltro") != null) ? (String) request.getAttribute("tipoFiltro") : "";

    List<Carta> mazoTemporal = (List<Carta>) session.getAttribute("mazoTemporal");
    if (mazoTemporal == null) mazoTemporal = new ArrayList<>();
    Carta lider = (Carta) session.getAttribute("liderSeleccionado");

    Map<String, Integer> conteoMazo = new HashMap<>();
    Map<String, Carta> mapaCartasMazo = new HashMap<>();
    for (Carta c : mazoTemporal) {
        conteoMazo.put(c.getIdCarta(), conteoMazo.getOrDefault(c.getIdCarta(), 0) + 1);
        mapaCartasMazo.put(c.getIdCarta(), c);
    }

    String nombrePrevio = (session.getAttribute("mazoNombrePrevio") != null) ? (String) session.getAttribute("mazoNombrePrevio") : "";
    String descPrevia = (session.getAttribute("mazoDescripcionPrevio") != null) ? (String) session.getAttribute("mazoDescripcionPrevio") : "";
    String visibilidadPrevia = (session.getAttribute("mazoVisibilidadPrevia") != null) ? (String) session.getAttribute("mazoVisibilidadPrevia") : "Público";
    Float winratePrevio = (session.getAttribute("mazoWinratePrevio") != null) ? (Float) session.getAttribute("mazoWinratePrevio") : 50.0f;

    int pct = Math.min(100, mazoTemporal.size() * 2);
%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CardPartner — Constructor de Mazos</title>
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
            <div class="page-header">
                <div class="page-header-text">
                    <h1>Constructor de Mazos</h1>
                    <p>Elige un Líder y añade exactamente 50 cartas compatibles (máximo 4 copias por carta).</p>
                </div>
            </div>

            <div class="db-layout">
                <aside class="db-sidebar">
                    <div class="section-heading" style="margin-bottom:8px;">
                        <h3><i class="fas fa-layer-group"></i> Tu Mazo</h3>
                    </div>

                    <% String error = request.getParameter("error");
                       String exito = request.getParameter("exito");
                       if (error != null) {
                           String txt = "Error en la regla del mazo.";
                           if (error.equals("limite_copias")) txt = "Límite: Máximo 4 copias.";
                           if (error.equals("color_invalido")) txt = "Color incompatible con tu Líder.";
                           if (error.equals("mazo_lleno")) txt = "El mazo ya tiene 50 cartas.";
                           if (error.equals("falta_lider")) txt = "Elige primero un Líder.";
                    %>
                        <div class="alert alert-error" style="padding:10px 12px; font-size:0.84rem;">
                            <i class="fas fa-exclamation-triangle"></i> <%= txt %>
                        </div>
                    <% } else if (exito != null) { %>
                        <div class="alert alert-success" style="padding:10px 12px; font-size:0.84rem;">
                            <i class="fas fa-check-circle"></i> Acción realizada correctamente.
                        </div>
                    <% } %>

                    <div class="db-leader-slot">
                        <div class="form-label" style="text-transform:uppercase; font-size:0.72rem; letter-spacing:0.06em;">Líder</div>
                        <% if (lider != null) {
                            String imgLider = (lider.getImagen() != null && lider.getImagen().startsWith("http"))
                                    ? "https://images.weserv.nl/?url=" + lider.getImagen()
                                    : request.getContextPath() + "/img/logo.png";
                        %>
                            <img src="<%= imgLider %>" alt="Líder" referrerpolicy="no-referrer"
                                 onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                            <p style="font-weight:700; font-size:0.9rem; margin-bottom:6px;"><%= lider.getNombreCarta() %></p>
                            <span class="badge badge-accent"><%= lider.getColor() %></span>
                        <% } else { %>
                            <div class="db-leader-placeholder">
                                Selecciona un Líder del catálogo
                            </div>
                        <% } %>
                    </div>

                    <div class="db-progress-head">
                        <span>CARTAS</span>
                        <span style="color: <%= mazoTemporal.size() == 50 ? "var(--emerald)" : "var(--accent-hover)" %>;">
                            <%= mazoTemporal.size() %> / 50
                        </span>
                    </div>
                    <div class="db-progress-bar">
                        <div class="db-progress-fill <%= mazoTemporal.size() == 50 ? "complete" : "" %>" style="width: <%= pct %>%;"></div>
                    </div>

                    <div class="db-card-list">
                        <% if (conteoMazo.isEmpty()) { %>
                            <p style="text-align:center; color: var(--text-muted); font-size:0.85rem; padding:16px 0; font-style:italic;">Aún no has añadido cartas.</p>
                        <% } else {
                            for (Map.Entry<String, Integer> entry : conteoMazo.entrySet()) {
                                Carta cMazo = mapaCartasMazo.get(entry.getKey());
                        %>
                            <div class="db-list-item">
                                <span class="qty">x<%= entry.getValue() %></span>
                                <span class="name" title="<%= cMazo.getNombreCarta() %>"><%= cMazo.getNombreCarta() %></span>
                                <form action="${pageContext.request.contextPath}/DeckBuilderServlet" method="POST">
                                    <input type="hidden" name="accion" value="quitar">
                                    <input type="hidden" name="idCarta" value="<%= cMazo.getIdCarta() %>">
                                    <button type="submit" class="db-remove-btn" title="Quitar copia"><i class="fas fa-minus"></i></button>
                                </form>
                            </div>
                        <% } } %>
                    </div>

                    <div style="display:flex; flex-direction:column; gap:8px;">
                        <% if (lider != null && mazoTemporal.size() == 50) { %>
                            <button type="button" onclick="document.getElementById('modal-guardar-mazo').style.display='flex';" class="btn btn-success btn-block">
                                <i class="fas fa-save"></i> Finalizar Mazo
                            </button>
                        <% } else { %>
                            <button type="button" disabled class="btn btn-secondary btn-block">
                                <i class="fas fa-lock"></i> Mazo Incompleto
                            </button>
                        <% } %>

                        <form action="${pageContext.request.contextPath}/DeckBuilderServlet" method="POST">
                            <input type="hidden" name="accion" value="limpiar">
                            <button type="submit" class="btn btn-ghost btn-block btn-sm">
                                <i class="fas fa-trash"></i> Limpiar
                            </button>
                        </form>
                    </div>
                </aside>

                <section>
                    <div class="filter-bar">
                        <form action="${pageContext.request.contextPath}/DeckBuilderServlet" method="GET" class="filter-row">
                            <input type="hidden" name="accion" value="listar">

                            <% if (lider == null) { %>
                                <select name="color" class="select input-grow" aria-label="Filtrar Líder por Color">
                                    <option value="">Cualquier Color de Líder</option>
                                    <option value="ROJO" <%= "ROJO".equals(colorFiltro) ? "selected" : "" %>>Rojo</option>
                                    <option value="VERDE" <%= "VERDE".equals(colorFiltro) ? "selected" : "" %>>Verde</option>
                                    <option value="AZUL" <%= "AZUL".equals(colorFiltro) ? "selected" : "" %>>Azul</option>
                                    <option value="AMARILLO" <%= "AMARILLO".equals(colorFiltro) ? "selected" : "" %>>Amarillo</option>
                                    <option value="MORADO" <%= "MORADO".equals(colorFiltro) ? "selected" : "" %>>Morado</option>
                                    <option value="NEGRO" <%= "NEGRO".equals(colorFiltro) ? "selected" : "" %>>Negro</option>
                                </select>
                            <% } else { %>
                                <select name="tipo" class="select" aria-label="Buscar por Tipo">
                                    <option value="">Cualquier Tipo</option>
                                    <option value="PERSONAJE" <%= "PERSONAJE".equals(tipoFiltro) ? "selected" : "" %>>Personaje</option>
                                    <option value="EVENTO" <%= "EVENTO".equals(tipoFiltro) ? "selected" : "" %>>Evento</option>
                                    <option value="ESCENARIO" <%= "ESCENARIO".equals(tipoFiltro) ? "selected" : "" %>>Escenario</option>
                                </select>
                                <span class="badge badge-emerald" style="flex:1; justify-content:center; padding:8px 12px;">
                                    <i class="fas fa-check-circle"></i> Compatible con <%= lider.getNombreCarta() %>
                                </span>
                            <% } %>

                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-search"></i> Buscar
                            </button>
                        </form>
                    </div>

                    <div class="db-catalog-grid">
                        <% for (Carta c : catalogo) {
                            String imgC = (c.getImagen() != null && c.getImagen().startsWith("http"))
                                    ? "https://images.weserv.nl/?url=" + c.getImagen()
                                    : request.getContextPath() + "/img/logo.png";
                        %>
                            <div class="db-card-tile">
                                <span class="badge badge-blue" style="align-self:flex-start; font-size:0.65rem;"><%= c.getTipo() %></span>
                                <img src="<%= imgC %>" alt="<%= c.getNombreCarta() %>" loading="lazy" referrerpolicy="no-referrer"
                                     onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                                <div class="title" title="<%= c.getNombreCarta() %>"><%= c.getNombreCarta() %></div>
                                <div class="code"><%= c.getIdCarta() %></div>
                                <form action="${pageContext.request.contextPath}/DeckBuilderServlet" method="POST">
                                    <input type="hidden" name="accion" value="agregar">
                                    <input type="hidden" name="idCarta" value="<%= c.getIdCarta() %>">
                                    <button type="submit" class="btn btn-primary btn-sm btn-block">
                                        <%= "LIDER".equals(c.getTipo()) ? "Elegir" : "Añadir" %>
                                    </button>
                                </form>
                            </div>
                        <% } %>
                    </div>

                    <% if (totalPaginas > 1) {
                        String urlP = request.getContextPath() + "/DeckBuilderServlet?accion=listar&color=" + colorFiltro + "&tipo=" + tipoFiltro;
                    %>
                        <div class="contenedor-paginacion">
                            <a href="<%= urlP %>&page=<%= paginaActual > 1 ? (paginaActual - 1) : 1 %>" class="item-paginacion <%= paginaActual == 1 ? "disabled" : "" %>">&laquo; Anterior</a>
                            <span class="pagination-info">Página <%= paginaActual %> de <%= totalPaginas %></span>
                            <a href="<%= urlP %>&page=<%= paginaActual < totalPaginas ? (paginaActual + 1) : totalPaginas %>" class="item-paginacion <%= paginaActual >= totalPaginas ? "disabled" : "" %>">Siguiente &raquo;</a>
                        </div>
                    <% } %>
                </section>
            </div>
        </main>

        <jsp:include page="/components/footer.jsp" />
    </div>

    <div id="modal-guardar-mazo" class="modal-overlay">
        <div class="modal-content">
            <button type="button" class="modal-close" onclick="document.getElementById('modal-guardar-mazo').style.display='none';" aria-label="Cerrar">&times;</button>
            <h2><i class="fas fa-save" style="color: var(--emerald);"></i> Guardar Mazo</h2>

            <form action="${pageContext.request.contextPath}/GuardarMazoServlet" method="POST">
                <%
                   StringBuilder sb = new StringBuilder();
                   for (Map.Entry<String, Integer> e : conteoMazo.entrySet()) sb.append(e.getKey()).append(":").append(e.getValue()).append(",");
                   String cartasStr = sb.length() > 0 ? sb.substring(0, sb.length() - 1) : "";
                %>
                <input type="hidden" name="id_mazo" value="<%= (session.getAttribute("mazoEditandoId") != null) ? session.getAttribute("mazoEditandoId") : 0 %>">
                <input type="hidden" name="lider_mazo" value="<%= (lider != null) ? lider.getIdCarta() : "" %>">
                <input type="hidden" name="lista_cartas" value="<%= cartasStr %>">

                <div class="form-group">
                    <label class="form-label">Nombre del Mazo</label>
                    <input type="text" name="nombre_mazo" class="input" style="width:100%;" value="<%= nombrePrevio %>" required>
                </div>

                <div class="form-group">
                    <label class="form-label">Descripción</label>
                    <textarea name="descripcion_mazo" rows="3" class="textarea"><%= descPrevia %></textarea>
                </div>

                <div class="form-group">
                    <label class="form-label">Visibilidad</label>
                    <select name="visibilidad_mazo" id="visibilidad_selector" class="select" style="width:100%;" onchange="toggleWinrate(this.value)">
                        <option value="Público" <%= "Público".equals(visibilidadPrevia) ? "selected" : "" %>>Público</option>
                        <option value="Privado" <%= "Privado".equals(visibilidadPrevia) ? "selected" : "" %>>Privado</option>
                        <% if (usuarioLogueado.getRol() != null && usuarioLogueado.getRol().equalsIgnoreCase("SUPERADMIN")) { %>
                            <option value="Meta" <%= "Meta".equals(visibilidadPrevia) ? "selected" : "" %>>Meta (Oficial)</option>
                        <% } %>
                    </select>
                </div>

                <div id="campo_winrate" class="alert alert-warning" style="display: <%= "Meta".equals(visibilidadPrevia) ? "flex" : "none" %>; flex-direction:column; align-items:flex-start;">
                    <label class="form-label" style="color:#fcd34d; margin-bottom:2px;">Porcentaje de Victoria (Winrate)</label>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <input type="number" step="0.1" name="winrate_mazo" min="0" max="100" value="<%= winratePrevio %>" class="input" style="width:110px;">
                        <strong>%</strong>
                    </div>
                </div>

                <button type="submit" class="btn btn-success btn-block btn-lg">
                    <%= (session.getAttribute("mazoEditandoId") != null) ? "Actualizar Mazo" : "Crear Mazo" %>
                </button>
            </form>
        </div>
    </div>

    <script>
        function toggleWinrate(val) {
            var campo = document.getElementById('campo_winrate');
            campo.style.display = (val === 'Meta') ? 'flex' : 'none';
        }
    </script>
</body>
</html>
