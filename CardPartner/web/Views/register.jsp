<%@page contentType="text/html" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CardPartner — Crear Cuenta</title>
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
                <h1>Crear Cuenta</h1>
                <p>Únete a la comunidad de CardPartner</p>
            </header>

            <%
                String error = request.getParameter("error");
                if (error != null) {
                    String mensaje = "No se pudo completar el registro.";
                    if ("passwords".equals(error)) mensaje = "Las contraseñas no coinciden.";
                    else if ("emailexiste".equals(error)) mensaje = "Ese correo electrónico ya está registrado.";
                    else if ("campos_vacios".equals(error)) mensaje = "Por favor, completa todos los campos obligatorios.";
                    else if ("db".equals(error)) mensaje = "Error interno del servidor. Inténtalo más tarde.";
                    else if ("google_fail".equals(error)) mensaje = "Error al conectar con Google.";
            %>
                <div class="alert alert-error">
                    <i class="fas fa-exclamation-circle"></i> <%= mensaje %>
                </div>
            <% } %>

            <form id="form-registro" action="${pageContext.request.contextPath}/RegistroServlet" method="POST" enctype="multipart/form-data">
                <div class="input-group">
                    <i class="fas fa-user input-icon"></i>
                    <input type="text" id="nuevo_usuario" name="nuevo_usuario" placeholder="Nombre de usuario" required>
                </div>

                <div class="input-group">
                    <i class="fas fa-envelope input-icon"></i>
                    <input type="email" id="email" name="email" placeholder="Correo electrónico" required>
                </div>

                <div class="file-upload-box">
                    <label>Foto de perfil (opcional)</label>
                    <input type="file" name="avatar" accept="image/*">
                </div>

                <div class="input-group">
                    <i class="fas fa-lock input-icon"></i>
                    <input type="password" id="nueva_password" name="nueva_password" placeholder="Contraseña" required>
                    <i class="fas fa-eye toggle-password" onclick="togglePassword('nueva_password', this)"></i>
                </div>

                <div class="input-group">
                    <i class="fas fa-lock-open input-icon"></i>
                    <input type="password" id="repetir_password" name="repetir_password" placeholder="Repite tu contraseña" required>
                    <i class="fas fa-eye toggle-password" onclick="togglePassword('repetir_password', this)"></i>
                </div>

                <div id="password-match-msg" class="pw-feedback" aria-live="polite"></div>

                <button type="submit" id="btn-registrar" class="btn btn-primary btn-block btn-lg">Registrarse</button>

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
                    <p>¿Ya tienes cuenta? <a href="${pageContext.request.contextPath}/LoginServlet">Inicia sesión aquí</a></p>
                </div>
            </form>

            <a href="${pageContext.request.contextPath}/InicioServlet" class="auth-back">
                <i class="fas fa-arrow-left"></i> Volver al inicio
            </a>
        </div>
    </main>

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

        // Validación en tiempo real de coincidencia de contraseñas
        (function () {
            var form = document.getElementById("form-registro");
            var pass = document.getElementById("nueva_password");
            var repetir = document.getElementById("repetir_password");
            var msg = document.getElementById("password-match-msg");
            var btnSubmit = document.getElementById("btn-registrar");

            function validarCoincidenciaPasswords() {
                if (repetir.value.length === 0) {
                    msg.style.display = "none";
                    msg.textContent = "";
                    repetir.style.borderColor = "";
                    repetir.setCustomValidity("");
                    btnSubmit.disabled = false;
                    return true;
                }

                if (pass.value !== repetir.value) {
                    msg.style.display = "block";
                    msg.style.color = "#fca5a5";
                    msg.textContent = "Las contraseñas no coinciden.";
                    repetir.style.borderColor = "#ef4444";
                    repetir.setCustomValidity("Las contraseñas no coinciden.");
                    btnSubmit.disabled = true;
                    return false;
                }

                msg.style.display = "block";
                msg.style.color = "#6ee7b7";
                msg.textContent = "Las contraseñas coinciden.";
                repetir.style.borderColor = "#10b981";
                repetir.setCustomValidity("");
                btnSubmit.disabled = false;
                return true;
            }

            pass.addEventListener("input", validarCoincidenciaPasswords);
            repetir.addEventListener("input", validarCoincidenciaPasswords);

            form.addEventListener("submit", function (e) {
                if (!validarCoincidenciaPasswords() || pass.value !== repetir.value) {
                    e.preventDefault();
                    msg.style.display = "block";
                    msg.style.color = "#fca5a5";
                    msg.textContent = "Las contraseñas no coinciden.";
                    repetir.setCustomValidity("Las contraseñas no coinciden.");
                    repetir.focus();
                }
            });
        })();
    </script>
</body>
</html>
