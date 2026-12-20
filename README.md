<div align="center">

<img src="./frontend/public/brand/logo-emblem.png" alt="CardPartner Logo" width="96" />

# CardPartner — All-in-One TCG Platform

**Plataforma moderna todo en uno para jugadores de Trading Card Games, con catálogo completo de One Piece TCG, constructor interactivo de mazos, comunidad viva e IA contextual.**

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=0b0f19)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-Framer-E11D48?style=for-the-badge&logo=framer&logoColor=white)

![Java](https://img.shields.io/badge/Java-25-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Tomcat](https://img.shields.io/badge/Tomcat-11_%2F_Jakarta_EE-F8DC75?style=for-the-badge&logo=apachetomcat&logoColor=0b0f19)
![MariaDB](https://img.shields.io/badge/MariaDB-11.4-003545?style=for-the-badge&logo=mariadb&logoColor=white)
![OPTCG API](https://img.shields.io/badge/OPTCG_API-5%2C617%2B_Cartas-F59E0B?style=for-the-badge)
![Security](https://img.shields.io/badge/Auth-PBKDF2_SHA256-10B981?style=for-the-badge)
![Groq IA](https://img.shields.io/badge/IA-Groq_Llama--3-38BDF8?style=for-the-badge)

</div>

---

## ✨ Características Principales

- **Nueva SPA en React + Motion:** Interfaz oscura estilo TCG (`#0b0f19` / carmesí `#e11d48` / oro `#f59e0b`) con tipografías `Montserrat` y `Poppins`, hero multicapa con parallax sutil, efecto 3D holográfico en cartas al pasar el cursor (`±6°`), soporte `prefers-reduced-motion` y diseño responsive verificado en escritorio (`1440px`), tablet (`660px`) y móvil (`375px`).
- **Catálogo masivo sincronizado (`OPTCG API`):** Más de **5.617 cartas** de todos los sets (`allSetCards`, `allSTCards` y `allPromos`), incluyendo artes alternativos, cartas promocionales y precios de mercado actualizados.
- **Filtros visuales avanzados:** Búsqueda reactiva por nombre, ordenación, rango de precios con presets, **62 expansiones** con contador por categoría (`OP`, `EB`, `ST`, `P`), filtros **Solo Promos** y **Artes Alt.**, selectores de color dual, tipo, atributo y chips eliminables.
- **Constructor de Mazos (`DeckBuilder`):** Validación automática de reglas (1 Líder + 50 cartas, máximo 4 copias por carta base), filtros ligados al color del líder, barra de progreso en vivo y animaciones fluidas al añadir/quitar cartas.
- **Comunidad viva e identidad propia:** **18 usuarios** con avatares ilustrados únicos almacenados en MariaDB (`MEDIUMBLOB`), **18 mazos completos** (Comunidad y META), **24 artículos** (noticias, guías y torneos con banners editoriales propios), comentarios y valoraciones.
- **Traducción contextual con IA:** Integración de Llama-3 (vía Groq) para traducir descripciones de mazos, noticias y comentarios respetando la jerga competitiva de los TCG.
- **Arquitectura MVC limpia y segura:** Backend Java/Jakarta EE refactorizado sin saltos directos a JSPs, contraseñas protegidas con **PBKDF2WithHmacSHA256 + salt aleatorio único**, validación en tiempo real en formularios y nueva capa JSON `/api/*` no destructiva (los JSPs originales siguen funcionando en Tomcat).

---

## 🎬 Demo de la Plataforma

> **Nota técnica:** Todas las demos se grabaron en movimiento real a `1920×1080` (y `390×844` en móvil) y se codificaron como GIFs de alto framerate (`18–25 fps`, paleta de doble pasada) para mantenerse bajo el límite estricto de **10 MB por imagen** de GitHub Camo (un GIF a `1080p60fps` supera los 10 MB en ~2 segundos y dejaría de renderizarse en GitHub).

### 1. Portada, Hero Parallax y Mazos Destacados
![Portada, Hero Parallax y Mazos](./Imagenes/demo_01_home.gif)
*Hero multicapa con parallax al mover el ratón, scroll suave, tarjetas con inclinación 3D/brillo holográfico y accesos rápidos.*

### 2. Catálogo de Cartas y Filtros Visuales Avanzados
![Catálogo de Cartas y Filtros Avanzados](./Imagenes/demo_02_cards.gif)
*Explorador con 5.617 cartas, inclinación 3D al pasar el cursor, panel desplegable de filtros (precios, 62 expansiones, Solo Promos, Artes Alt.) y ficha de detalle.*

### 3. Mazos de la Comunidad, META y Comentarios
![Mazos de la Comunidad y META](./Imagenes/demo_03_decks.gif)
*Navegación entre Comunidad y META con avatares únicos de creadores, vista de detalle de 50 cartas y comentarios con valoraciones.*

### 4. Constructor de Mazos (`DeckBuilder`)
![Constructor de Mazos](./Imagenes/demo_04_deck_builder.gif)
*Inicio de sesión, selección de líder, filtrado automático por color y adición/eliminación fluida de cartas con barra de progreso en vivo.*

### 5. Noticias, Torneos y Guías de Estrategia
![Noticias, Torneos y Guías](./Imagenes/demo_05_social.gif)
*Sección social completa con 24 artículos, banners editoriales personalizados y portadas dinámicas.*

### 6. Catálogo de TCGs y Validación en Tiempo Real
![TCGs y Registro en Tiempo Real](./Imagenes/demo_06_tcgs_auth.gif)
*Vista de juegos soportados y validación instantánea de coincidencia de contraseñas en el registro (error en rojo y confirmación en verde).*

### 7. Experiencia Responsive en Móvil (`390×844`)
<p align="center">
  <img src="./Imagenes/demo_07_mobile.gif" alt="Navegación Móvil Responsive" width="320" />
</p>

*Drawer de navegación móvil con grupos desplegables animados y catálogo de cartas adaptado a 2 columnas sin desbordamiento horizontal.*

---

## 🛠️ Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend (SPA)** | React 19, Vite 6, TypeScript, Tailwind CSS v4, `motion/react`, `lucide-react`, `react-router-dom` |
| **Backend** | Java 25, Jakarta EE 11 / Apache Tomcat 11, Servlets MVC + Endpoints REST JSON (`/api/*`), Gson |
| **Persistencia y Seguridad** | MariaDB 11.4, patrones DAO/DTO, Connection Pool, `PBKDF2WithHmacSHA256` (65.536 iteraciones + salt) |
| **APIs Externas** | `optcgapi.com` (catálogo completo de sets, starter decks y promos), Groq Llama-3 (traducción IA) |
| **Frontend Clásico (Legado)** | JSP + CSS unificado (`web/css/theme.css`) mantenidos intactos de forma no destructiva |

---

## 🔌 Endpoints REST (`/api/*`)

| Endpoint | Método | Descripción |
| :--- | :---: | :--- |
| `/api/inicio` | `GET` | Datos de portada: mazos recomendados, guías, noticias, torneos, cartas destacadas y estadísticas. |
| `/api/cartas` · `/api/cartas/{id}` | `GET` | Catálogo paginado con filtros avanzados (`color`, `tipo`, `atributo`, `expansion`, `soloPromos`, `soloAltArt`, `precioMin`/`Max`, `orden`). |
| `/api/mazos` · `/api/mazos/{id}` | `GET` | Mazos de comunidad/META, detalle de 50 cartas, comentarios, valoraciones y traducción IA opcional. |
| `/api/articulos` | `GET` | Artículos filtrados por `tipo=NOTICIA\|GUIA\|TORNEO` con paginación y traducción IA. |
| `/api/tcgs` | `GET` | Juegos soportados con conteo real desde MariaDB. |
| `/api/auth/me` · `login` · `register` · `logout` | `GET/POST` | Gestión de sesión (`HttpSession`) compartida con Tomcat. |
| `/api/deck-builder` · `/agregar` · `/quitar` · `/limpiar` · `/guardar` | `GET/POST` | Operaciones del constructor de mazos con validación de reglas en sesión. |

---

## ⚙️ Instalación y Despliegue Local

### 1. Clonar el repositorio
```bash
git clone https://github.com/Oteero/CardPartner-TCG-Platform-fork-old.git
cd CardPartner-TCG-Platform-fork-old
```

### 2. Base de datos (MariaDB)
1. Arranca MariaDB en el puerto `3306` y crea el usuario/BD configurados en el proyecto.
2. Ejecuta los scripts de la carpeta `CardPartner/sql/` en orden (`1_CreacionDB.sql` a `9_Wishlist.sql`).

### 3. Backend (Apache Tomcat 11)
1. Abre o compila el proyecto `CardPartner/` con **Java 25** y despliégalo en **Tomcat 11** (`http://localhost:8080/CardPartner/`).
2. La vista clásica JSP sigue accesible en `http://localhost:8080/CardPartner/InicioServlet`.

### 4. Frontend moderno (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Abre **`http://127.0.0.1:5173/`**. Vite incluye proxy automático hacia `http://localhost:8080/CardPartner` conservando las cookies de sesión (`HttpSession`).

---

## 👥 Créditos y Contribuidores

Este proyecto nació como práctica de la asignatura **Servicios y Sistemas Web** (Grado en Ingeniería Informática, Universidad de Valladolid) por el **Grupo 33**. Debido a la migración del repositorio original, el historial de *commits* no refleja la autoría conjunta. Los desarrolladores del sistema son:

- **Marcos Álvarez Fulconis:** Frontend (Vistas de cartas, apartado social y navegabilidad general).
- [**Sergio Otero García**](https://github.com/Oteero): Frontend (Vistas de mazos, login, registro, constructor de mazos y migración a React SPA).
- **Álvaro López Primo:** Backend & BBDD (Esquema MariaDB, automatización de scripts locales y población de datos).
- **Edgar Santiesteban Mendo:** Backend & BBDD (Clases del modelo, arquitectura MVC, creación de DAOs, DTOs y modelo Entidad-Relación).
