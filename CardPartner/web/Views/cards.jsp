<%@page import="java.util.ArrayList"%>
<%@page import="java.util.List"%>
<%@page import="modelo.Carta"%>
<%!
    boolean contiene(String[] array, String valor) {
        if (array == null) return false;
        for (String s : array) {
            if (s.equals(valor)) return true;
        }
        return false;
    }
%>
<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%
    List<Carta> listaCartas = (List<Carta>) request.getAttribute("listaCartas");
    if (listaCartas == null) {
        listaCartas = new ArrayList<>();
    }

    String nombreSel = (request.getAttribute("nombreBuscado") != null) ? (String) request.getAttribute("nombreBuscado") : "";
    String[] coloresSel = (String[]) request.getAttribute("coloresSeleccionados");
    String[] tiposSel = (String[]) request.getAttribute("tiposSeleccionados");
    String[] atributosSel = (String[]) request.getAttribute("atributosSeleccionados");

    int paginaActual = (request.getAttribute("paginaActual") != null) ? (Integer) request.getAttribute("paginaActual") : 1;
    int totalPaginas = (request.getAttribute("totalPaginas") != null) ? (Integer) request.getAttribute("totalPaginas") : 1;
    int totalRegistros = (request.getAttribute("totalRegistros") != null) ? (Integer) request.getAttribute("totalRegistros") : 0;
    int registrosPorPagina = (request.getAttribute("registrosPorPagina") != null) ? (Integer) request.getAttribute("registrosPorPagina") : 25;

    String queryFiltros = (String) request.getAttribute("queryFiltros");
    if (queryFiltros == null) queryFiltros = "";
