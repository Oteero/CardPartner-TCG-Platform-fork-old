<%@page import="java.util.List"%>
<%@page import="modelo.Mazo"%>
<%@page import="modelo.Carta"%>
<%@page import="modelo.Articulo"%>
<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%
    List<Mazo> mazosRecomendados = (List<Mazo>) request.getAttribute("mazosRecomendados");
    List<Articulo> guiasRecomendadas = (List<Articulo>) request.getAttribute("guiasRecomendadas");
    Articulo guiaPrincipal = (guiasRecomendadas != null && !guiasRecomendadas.isEmpty()) ? guiasRecomendadas.get(0) : null;
%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CardPartner — Inicio</title>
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
            <section class="hero-banner">
                <img src="${pageContext.request.contextPath}/img/Simulador.jpg" alt="One Piece TCG Simulator">
                <div class="hero-overlay">
                    <span class="badge badge-accent"><i class="fas fa-fire"></i> One Piece TCG</span>
                    <h1>Construye, explora y domina el meta</h1>
                    <p>Catálogo actualizado con miles de cartas, constructor de mazos con reglas automáticas, comunidad y traducciones con IA en un solo lugar.</p>
                    <div class="hero-actions">
                        <a href="${pageContext.request.contextPath}/DeckBuilderServlet" class="btn btn-primary btn-lg">
                            <i class="fas fa-hammer"></i> Crear Mazo
                        </a>
                        <a href="${pageContext.request.contextPath}/CartasServlet?accion=listar" class="btn btn-secondary btn-lg">
                            <i class="fas fa-clone"></i> Explorar Cartas
                        </a>
                        <a href="https://optcgsim.com/" target="_blank" rel="noopener" class="btn btn-ghost btn-lg">
                            <i class="fas fa-external-link-alt"></i> Simulador
                        </a>
                    </div>
                </div>
            </section>

            <div class="home-grid">
                <section class="panel-card">
                    <div class="section-heading">
                        <h2><i class="fas fa-book-open"></i> Última Guía</h2>
                        <a href="${pageContext.request.contextPath}/ArticuloServlet?tipo=GUIA" class="btn btn-ghost btn-sm">Ver todas</a>
                    </div>
                    <% if (guiaPrincipal != null) {
                        String imgRawGuia = (guiaPrincipal.getPortada() != null) ? guiaPrincipal.getPortada().trim() : "";
                        String srcGuia;
                        if (!imgRawGuia.isEmpty() && imgRawGuia.toLowerCase().startsWith("http")) {
                            srcGuia = "https://images.weserv.nl/?url=" + imgRawGuia;
                        } else {
                            srcGuia = request.getContextPath() + (imgRawGuia.isEmpty() ? "/img/tutorial.jpg" : imgRawGuia);
                        }
                    %>
                        <a href="<%= guiaPrincipal.getEnlaceExterno() %>" class="featured-guide-card" target="_blank" rel="noopener">
                            <img src="<%= srcGuia %>" alt="<%= guiaPrincipal.getTitulo() %>" referrerpolicy="no-referrer"
                                 onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/tutorial.jpg';">
                            <div class="guide-caption"><%= guiaPrincipal.getTitulo() %></div>
                        </a>
                    <% } else { %>
                        <a href="${pageContext.request.contextPath}/ArticuloServlet?tipo=GUIA" class="featured-guide-card">
                            <img src="${pageContext.request.contextPath}/img/tutorial.jpg" alt="Guía de introducción">
                            <div class="guide-caption">Introducción al Juego</div>
                        </a>
                    <% } %>
                </section>

                <section class="panel-card">
                    <div class="section-heading">
                        <h2><i class="fas fa-layer-group"></i> Nuevos Mazos de la Comunidad</h2>
                        <a href="${pageContext.request.contextPath}/CatalogoMazosServlet?accion=listar&tipo_mazo=comunidad" class="btn btn-ghost btn-sm">Ver todos</a>
                    </div>
                    <div class="mini-decks-grid">
                        <% if (mazosRecomendados != null && !mazosRecomendados.isEmpty()) {
                            for (Mazo m : mazosRecomendados) {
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
                        %>
                            <a href="${pageContext.request.contextPath}/CatalogoMazosServlet?accion=detalle&id=<%= m.getIdMazo() %>" class="mini-deck-card">
                                <div class="thumb">
                                    <img src="<%= srcFinal %>" alt="Líder: <%= nombreLider %>" loading="lazy" referrerpolicy="no-referrer"
                                         onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                                </div>
                                <span><%= m.getNombreMazo() %></span>
                            </a>
                        <% }
                        } else { %>
                            <div class="empty-state">
                                <i class="fas fa-layer-group"></i>
                                <p>No hay mazos recientes publicados.</p>
                            </div>
                        <% } %>
                    </div>
                </section>
            </div>
        </main>

        <jsp:include page="/components/footer.jsp" />
    </div>
</body>
</html>
