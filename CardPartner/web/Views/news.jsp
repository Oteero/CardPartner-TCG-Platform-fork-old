<%@page import="java.util.ArrayList"%>
<%@page import="java.util.List"%>
<%@page import="modelo.Articulo"%>
<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%
    List<Articulo> listaNoticias = (List<Articulo>) request.getAttribute("articulos");
    if (listaNoticias == null) {
        listaNoticias = new ArrayList<>();
    }
    Articulo noticiaPrincipal = (!listaNoticias.isEmpty()) ? listaNoticias.get(0) : null;
    Integer idArticuloTraducido = (Integer) request.getAttribute("idArticuloTraducido");
    String traduccionArticulo = (String) request.getAttribute("traduccionArticulo");
%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CardPartner — Noticias</title>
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
                    <h1>Noticias</h1>
                    <p>Últimas novedades, anuncios oficiales y lanzamientos de One Piece TCG.</p>
                </div>
            </div>

            <% if (noticiaPrincipal != null) {
                String imgRaw = (noticiaPrincipal.getPortada() != null) ? noticiaPrincipal.getPortada().trim() : "";
                String srcFinal = (!imgRaw.isEmpty() && imgRaw.toLowerCase().startsWith("http"))
                        ? "https://images.weserv.nl/?url=" + imgRaw
                        : request.getContextPath() + "/img/logo.png";
                String enlace = (noticiaPrincipal.getEnlaceExterno() != null) ? noticiaPrincipal.getEnlaceExterno() : "#";
            %>
                <a href="<%= enlace %>" class="featured-article" target="_blank" rel="noopener">
                    <img src="<%= srcFinal %>"
                         alt="<%= noticiaPrincipal.getTitulo() %>"
                         referrerpolicy="no-referrer"
                         onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                    <div class="featured-article-body">
                        <span class="badge badge-accent" style="align-self:flex-start;"><i class="fas fa-bolt"></i> Destacada</span>
                        <h3><%= noticiaPrincipal.getTitulo() %></h3>
                        <p><%= noticiaPrincipal.getDescripcion() %></p>
                    </div>
                </a>

                <div style="display:flex; justify-content:flex-end; margin-bottom:10px;">
                    <a href="${pageContext.request.contextPath}/ArticuloServlet?tipo=NOTICIA&traducir=<%= noticiaPrincipal.getIdArticulo() %>" class="ai-link">
                        <i class="fas fa-language"></i> Traducir noticia con IA
                    </a>
                </div>
                <% if (traduccionArticulo != null && idArticuloTraducido != null && idArticuloTraducido == noticiaPrincipal.getIdArticulo()) { %>
                    <div class="ai-translation-box">
                        <strong><i class="fas fa-robot"></i> Traducción IA:</strong><br>
                        <%= traduccionArticulo %>
                    </div>
                <% } %>
            <% } else { %>
                <div class="empty-state">
                    <i class="fas fa-newspaper"></i>
                    <p>No hay noticias disponibles en este momento.</p>
                </div>
            <% } %>

            <% if (listaNoticias.size() > 1) { %>
                <section class="articles-grid">
                    <% for (int i = 1; i < listaNoticias.size(); i++) {
                        Articulo n = listaNoticias.get(i);
                        String imgRawList = (n.getPortada() != null) ? n.getPortada().trim() : "";
                        String srcList = (!imgRawList.isEmpty() && imgRawList.toLowerCase().startsWith("http"))
                                ? "https://images.weserv.nl/?url=" + imgRawList
                                : request.getContextPath() + "/img/logo.png";
                        String enlaceList = (n.getEnlaceExterno() != null) ? n.getEnlaceExterno() : "#";
                    %>
                        <a href="<%= enlaceList %>" class="article-card" target="_blank" rel="noopener">
                            <img src="<%= srcList %>"
                                 alt="<%= n.getTitulo() %>"
                                 referrerpolicy="no-referrer"
                                 onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                            <div class="article-card-body">
                                <h4><%= n.getTitulo() %></h4>
                                <p><%= n.getDescripcion() %></p>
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
