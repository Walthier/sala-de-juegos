# 🎮 Sala de Juegos — Kevin Martínez

[![Web en Vivo](https://img.shields.io/badge/Jugar_en_Vivo-GitHub_Pages-ff8800?style=for-the-badge&logo=github)](https://walthier.github.io/sala-de-juegos/)
[![GitHub Repo](https://img.shields.io/badge/Repositorio-GitHub-10131d?style=for-the-badge&logo=github)](https://github.com/Walthier/sala-de-juegos)

Sala de juegos web con estilo oscuro y moderno, liviana, responsive y pensada primero para celular (*mobile-first*). Construida con **Vite**, **HTML5**, **CSS3** y **JavaScript** puro, sin librerías pesadas ni archivos de audio externos.

---

## 🌐 Enlaces

- **Jugar en vivo:** [https://walthier.github.io/sala-de-juegos/](https://walthier.github.io/sala-de-juegos/)
- **Portfolio principal:** [https://walthier.github.io/Curriculum/](https://walthier.github.io/Curriculum/)

---

## 🕹️ Juegos incluidos

### 1. Armá la PC contra reloj
Arrastrá o tocá los 8 componentes (**gabinete, fuente, placa madre, procesador, RAM, disco, placa de video y cables**) para instalarlos en el orden y lugar correctos antes de que se acabe el tiempo. Cada error muestra una explicación clara y aplica una penalización de tiempo.

**Modos:**
- **Fácil:** completo y jugable, con tutorial interactivo paso a paso que explica qué hace cada pieza y por qué va en ese orden.
- **Normal:** *En desarrollo*.
- **Difícil:** *En desarrollo*.
- **Personalizado:** bloqueado — *se desbloquea al ganar el modo Difícil* (lógica de progreso preparada en `localStorage`).

> El menú principal deja espacios preparados para sumar más juegos a futuro.

---

## ✨ Características técnicas

- **Mobile-first y doble control:** funciona tanto arrastrando con mouse (*drag & drop*) como tocando pieza y ranura (*tap-to-select*) en celular.
- **Sonidos por código (Web Audio API):** efectos sintetizados al seleccionar, encajar piezas, equivocarse, últimos segundos, victoria y derrota, con botón global para silenciar.
- **Sin dependencias pesadas:** solo **Vite** para desarrollo y compilación; íconos SVG embebidos y animación optimizada con `requestAnimationFrame`.

---

## 🛠️ Cómo correrlo en localhost

### Opción 1: Doble clic (Windows)
Hacé doble clic en **`iniciar.bat`**. Si es la primera vez, instala las dependencias automáticamente y abre el juego en tu navegador (`http://localhost:5173`).

### Opción 2: Desde la terminal
```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor local
npm run dev

# 3. Compilar para producción
npm run build
```

---

## 🔄 Cómo publicar cambios en GitHub Pages

Hacé doble clic en **`publicar.bat`** en la raíz del proyecto. Guarda tus cambios en `main`, compila `dist/` con Vite y publica la web en la rama `gh-pages`.

---

## 📂 Estructura del proyecto

```text
sala-de-juegos/
├── index.html          # Estructura principal (menú, selector de modos y juego)
├── favicon.svg         # Ícono del proyecto
├── package.json        # Scripts y Vite
├── vite.config.js      # Configuración de Vite (base: './')
├── iniciar.bat         # Lanzador rápido en localhost (Windows)
├── publicar.bat        # Publicación automática a main y gh-pages (Windows)
├── public/             # Archivos estáticos copiados al build (.nojekyll, favicon.svg)
└── src/
    ├── audio.js        # Motor de sonidos sintetizados (Web Audio API)
    ├── gameData.js     # Definición de los 8 componentes, tutorial, modos y catálogo
    ├── main.js         # Controlador de vistas, lógica del juego, timer y progreso
    └── style.css       # Estilos oscuros, modernos y mobile-first
```
