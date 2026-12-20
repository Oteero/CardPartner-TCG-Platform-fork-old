<%@page import="java.util.ArrayList"%>
<%@page import="java.util.List"%>
<%@page import="modelo.Mazo"%>
<%@page import="modelo.Carta"%>
<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%
    List<Mazo> listaMazos = (List<Mazo>) request.getAttribute("listaMazosComunidad");
    if (listaMazos == null) {
        listaMazos = new ArrayList<>();
    }
    String nombreBuscado = (request.getParameter("nombre") != null) ? request.getParameter("nombre") : "";
    String colorSel = (request.getAttribute("colorSeleccionado") != null) ? (String) request.getAttribute("colorSeleccionado") : "";
%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CardPartner — Mazos de la Comunidad</title>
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
                    <h1>Mazos de la Comunidad</h1>
                    <p>Descubre estrategias creadas, valoradas y compartidas por otros jugadores.</p>
                </div>
                <a href="${pageContext.request.contextPath}/DeckBuilderServlet" class="btn btn-primary">
                    <i class="fas fa-plus"></i> Crear Mazo
                </a>
            </div>

            <div class="filter-bar">
                <form action="${pageContext.request.contextPath}/CatalogoMazosServlet" method="GET" class="filter-row">
                    <input type="hidden" name="accion" value="listar">
                    <input type="hidden" name="tipo_mazo" value="comunidad">
                    <input type="text" name="nombre" class="input input-grow" placeholder="Buscar por nombre del mazo o líder..." value="<%= nombreBuscado %>">
                    <select name="color" class="select" aria-label="Filtrar por color">
                        <option value="">Todos los colores</option>
                        <option value="Rojo" <%= "Rojo".equalsIgnoreCase(colorSel) ? "selected" : "" %>>Rojo</option>
                        <option value="Verde" <%= "Verde".equalsIgnoreCase(colorSel) ? "selected" : "" %>>Verde</option>
                        <option value="Azul" <%= "Azul".equalsIgnoreCase(colorSel) ? "selected" : "" %>>Azul</option>
                        <option value="Amarillo" <%= "Amarillo".equalsIgnoreCase(colorSel) ? "selected" : "" %>>Amarillo</option>
                        <option value="Morado" <%= "Morado".equalsIgnoreCase(colorSel) ? "selected" : "" %>>Morado</option>
                        <option value="Negro" <%= "Negro".equalsIgnoreCase(colorSel) ? "selected" : "" %>>Negro</option>
                    </select>
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-search"></i> Buscar
                    </button>
                </form>
            </div>

            <section class="decks-grid">
                <% if (!listaMazos.isEmpty()) {
                    for (Mazo m : listaMazos) {
                        Carta lider = m.getCartaLider();
                        String imgRaw = (lider != null && lider.getImagen() != null) ? lider.getImagen().trim() : "";
                        String srcFinal;
                        if (!imgRaw.isEmpty() && imgRaw.toLowerCase().startsWith("http")) {
                            srcFinal = "https://images.weserv.nl/?url=" + imgRaw;
                        } else if (imgRaw.isEmpty()) {
                            srcFinal = request.getContextPath() + "/img/logo.png";
                        } else {
                            srcFinal = request.getContextPath() + "/img/" + imgRaw;
                        }
                        String nombreLider = (lider != null) ? lider.getNombreCarta() : "Desconocido";
                        String colorLider = (lider != null && lider.getColor() != null) ? lider.getColor() : "Varios";
                %>
                    <a href="${pageContext.request.contextPath}/CatalogoMazosServlet?accion=detalle&id=<%= m.getIdMazo() %>" class="deck-tile">
                        <div class="deck-tile-img">
                            <img src="<%= srcFinal %>" alt="Líder: <%= nombreLider %>" loading="lazy" referrerpolicy="no-referrer"
                                 onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                        </div>
                        <div class="deck-tile-body">
                            <span class="badge badge-accent" style="align-self:flex-start;"><%= colorLider %></span>
                            <h3><%= m.getNombreMazo() %></h3>
                            <p class="deck-tile-meta"><strong>Líder:</strong> <%= nombreLider %></p>
                            <p class="deck-tile-meta"><strong>Creador:</strong> Usuario #<%= m.getIdUsuarioCreador() %></p>
                            <% if (m.getDescripcion() != null && !m.getDescripcion().isEmpty()) { %>
                                <p class="deck-tile-desc"><%= m.getDescripcion() %></p>
                            <% } %>
                        </div>
                    </a>
                <% }
                } else { %>
                    <div class="empty-state">
                        <i class="fas fa-layer-group"></i>
                        <p>No se han encontrado mazos con esos criterios.</p>
                    </div>
                <% } %>
            </section>
        </main>

        <jsp:include page="/components/footer.jsp" />
    </div>
</body>
</html>
