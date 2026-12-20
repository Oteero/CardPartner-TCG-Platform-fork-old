<%@page import="java.util.ArrayList"%>
<%@page import="java.util.List"%>
<%@page import="modelo.Articulo"%>
<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%
    List<Articulo> listaTorneos = (List<Articulo>) request.getAttribute("articulos");
    if (listaTorneos == null) {
        listaTorneos = new ArrayList<>();
    }
    Articulo torneoPrincipal = (!listaTorneos.isEmpty()) ? listaTorneos.get(0) : null;
%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CardPartner — Torneos</title>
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
                    <h1>Torneos</h1>
                    <p>Eventos competitivos, regionales y circuitos oficiales de One Piece TCG.</p>
                </div>
            </div>

            <% if (torneoPrincipal != null) {
                String imgRaw = (torneoPrincipal.getPortada() != null) ? torneoPrincipal.getPortada().trim() : "";
                String srcFinal = (!imgRaw.isEmpty() && imgRaw.toLowerCase().startsWith("http"))
                        ? "https://images.weserv.nl/?url=" + imgRaw
                        : request.getContextPath() + (imgRaw.isEmpty() ? "/img/logo.png" : imgRaw);
                String enlace = (torneoPrincipal.getEnlaceExterno() != null) ? torneoPrincipal.getEnlaceExterno() : "#";
            %>
                <a href="<%= enlace %>" class="featured-article" target="_blank" rel="noopener">
                    <img src="<%= srcFinal %>"
                         alt="<%= torneoPrincipal.getTitulo() %>"
                         referrerpolicy="no-referrer"
                         onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                    <div class="featured-article-body">
                        <span class="badge badge-gold" style="align-self:flex-start;"><i class="fas fa-trophy"></i> Torneo Principal</span>
                        <h3><%= torneoPrincipal.getTitulo() %></h3>
                        <p><%= torneoPrincipal.getDescripcion() %></p>
                    </div>
                </a>
            <% } else { %>
                <div class="empty-state">
                    <i class="fas fa-trophy"></i>
                    <p>No hay torneos anunciados en este momento.</p>
                </div>
            <% } %>

            <% if (listaTorneos.size() > 1) { %>
                <section class="articles-grid">
                    <% for (int i = 1; i < listaTorneos.size(); i++) {
                        Articulo t = listaTorneos.get(i);
                        String imgRawList = (t.getPortada() != null) ? t.getPortada().trim() : "";
                        String srcList = (!imgRawList.isEmpty() && imgRawList.toLowerCase().startsWith("http"))
                                ? "https://images.weserv.nl/?url=" + imgRawList
                                : request.getContextPath() + (imgRawList.isEmpty() ? "/img/logo.png" : imgRawList);
                        String enlaceList = (t.getEnlaceExterno() != null) ? t.getEnlaceExterno() : "#";
                    %>
                        <a href="<%= enlaceList %>" class="article-card" target="_blank" rel="noopener">
                            <img src="<%= srcList %>"
                                 alt="<%= t.getTitulo() %>"
                                 referrerpolicy="no-referrer"
                                 onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                            <div class="article-card-body">
                                <h4><%= t.getTitulo() %></h4>
                                <p><%= t.getDescripcion() %></p>
                            </div>
                        </a>
                    <% } %>
                </section>
            <% } %>
        </main>

        <jsp:include page="/components/footer.jsp" />
    </div>
</body>
</html>
