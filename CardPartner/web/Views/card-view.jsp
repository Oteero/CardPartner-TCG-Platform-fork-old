<%@page import="modelo.Usuario"%>
<%@page import="modelo.Carta"%>
<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%
    Carta cartaActual = (Carta) request.getAttribute("cartaParaLaVista");
    Usuario usuarioLogueado = (Usuario) session.getAttribute("usuarioActivo");

    if (cartaActual == null) {
        request.setAttribute("mensajeError", "Debes acceder al detalle de una carta desde el catálogo.");
        request.getRequestDispatcher("/Views/error.jsp").forward(request, response);
        return;
    }

    String imgRaw = cartaActual.getImagen();
    String srcFinal = (imgRaw != null && imgRaw.toLowerCase().trim().startsWith("http"))
            ? "https://images.weserv.nl/?url=" + imgRaw.trim()
            : request.getContextPath() + "/img/logo.png";

    String atributo = (cartaActual.getAtributoCarta() != null) ? cartaActual.getAtributoCarta() : "-";
    double precioActual = cartaActual.getPrecio();
    String textoPrecio = (precioActual > 0) ? "$" + String.format("%.2f", precioActual) : "No disponible";
    boolean enWishlist = (request.getAttribute("enWishlist") != null) ? (Boolean) request.getAttribute("enWishlist") : false;
%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CardPartner — <%= cartaActual.getNombreCarta() %></title>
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
            <% if ("wishlist_ok".equals(request.getParameter("exito"))) { %>
                <div class="alert alert-success"><i class="fas fa-check-circle"></i> ¡Carta añadida a tu Wishlist!</div>
            <% } else if ("ya_existe".equals(request.getParameter("error"))) { %>
                <div class="alert alert-warning"><i class="fas fa-exclamation-triangle"></i> Esta carta ya estaba en tus deseados.</div>
            <% } else if ("wishlist_quitada".equals(request.getParameter("exito"))) { %>
                <div class="alert alert-info"><i class="fas fa-info-circle"></i> Carta eliminada de tus deseados.</div>
            <% } %>

            <div class="card-detail-layout">
                <div class="card-detail-art">
                    <img src="<%= srcFinal %>"
                         alt="<%= cartaActual.getNombreCarta() %>"
                         referrerpolicy="no-referrer"
                         onerror="this.onerror=null; this.src='${pageContext.request.contextPath}/img/logo.png';">
                </div>

                <div class="card-detail-info">
                    <div>
                        <span class="badge badge-accent" style="margin-bottom:10px;"><%= cartaActual.getIdCarta() %></span>
                        <h1 class="titulo-seccion"><%= cartaActual.getNombreCarta() %></h1>
                    </div>

                    <div class="panel-card">
                        <div class="section-heading">
                            <h3><i class="fas fa-info-circle"></i> Información Técnica</h3>
                        </div>
                        <div class="stat-grid">
                            <div class="stat-box">
                                <div class="label">Color</div>
                                <div class="value"><span class="badge badge-accent"><%= cartaActual.getColor() %></span></div>
                            </div>
                            <div class="stat-box">
                                <div class="label">Tipo</div>
                                <div class="value"><span class="badge badge-blue"><%= cartaActual.getTipo() %></span></div>
                            </div>
                            <div class="stat-box">
                                <div class="label">Coste</div>
                                <div class="value"><%= cartaActual.getCoste() %></div>
                            </div>
                            <div class="stat-box">
                                <div class="label">Poder</div>
                                <div class="value"><%= cartaActual.getPoder() %></div>
                            </div>
                            <div class="stat-box">
                                <div class="label">Atributo</div>
                                <div class="value"><%= atributo %></div>
                            </div>
                        </div>
                    </div>

                    <div class="panel-card">
                        <div class="section-heading">
                            <h3><i class="fas fa-tag"></i> Precio de Mercado (OPTCG API)</h3>
                        </div>
                        <div class="price-highlight"><%= textoPrecio %></div>

                        <% if (usuarioLogueado != null) {
                            if (enWishlist) { %>
                                <form action="${pageContext.request.contextPath}/WishlistServlet" method="POST" style="margin-bottom:12px;">
                                    <input type="hidden" name="accion" value="quitar">
                                    <input type="hidden" name="idCarta" value="<%= cartaActual.getIdCarta() %>">
                                    <button type="submit" class="btn btn-danger btn-block btn-lg">
                                        <i class="fas fa-heart-broken"></i> Quitar de Deseados
                                    </button>
                                </form>
                            <% } else { %>
                                <form action="${pageContext.request.contextPath}/WishlistServlet" method="POST" style="margin-bottom:12px;">
                                    <input type="hidden" name="accion" value="añadir">
                                    <input type="hidden" name="idCarta" value="<%= cartaActual.getIdCarta() %>">
                                    <button type="submit" class="btn btn-primary btn-block btn-lg">
                                        <i class="fas fa-heart"></i> Añadir a Deseados
                                    </button>
                                </form>
                            <% }
                        } else { %>
                            <div class="alert alert-info" style="margin-bottom:12px;">
                                <i class="fas fa-lock"></i>
                                <span><a href="${pageContext.request.contextPath}/LoginServlet" style="color: var(--text-primary); font-weight:700; text-decoration:underline;">Inicia sesión</a> para añadir esta carta a tu Wishlist.</span>
                            </div>
                        <% } %>

                        <div class="detail-actions-row">
                            <a href="${pageContext.request.contextPath}/CatalogoMazosServlet?accion=listar&tipo_mazo=oficial" class="btn btn-secondary">
                                <i class="fas fa-layer-group"></i> Ver Mazos META
                            </a>
                            <a href="https://www.cardmarket.com/es/OnePiece/Products/Search?searchString=<%= cartaActual.getIdCarta().split("_")[0] %>" target="_blank" rel="noopener" class="btn btn-success">
                                <i class="fas fa-shopping-cart"></i> Comprar en CardMarket
                            </a>
                        </div>
                    </div>

                    <div style="display:flex; flex-wrap:wrap; gap:12px; justify-content:space-between; align-items:center;">
                        <a href="${pageContext.request.contextPath}/CartasServlet?accion=listar" class="btn btn-ghost btn-sm">
                            <i class="fas fa-arrow-left"></i> Volver al catálogo
                        </a>
                        <a href="https://asia-en.onepiece-cardgame.com/" target="_blank" rel="noopener" class="ai-link">
                            <i class="fas fa-external-link-alt"></i> Sitio oficial One Piece Card Game
                        </a>
                    </div>
                </div>
            </div>
        </main>

        <jsp:include page="/components/footer.jsp" />
    </div>
</body>
</html>
