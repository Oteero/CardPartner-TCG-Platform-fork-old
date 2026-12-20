<%@page contentType="text/html" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CardPartner — Error</title>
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
            <div class="error-card">
                <i class="fas fa-exclamation-triangle"></i>
                <h1>¡Ups! Algo ha salido mal</h1>
                <p>${not empty mensajeError ? mensajeError : 'Ha ocurrido un problema al procesar tu solicitud.'}</p>
                <a href="${pageContext.request.contextPath}/InicioServlet" class="btn btn-primary btn-lg">
                    <i class="fas fa-home"></i> Volver al inicio
                </a>
            </div>
        </main>

        <jsp:include page="/components/footer.jsp" />
    </div>
</body>
</html>
