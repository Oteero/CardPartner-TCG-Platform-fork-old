<%@page import="java.util.ArrayList"%>
<%@page import="java.util.List"%>
<%@page import="modelo.Mazo"%>
<%@page import="modelo.Carta"%>
<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%
    List<Mazo> listaMeta = (List<Mazo>) request.getAttribute("listaMazosComunidad");
    if (listaMeta == null) {
        listaMeta = new ArrayList<>();
    }
    String nombreBuscado = (request.getParameter("nombre") != null) ? request.getParameter("nombre") : "";
    String colorSel = (request.getAttribute("colorSeleccionado") != null) ? (String) request.getAttribute("colorSeleccionado") : "";
%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="referrer" content="no-referrer">
    <title>CardPartner — Mazos META</title>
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
                    <h1>Mazos META</h1>
                    <p>Los arquetipos más competitivos y con mejor rendimiento del formato oficial.</p>
                </div>
            </div>

            <div class="filter-bar">
                <form action="${pageContext.request.contextPath}/CatalogoMazosServlet" method="GET" class="filter-row">
                    <input type="hidden" name="accion" value="listar">
                    <input type="hidden" name="tipo_mazo" value="oficial">
                    <input type="text" name="nombre" class="input input-grow" placeholder="Buscar mazo oficial..." value="<%= nombreBuscado %>">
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
                <% if (!listaMeta.isEmpty()) {
                    for (Mazo m : listaMeta) {
                        Carta lider = m.getCartaLider();
                        String imgRaw = (lider != null && lider.getImagen() != null) ? lider.getImagen().trim() : "";
                        String srcFinal = (!imgRaw.isEmpty() && imgRaw.toLowerCase().startsWith("http"))
                                ? "https://images.weserv.nl/?url=" + imgRaw
                                : request.getContextPath() + (imgRaw.isEmpty() ? "/img/logo.png" : "/img/" + imgRaw);
                        String colorLider = (lider != null && lider.getColor() != null) ? lider.getColor() : "Varios";
                        String nombreLider = (lider != null) ? lider.getNombreCarta() : "Desconocido";
                %>
                    <a href="${pageContext.request.contextPath}/CatalogoMazosServlet?accion=detalle&id=<%= m.getIdMazo() %>" class="deck-tile">
                        <div class="deck-tile-img">
                            <img src="<%= srcFinal %>" alt="Líder: <%= nombreLider %>" loading="lazy"
                                 onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                        </div>
                        <div class="deck-tile-body">
                            <span class="badge badge-gold" style="align-self:flex-start;">
                                <i class="fas fa-crown"></i>
                                <%= (m.getWinrate() > 0) ? "Winrate: " + m.getWinrate() + "%" : "Top Tier" %>
                            </span>
                            <h3><%= m.getNombreMazo() %></h3>
                            <p class="deck-tile-meta"><strong>Líder:</strong> <%= nombreLider %></p>
                            <p class="deck-tile-meta"><strong>Colores:</strong> <%= colorLider %></p>
                        </div>
                    </a>
                <% }
                } else { %>
                    <div class="empty-state">
                        <i class="fas fa-crown"></i>
                        <p>No hay mazos competitivos registrados actualmente.</p>
                    </div>
                <% } %>
            </section>
        </main>

        <jsp:include page="/components/footer.jsp" />
    </div>
</body>
</html>
