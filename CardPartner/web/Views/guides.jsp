<%@page import="java.util.ArrayList"%>
<%@page import="java.util.List"%>
<%@page import="modelo.Articulo"%>
<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%
    List<Articulo> listaGuias = (List<Articulo>) request.getAttribute("articulos");
    if (listaGuias == null) {
        listaGuias = new ArrayList<>();
    }
%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CardPartner — Guías de Estrategia</title>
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
                    <h1>Guías de Estrategia</h1>
                    <p>Aprende mecánicas, matchups y consejos competitivos de la comunidad.</p>
                </div>
            </div>

            <% if (!listaGuias.isEmpty()) {
                Articulo principal = listaGuias.get(0);
                String imgPri = (principal.getPortada() != null && principal.getPortada().trim().startsWith("http"))
                        ? "https://images.weserv.nl/?url=" + principal.getPortada().trim()
                        : request.getContextPath() + "/img/logo.png";
            %>
                <a href="<%= principal.getEnlaceExterno() %>" class="featured-article" target="_blank" rel="noopener">
                    <img src="<%= imgPri %>" alt="<%= principal.getTitulo() %>" referrerpolicy="no-referrer"
                         onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                    <div class="featured-article-body">
                        <span class="badge badge-blue" style="align-self:flex-start;"><i class="fas fa-book-open"></i> Guía Destacada</span>
                        <h3><%= principal.getTitulo() %></h3>
                        <p><%= principal.getDescripcion() %></p>
                    </div>
                </a>

                <% if (listaGuias.size() > 1) { %>
                    <section class="articles-grid">
                        <% for (int i = 1; i < listaGuias.size(); i++) {
                            Articulo g = listaGuias.get(i);
                            String imgSec = (g.getPortada() != null && g.getPortada().trim().startsWith("http"))
                                    ? "https://images.weserv.nl/?url=" + g.getPortada().trim()
                                    : request.getContextPath() + "/img/logo.png";
                        %>
                            <a href="<%= g.getEnlaceExterno() %>" class="article-card" target="_blank" rel="noopener">
                                <img src="<%= imgSec %>" alt="<%= g.getTitulo() %>" referrerpolicy="no-referrer"
                                     onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                                <div class="article-card-body">
                                    <h4><%= g.getTitulo() %></h4>
                                    <p><%= g.getDescripcion() %></p>
                                </div>
                            </a>
                        <% } %>
                    </section>
                <% } %>
            <% } else { %>
                <div class="empty-state">
                    <i class="fas fa-book-open"></i>
                    <p>No hay guías disponibles en este momento.</p>
                </div>
            <% } %>
        </main>

        <jsp:include page="/components/footer.jsp" />
    </div>
</body>
</html>
