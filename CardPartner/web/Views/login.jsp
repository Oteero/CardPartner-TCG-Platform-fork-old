<%@page contentType="text/html" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CardPartner — Iniciar Sesión</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800&family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/theme.css?v=1">
</head>
<body>
    <main class="auth-page">
        <div class="auth-card">
            <header class="auth-header">
                <img src="${pageContext.request.contextPath}/img/logo.png" alt="Logo CardPartner">
                <h1>Bienvenido</h1>
                <p>Inicia sesión para continuar en CardPartner</p>
            </header>

            <% if (request.getParameter("error") != null) { %>
                <div class="alert alert-error">
                    <i class="fas fa-exclamation-circle"></i>
                    <%= request.getParameter("error").equals("google_fail") ? "Error al iniciar sesión con Google." : "Usuario o contraseña incorrectos." %>
                </div>
            <% } else if ("registro_ok".equals(request.getParameter("exito"))) { %>
                <div class="alert alert-success">
                    <i class="fas fa-check-circle"></i> Cuenta creada con éxito. Ya puedes iniciar sesión.
                </div>
            <% } %>

            <form action="${pageContext.request.contextPath}/LoginServlet" method="POST">
                <div class="input-group">
                    <i class="fas fa-user input-icon"></i>
                    <input type="text" name="email" placeholder="Usuario o Email" required>
                </div>
                <div class="input-group">
                    <i class="fas fa-lock input-icon"></i>
                    <input type="password" id="loginPass" name="password" placeholder="Contraseña" required>
                    <i class="fas fa-eye toggle-password" onclick="togglePassword('loginPass', this)"></i>
                </div>
                <label class="auth-check" for="recordar">
                    <input type="checkbox" id="recordar" name="recordar">
                    Mantener sesión iniciada
                </label>

                <button type="submit" class="btn btn-primary btn-block btn-lg">Entrar</button>

                <div class="auth-divider"><span>O</span></div>

                <script src="https://accounts.google.com/gsi/client" async defer></script>
                <div id="g_id_onload"
                     data-client_id="825568955910-g3ogkeqqj3ajurck5gd7bgfci04irrot.apps.googleusercontent.com"
                     data-context="signin"
                     data-ux_mode="popup"
                     data-callback="handleCredentialResponse"
                     data-auto_prompt="false">
                </div>
                <div class="g_id_signin"
                     data-type="standard"
                     data-shape="rectangular"
                     data-theme="filled_black"
                     data-text="continue_with"
                     data-size="large"
                     data-locale="es"
                     data-width="360"
                     data-logo_alignment="center"
                     style="display:flex; justify-content:center; margin-bottom:16px;">
                </div>

                <script>
                    function handleCredentialResponse(response) {
                        var form = document.createElement('form');
                        form.method = 'POST';
                        form.action = '${pageContext.request.contextPath}/GoogleLoginServlet';

                        var input = document.createElement('input');
                        input.type = 'hidden';
                        input.name = 'credential';
                        input.value = response.credential;

                        form.appendChild(input);
                        document.body.appendChild(form);
                        form.submit();
                    }
                </script>

                <div class="auth-footer">
                    <p style="margin-bottom:6px;"><a href="#modal-recuperar">¿Olvidaste tu contraseña?</a></p>
                    <p>¿No tienes cuenta? <a href="${pageContext.request.contextPath}/RegistroServlet">Regístrate</a></p>
                </div>
            </form>

            <a href="${pageContext.request.contextPath}/InicioServlet" class="auth-back">
                <i class="fas fa-arrow-left"></i> Volver al inicio
            </a>
        </div>
    </main>

    <div id="modal-recuperar" class="modal-overlay">
        <div class="modal-content">
            <a href="#" class="modal-close" aria-label="Cerrar">&times;</a>
            <h2><i class="fas fa-key" style="color: var(--accent-hover);"></i> Recuperar Clave</h2>
            <p class="form-hint" style="font-size:0.9rem; margin-bottom:16px;">Introduce tu correo electrónico para recibir instrucciones de recuperación.</p>
            <form>
                <div class="input-group">
                    <i class="fas fa-envelope input-icon"></i>
                    <input type="email" placeholder="Correo electrónico" required>
                </div>
                <button type="submit" class="btn btn-primary btn-block btn-lg">Enviar Enlace</button>
            </form>
        </div>
    </div>

    <script>
        function togglePassword(inputId, iconElement) {
            var input = document.getElementById(inputId);
            if (input.type === "password") {
                input.type = "text";
                iconElement.classList.remove("fa-eye");
                iconElement.classList.add("fa-eye-slash");
            } else {
                input.type = "password";
                iconElement.classList.remove("fa-eye-slash");
                iconElement.classList.add("fa-eye");
            }
        }
    </script>
</body>
</html>
