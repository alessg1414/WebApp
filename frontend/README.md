# Tribus - Frontend Integrado

Este proyecto integra los componentes de **Pantalla-inicio** y **Comunidades** en un solo proyecto React con Vite.

## 🚀 Estructura del Proyecto

```
frontend/
├── src/
│   ├── components/          # Componentes compartidos
│   │   ├── Header.jsx       # Encabezado con navegación
│   │   ├── Sidebar.jsx      # Menú lateral hamburguesa
│   │   └── SettingsModal.jsx # Modal de configuración de perfil
│   ├── pages/               # Páginas principales
│   │   ├── Home.jsx         # Página de inicio/perfil
│   │   ├── Comunidades.jsx  # Vista de comunidades
│   │   ├── Seguidores.jsx   # Lista de seguidores
│   │   ├── Seguidos.jsx     # Lista de seguidos
│   │   └── profile.css      # Estilos del perfil
│   ├── Comunidades/         # Componente de PantallaPrincipalComunidades
│   │   ├── PantallaPrincipalComunidades.jsx
│   │   └── PantallaPrincipalComunidades.css
│   ├── App.jsx              # Componente principal con rutas
│   ├── App.css              # Estilos globales
│   └── main.jsx             # Punto de entrada
├── index.html
├── package.json
├── vite.config.js
└── eslint.config.js
```

## 📦 Dependencias

- **React 19.2.0** - Biblioteca de UI
- **React DOM 19.2.0** - Renderizado de React
- **React Router DOM 7.9.6** - Enrutamiento
- **Vite 7.2.4** - Build tool y dev server

## 🛠️ Instalación

```bash
npm install
```

## 🎯 Uso

### Modo desarrollo
```bash
npm run dev
```

### Build para producción
```bash
npm run build
```

### Preview del build
```bash
npm run preview
```

## 🗺️ Rutas Disponibles

- `/` - Página de inicio (Perfil del usuario)
- `/comunidades` - Vista de comunidades
- `/comunidades-principal` - Pantalla principal de comunidades (componente completo)
- `/seguidores` - Lista de seguidores
- `/seguidos` - Usuarios seguidos

## 🎨 Características

- ✅ Diseño responsivo con degradado de fondo
- ✅ Menú hamburguesa animado
- ✅ Header fijo con navegación
- ✅ Modal de configuración de perfil
- ✅ Sistema de rutas con React Router
- ✅ Integración de dos proyectos en uno solo

## 🔧 Integración Realizada

Este proyecto combina:

1. **Pantalla-inicio/red-social**: Componentes de Header, Sidebar, SettingsModal y páginas de usuario
2. **Comunidades**: Componente PantallaPrincipalComunidades con su diseño completo

Ambos proyectos se han integrado manteniendo sus estilos y funcionalidades originales.

## 📝 Notas

- Los estilos utilizan variables CSS para mantener consistencia
- El diseño incluye un gradiente de fondo: `#3C0A3E → #7A1E52 → #D94B6B`
- Los componentes están optimizados para React 19
- Se utiliza ESLint para mantener la calidad del código