%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CardPartner — Catálogo de Cartas</title>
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
                    <h1>Catálogo de Cartas</h1>
                    <p>Explora, filtra y consulta el precio de mercado de todas las cartas de One Piece TCG.</p>
                </div>
            </div>

            <div class="filter-bar">
                <form action="${pageContext.request.contextPath}/CartasServlet" method="GET">
                    <input type="hidden" name="accion" value="filtrar">

                    <div class="filter-row">
                        <input type="text" name="nombre" class="input input-grow" placeholder="Buscar por nombre, atributo o tipo..." value="<%= nombreSel %>">

                        <select name="size" class="select" aria-label="Cartas por página" onchange="this.form.submit()">
                            <option value="25" <%= (registrosPorPagina == 25) ? "selected" : "" %>>25 / página</option>
                            <option value="50" <%= (registrosPorPagina == 50) ? "selected" : "" %>>50 / página</option>
                            <option value="100" <%= (registrosPorPagina == 100) ? "selected" : "" %>>100 / página</option>
                            <option value="500" <%= (registrosPorPagina == 500) ? "selected" : "" %>>500 / página</option>
                            <option value="2500" <%= (registrosPorPagina == 2500) ? "selected" : "" %>>2500 / página</option>
                        </select>

                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-search"></i> Buscar
                        </button>
                        <a href="#modal-filtros" class="btn btn-secondary">
                            <i class="fas fa-sliders-h"></i> Filtros
                        </a>
                    </div>

                    <div id="modal-filtros" class="modal-overlay">
                        <div class="modal-content">
                            <a href="#" class="modal-close" aria-label="Cerrar">&times;</a>
                            <h2><i class="fas fa-sliders-h" style="color: var(--accent-hover);"></i> Filtros Avanzados</h2>

                            <div class="form-label">Color de la Carta</div>
                            <div class="checkbox-group">
                                <label class="checkbox-pill"><input type="checkbox" name="color" value="Rojo" <%= contiene(coloresSel, "Rojo") ? "checked" : "" %>> Rojo</label>
                                <label class="checkbox-pill"><input type="checkbox" name="color" value="Verde" <%= contiene(coloresSel, "Verde") ? "checked" : "" %>> Verde</label>
                                <label class="checkbox-pill"><input type="checkbox" name="color" value="Azul" <%= contiene(coloresSel, "Azul") ? "checked" : "" %>> Azul</label>
                                <label class="checkbox-pill"><input type="checkbox" name="color" value="Amarillo" <%= contiene(coloresSel, "Amarillo") ? "checked" : "" %>> Amarillo</label>
                                <label class="checkbox-pill"><input type="checkbox" name="color" value="Negro" <%= contiene(coloresSel, "Negro") ? "checked" : "" %>> Negro</label>
                                <label class="checkbox-pill"><input type="checkbox" name="color" value="Morado" <%= contiene(coloresSel, "Morado") ? "checked" : "" %>> Morado</label>
                            </div>

                            <div class="form-label">Tipo de Carta</div>
                            <div class="checkbox-group">
                                <label class="checkbox-pill"><input type="checkbox" name="tipo" value="LIDER" <%= contiene(tiposSel, "LIDER") ? "checked" : "" %>> Líder</label>
                                <label class="checkbox-pill"><input type="checkbox" name="tipo" value="PERSONAJE" <%= contiene(tiposSel, "PERSONAJE") ? "checked" : "" %>> Personaje</label>
                                <label class="checkbox-pill"><input type="checkbox" name="tipo" value="EVENTO" <%= contiene(tiposSel, "EVENTO") ? "checked" : "" %>> Evento</label>
                                <label class="checkbox-pill"><input type="checkbox" name="tipo" value="ESCENARIO" <%= contiene(tiposSel, "ESCENARIO") ? "checked" : "" %>> Escenario</label>
                            </div>

                            <div class="form-label">Atributo</div>
                            <div class="checkbox-group">
                                <label class="checkbox-pill"><input type="checkbox" name="atributo" value="Strike" <%= contiene(atributosSel, "Strike") ? "checked" : "" %>> Strike</label>
                                <label class="checkbox-pill"><input type="checkbox" name="atributo" value="Slash" <%= contiene(atributosSel, "Slash") ? "checked" : "" %>> Slash</label>
                                <label class="checkbox-pill"><input type="checkbox" name="atributo" value="Special" <%= contiene(atributosSel, "Special") ? "checked" : "" %>> Special</label>
                                <label class="checkbox-pill"><input type="checkbox" name="atributo" value="Ranged" <%= contiene(atributosSel, "Ranged") ? "checked" : "" %>> Ranged</label>
                                <label class="checkbox-pill"><input type="checkbox" name="atributo" value="Wisdom" <%= contiene(atributosSel, "Wisdom") ? "checked" : "" %>> Wisdom</label>
                            </div>

                            <button type="submit" class="btn btn-primary btn-block btn-lg">Aplicar Filtros</button>
                        </div>
                    </div>
                </form>
            </div>

            <p class="results-meta">
                Mostrando <strong><%= listaCartas.size() %></strong> de <strong><%= totalRegistros %></strong> cartas disponibles.
            </p>

            <section class="cards-grid">
                <% if (!listaCartas.isEmpty()) {
                    for (Carta c : listaCartas) {
                        String imgRaw = (c.getImagen() != null) ? c.getImagen().trim() : "";
                        String srcFinal = imgRaw.toLowerCase().startsWith("http")
                                ? "https://images.weserv.nl/?url=" + imgRaw
                                : (imgRaw.isEmpty() ? request.getContextPath() + "/img/logo.png" : request.getContextPath() + imgRaw);
                %>
                    <a href="${pageContext.request.contextPath}/CartasServlet?accion=detalle&id=<%= c.getIdCarta() %>" class="card-tile">
                        <div class="card-tile-img">
                            <img src="<%= srcFinal %>" alt="<%= c.getNombreCarta() %>" loading="lazy" referrerpolicy="no-referrer"
                                 onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                        </div>
                        <div class="card-tile-info">
                            <h3><%= c.getNombreCarta() %></h3>
                            <p><%= c.getIdCarta() %> &middot; <%= c.getTipo() %></p>
                        </div>
                    </a>
                <% }
                } else { %>
                    <div class="empty-state">
                        <i class="fas fa-search"></i>
                        <p>No se encontraron cartas con los filtros seleccionados.</p>
                    </div>
                <% } %>
            </section>

            <% if (totalPaginas > 1) { %>
                <div class="contenedor-paginacion">
                    <a href="${pageContext.request.contextPath}/CartasServlet?accion=filtrar<%= queryFiltros %>&pagina=<%= paginaActual - 1 %>"
                       class="item-paginacion <%= (paginaActual <= 1) ? "disabled" : "" %>">&laquo;</a>

                    <%
                        int rango = 2;
                        for (int i = 1; i <= totalPaginas; i++) {
                            if (i == 1 || i == totalPaginas || (i >= paginaActual - rango && i <= paginaActual + rango)) {
                    %>
                        <a href="${pageContext.request.contextPath}/CartasServlet?accion=filtrar<%= queryFiltros %>&pagina=<%= i %>"
                           class="item-paginacion <%= (i == paginaActual) ? "active" : "" %>"><%= i %></a>
                    <%
                            } else if (i == paginaActual - rango - 1 || i == paginaActual + rango + 1) {
                    %>
                        <span class="puntos-suspensivos">...</span>
                    <%
                            }
                        }
                    %>

                    <a href="${pageContext.request.contextPath}/CartasServlet?accion=filtrar<%= queryFiltros %>&pagina=<%= paginaActual + 1 %>"
                       class="item-paginacion <%= (paginaActual >= totalPaginas) ? "disabled" : "" %>">&raquo;</a>
                </div>
            <% } %>
        </main>

        <jsp:include page="/components/footer.jsp" />
    </div>
</body>
</html>
