<%@page import="java.util.List"%>
<%@page import="modelo.Mazo"%>
<%@page import="modelo.Carta"%>
<%@page import="modelo.ContieneCarta"%>
<%@page import="modelo.Comentario"%>
<%@page import="modelo.Valoracion"%>
<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%
    Mazo mazoActual = (Mazo) request.getAttribute("mazoParaLaVista");
    List<ContieneCarta> listaCartas = (List<ContieneCarta>) request.getAttribute("cartasDelMazo");
    modelo.Usuario usuarioLogueado = (modelo.Usuario) session.getAttribute("usuarioActivo");
    boolean esMiMazo = (usuarioLogueado != null && mazoActual != null && mazoActual.getIdUsuarioCreador() == usuarioLogueado.getIdUsuario());
    String traduccionMazo = (String) request.getAttribute("traduccionMazo");
    Integer idComentarioTraducido = (Integer) request.getAttribute("idComentarioTraducido");
    String traduccionComentario = (String) request.getAttribute("traduccionComentario");

    if (mazoActual == null) {
        request.setAttribute("mensajeError", "Debes acceder al detalle de un mazo desde el catálogo.");
        request.getRequestDispatcher("/Views/error.jsp").forward(request, response);
        return;
    }

    Carta liderActual = mazoActual.getCartaLider();
    String imgLiderRaw = (liderActual != null && liderActual.getImagen() != null) ? liderActual.getImagen().trim() : "";
    String srcFinal;
    if (!imgLiderRaw.isEmpty() && imgLiderRaw.toLowerCase().startsWith("http")) {
        srcFinal = "https://images.weserv.nl/?url=" + imgLiderRaw;
    } else if (imgLiderRaw.isEmpty()) {
        srcFinal = request.getContextPath() + "/img/logo.png";
    } else {
        srcFinal = request.getContextPath() + imgLiderRaw;
    }
    String nombreLider = (liderActual != null) ? liderActual.getNombreCarta() : "Desconocido";

    List<Comentario> comentarios = (List<Comentario>) request.getAttribute("comentariosMazo");
    Double notaMedia = (Double) request.getAttribute("notaMedia");
    Integer totalVotos = (Integer) request.getAttribute("totalVotos");
    Valoracion miVoto = (Valoracion) request.getAttribute("miVoto");
    if (notaMedia == null) notaMedia = 0.0;
    if (totalVotos == null) totalVotos = 0;
