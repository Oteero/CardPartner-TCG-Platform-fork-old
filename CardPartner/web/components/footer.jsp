<%@page contentType="text/html" pageEncoding="UTF-8"%>
<footer class="site-footer">
    <div class="footer-inner">
        <div>
            <strong style="color: var(--text-primary); font-family: var(--font-display);">Card<span style="color: var(--accent-hover);">Partner</span></strong>
            &mdash; Plataforma TCG todo en uno (One Piece TCG).
        </div>
        <div class="footer-links">
            <a href="${pageContext.request.contextPath}/InicioServlet">Inicio</a>
            <a href="${pageContext.request.contextPath}/CartasServlet?accion=listar">Cartas</a>
            <a href="${pageContext.request.contextPath}/CatalogoMazosServlet?accion=listar&tipo_mazo=comunidad">Mazos</a>
            <a href="${pageContext.request.contextPath}/ArticuloServlet?tipo=NOTICIA">Noticias</a>
            <a href="${pageContext.request.contextPath}/ArticuloServlet?tipo=GUIA">Guías</a>
        </div>
    </div>
</footer>
