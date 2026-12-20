<%@page contentType="text/html" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CardPartner — Selecciona tu TCG</title>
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
                    <h1>Selecciona tu Juego (TCG)</h1>
                    <p>Explora el portal activo o descubre las próximas expansiones de CardPartner.</p>
                </div>
            </div>

            <section class="decks-grid">
                <a href="${pageContext.request.contextPath}/InicioServlet" class="deck-tile">
                    <div class="deck-tile-img cover-img">
                        <img src="${pageContext.request.contextPath}/img/one-Piece-Logo.jpg" alt="One Piece TCG">
                    </div>
                    <div class="deck-tile-body">
                        <span class="badge badge-emerald" style="align-self:flex-start;"><i class="fas fa-check-circle"></i> Disponible</span>
                        <h3>One Piece TCG</h3>
                        <p class="deck-tile-meta">Catálogo completo, constructor de mazos, noticias, torneos y guías.</p>
                    </div>
                </a>

                <a href="#" onclick="showToast('El portal de Magic: The Gathering estará disponible en futuras versiones.'); return false;" class="deck-tile">
                    <div class="deck-tile-img cover-img">
                        <img src="${pageContext.request.contextPath}/img/magic-The-Gathering-logo.jpg" alt="Magic The Gathering">
                    </div>
                    <div class="deck-tile-body">
                        <span class="badge badge-gold" style="align-self:flex-start;"><i class="fas fa-clock"></i> Próximamente</span>
                        <h3>Magic: The Gathering</h3>
                        <p class="deck-tile-meta">Próxima integración con catálogo de cartas y formatos Commander/Standard.</p>
                    </div>
                </a>

                <a href="#" onclick="showToast('El portal de Yu-Gi-Oh! estará disponible en futuras versiones.'); return false;" class="deck-tile">
                    <div class="deck-tile-img cover-img">
                        <img src="${pageContext.request.contextPath}/img/yu-Gi-Oh-logo.jpg" alt="Yu-Gi-Oh!">
                    </div>
                    <div class="deck-tile-body">
                        <span class="badge badge-gold" style="align-self:flex-start;"><i class="fas fa-clock"></i> Próximamente</span>
                        <h3>Yu-Gi-Oh!</h3>
                        <p class="deck-tile-meta">Próxima integración con arquetipos, banlist y constructor de mazos.</p>
                    </div>
                </a>
            </section>
        </main>

        <jsp:include page="/components/footer.jsp" />
    </div>

    <div id="cp-toast" class="cp-toast" role="status" aria-live="polite">
        <i class="fas fa-info-circle" style="color: var(--accent-hover);"></i>
        <span id="cp-toast-text"></span>
    </div>
    <script>
        var toastTimer;
        function showToast(text) {
            var toast = document.getElementById('cp-toast');
            document.getElementById('cp-toast-text').textContent = text;
            toast.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(function () {
                toast.classList.remove('show');
            }, 3500);
        }
    </script>
</body>
</html>
