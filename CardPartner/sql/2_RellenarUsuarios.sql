-- =====================================================================
-- INSERCIÓN DE DATOS DE PRUEBA: TABLA USUARIO
-- =====================================================================
INSERT INTO USUARIO (id_usuario, apodo_usuario, email, password, rol) VALUES 
(1, 'admin', 'admin@test.com', 'pbkdf2$65536$HmhikQg3zTGpbsUqKUF4LQ==$xKS1d40duWM77JTRjwQc7rISmiEiuFIUoJ2qO4WADtE=', 'SUPERADMIN'),
(2, 'sergio', 'sergio@test.com', 'pbkdf2$65536$QH9X6CAim0Pji/wuAPr8Ug==$qi/VJWSRrkGyfB/vH8GZzmrqUwLdn5JDt3q43i2YlqQ=', 'MODERADOR'),
(3, 'marcos', 'marcos@test.com', 'pbkdf2$65536$tq8PnI1Cmf8VYAHV7L8guw==$jJNMkvGEjnvnfIw9mUTDyoTPmwM98E+cxBJG+ENAzpI=', 'EDITOR'),
(4, 'alvaro', 'admin@cardpartner.com', 'pbkdf2$65536$NYXI7HhCqaEP62KVU9MBmg==$Mthm3/ZYsOzxXcTypnyyjATi7vSGUcv4rSZOdDNPYnE=', 'SUPERADMIN'),
(5, 'edgar', 'edgar@test.com', 'pbkdf2$65536$eCHa0WwoDg5+r10GqD2upg==$ErhfA0LT3hxgJ6sR+b9Lxmu9TeNrnh01Hm7JhlA2HIc=', 'SUPERADMIN'),
(6, 'xabi', 'xabi@test.com', 'pbkdf2$65536$aXLeA2HxUyQAJoOxnVUTPQ==$AMh4hfGa+4qphgZBI52azYTV/KaQGHgFw6uq/FWqC94=', 'JUGADOR')
ON DUPLICATE KEY UPDATE 
    apodo_usuario = VALUES(apodo_usuario),
    email = VALUES(email),
    password = VALUES(password),
    rol = VALUES(rol);
-- Las contraseñas de prueba (123456) están hasheadas con PBKDF2WithHmacSHA256 y salt aleatorio único por usuario