%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="referrer" content="no-referrer">
    <title>CardPartner — <%= mazoActual.getNombreMazo() %></title>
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
            <section class="deck-hero">
                <div class="deck-hero-leader">
                    <img src="<%= srcFinal %>" alt="Líder: <%= nombreLider %>"
                         onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                    <p><strong><%= nombreLider %></strong> (<%= mazoActual.getIdCartaLider() %>)</p>
                </div>

                <div class="deck-hero-info">
                    <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                        <span class="badge <%= mazoActual.isEsPublico() ? "badge-emerald" : "badge-accent" %>">
                            <%= mazoActual.isEsPublico() ? "Público" : "Privado" %>
                        </span>
                        <% if (liderActual != null && liderActual.getColor() != null) { %>
                            <span class="badge badge-blue"><%= liderActual.getColor() %></span>
                        <% } %>
                    </div>
                    <h1><%= mazoActual.getNombreMazo() %></h1>
                    <p class="deck-hero-desc"><%= (mazoActual.getDescripcion() != null) ? mazoActual.getDescripcion() : "" %></p>

                    <a href="${pageContext.request.contextPath}/CatalogoMazosServlet?accion=detalle&id=<%= mazoActual.getIdMazo() %>&traducirMazo=true" class="ai-link">
                        <i class="fas fa-language"></i> Traducir estrategia al inglés (IA)
                    </a>
                    <% if (traduccionMazo != null) { %>
                        <div class="ai-translation-box">
                            <strong><i class="fas fa-robot"></i> Traducción IA:</strong><br>
                            <%= traduccionMazo %>
                        </div>
                    <% } %>

                    <div class="rating-bar">
                        <div class="rating-score">
                            <span class="stars"><i class="fas fa-star"></i> <%= String.format("%.1f", notaMedia) %></span>
                            <span style="color: var(--text-muted); font-size:0.86rem;">(<%= totalVotos %> votos)</span>
                        </div>
                        <% if (usuarioLogueado != null) { %>
                            <form action="${pageContext.request.contextPath}/ValoracionServlet" method="POST" class="rating-form">
                                <input type="hidden" name="idMazo" value="<%= mazoActual.getIdMazo() %>">
                                <select name="puntuacion" class="select" required>
                                    <option value="" disabled <%= (miVoto == null) ? "selected" : "" %>>Valora...</option>
                                    <option value="5" <%= (miVoto != null && miVoto.getPuntuacion() == 5.0) ? "selected" : "" %>>5 - ¡Increíble!</option>
                                    <option value="4" <%= (miVoto != null && miVoto.getPuntuacion() == 4.0) ? "selected" : "" %>>4 - Muy bueno</option>
                                    <option value="3" <%= (miVoto != null && miVoto.getPuntuacion() == 3.0) ? "selected" : "" %>>3 - Normal</option>
                                    <option value="2" <%= (miVoto != null && miVoto.getPuntuacion() == 2.0) ? "selected" : "" %>>2 - Flojo</option>
                                    <option value="1" <%= (miVoto != null && miVoto.getPuntuacion() == 1.0) ? "selected" : "" %>>1 - Malo</option>
                                </select>
                                <button type="submit" class="btn btn-primary btn-sm">Votar</button>
                            </form>
                        <% } %>
                    </div>

                    <div class="detail-actions-row">
                        <a href="${pageContext.request.contextPath}/UsuarioServlet?accion=guardar_favorito&id=<%= mazoActual.getIdMazo() %>" class="btn btn-primary">
                            <i class="fas fa-heart"></i> Guardar
                        </a>
                        <% if (esMiMazo) { %>
                            <a href="${pageContext.request.contextPath}/DeckBuilderServlet?accion=editar&id=<%= mazoActual.getIdMazo() %>" class="btn btn-secondary">
                                <i class="fas fa-edit"></i> Editar
                            </a>
                            <a href="${pageContext.request.contextPath}/DeckBuilderServlet?accion=copiar&id=<%= mazoActual.getIdMazo() %>" class="btn btn-secondary">
                                <i class="fas fa-copy"></i> Duplicar
                            </a>
                        <% } else { %>
                            <a href="${pageContext.request.contextPath}/DeckBuilderServlet?accion=copiar&id=<%= mazoActual.getIdMazo() %>" class="btn btn-secondary">
                                <i class="fas fa-copy"></i> Copiar Mazo
                            </a>
                        <% } %>
                        <a href="https://www.cardmarket.com/es/OnePiece" target="_blank" rel="noopener" class="btn btn-success">
                            <i class="fas fa-shopping-cart"></i> Comprar Cartas
                        </a>
                    </div>
                </div>
            </section>

            <div class="section-heading">
                <h2><i class="fas fa-clone"></i> Lista de Cartas</h2>
            </div>
            <section class="deck-cards-grid">
                <% if (listaCartas != null && !listaCartas.isEmpty()) {
                    for (ContieneCarta cc : listaCartas) {
                        Carta c = cc.getCarta();
                        if (c.getIdCarta().equals(mazoActual.getIdCartaLider())) continue;
                        String imgCartaRaw = (c.getImagen() != null) ? c.getImagen().trim() : "";
                        String srcCarta = (!imgCartaRaw.isEmpty() && imgCartaRaw.toLowerCase().startsWith("http"))
                                ? "https://images.weserv.nl/?url=" + imgCartaRaw
                                : request.getContextPath() + (imgCartaRaw.isEmpty() ? "/img/logo.png" : imgCartaRaw);
                %>
                    <a href="${pageContext.request.contextPath}/CartasServlet?accion=detalle&id=<%= c.getIdCarta() %>" class="deck-card-slot" title="<%= c.getNombreCarta() %>">
                        <img src="<%= srcCarta %>" alt="<%= c.getNombreCarta() %>" loading="lazy"
                             onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                        <span class="qty-badge">x<%= cc.getCantidad() %></span>
                    </a>
                <% }
                } else { %>
                    <div class="empty-state">
                        <i class="fas fa-clone"></i>
                        <p>No hay cartas registradas en este mazo.</p>
                    </div>
                <% } %>
            </section>

            <section class="comments-section">
                <div class="section-heading">
                    <h2><i class="fas fa-comments"></i> Comentarios (<%= (comentarios != null) ? comentarios.size() : 0 %>)</h2>
                </div>

                <% if (usuarioLogueado != null) { %>
                    <form action="${pageContext.request.contextPath}/ComentarioServlet" method="POST" style="margin-bottom: 12px;">
                        <input type="hidden" name="accion" value="crear">
                        <input type="hidden" name="idMazo" value="<%= mazoActual.getIdMazo() %>">
                        <div class="form-group">
                            <textarea name="contenido" class="textarea" required placeholder="¿Qué opinas de este mazo? Comparte tu análisis..."></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-paper-plane"></i> Publicar Comentario
                        </button>
                    </form>
                <% } else { %>
                    <div class="alert alert-info">
                        <i class="fas fa-lock"></i>
                        <span><a href="${pageContext.request.contextPath}/LoginServlet" style="color: var(--text-primary); font-weight:700; text-decoration:underline;">Inicia sesión</a> para dejar un comentario.</span>
                    </div>
                <% } %>

                <div class="comment-list">
                    <% if (comentarios != null && !comentarios.isEmpty()) {
                        for (Comentario c : comentarios) {
                            String fechaLimpia = (c.getFechaCreacion() != null) ? c.getFechaCreacion().toString().substring(0, 16) : "";
                    %>
                        <article class="comment-item">
                            <div class="comment-header">
                                <img src="${pageContext.request.contextPath}/AvatarServlet?id=<%= c.getUsuarioAutor().getIdUsuario() %>"
                                     alt="Avatar de <%= c.getUsuarioAutor().getApodoUsuario() %>"
                                     class="comment-avatar"
                                     onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/default-avatar.png';">
                                <strong class="comment-author"><%= c.getUsuarioAutor().getApodoUsuario() %></strong>
                                <span class="comment-date"><%= fechaLimpia %></span>
                            </div>
                            <p class="comment-text"><%= c.getContenido() %></p>

                            <div class="comment-actions">
                                <a href="${pageContext.request.contextPath}/CatalogoMazosServlet?accion=detalle&id=<%= mazoActual.getIdMazo() %>&traducirCom=<%= c.getIdComentario() %>" class="ai-link">
                                    <i class="fas fa-language"></i> Traducir con IA
                                </a>

                                <% if (usuarioLogueado != null && usuarioLogueado.getIdUsuario() == c.getUsuarioAutor().getIdUsuario()) { %>
                                    <form action="${pageContext.request.contextPath}/ComentarioServlet" method="POST" onsubmit="return confirm('¿Seguro que quieres borrar tu comentario?');">
                                        <input type="hidden" name="accion" value="borrar">
                                        <input type="hidden" name="idMazo" value="<%= mazoActual.getIdMazo() %>">
                                        <input type="hidden" name="idComentario" value="<%= c.getIdComentario() %>">
                                        <button type="submit" class="btn btn-danger btn-sm">
                                            <i class="fas fa-trash"></i> Eliminar
                                        </button>
                                    </form>
                                <% } %>
                            </div>

                            <% if (traduccionComentario != null && idComentarioTraducido != null && idComentarioTraducido == c.getIdComentario()) { %>
                                <div class="ai-translation-box">
                                    <strong><i class="fas fa-robot"></i> Traducción IA:</strong><br>
                                    <%= traduccionComentario %>
                                </div>
                            <% } %>
                        </article>
                    <% }
                    } else { %>
                        <div class="empty-state">
                            <i class="fas fa-comment-slash"></i>
                            <p>Aún no hay comentarios. ¡Sé el primero en opinar!</p>
                        </div>
                    <% } %>
                </div>
            </section>
        </main>

        <jsp:include page="/components/footer.jsp" />
    </div>
</body>
</html>
