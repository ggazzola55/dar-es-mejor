# Dar es mejor 🎁

App web para donar objetos que ya no usás. Inspirada en la idea de que dar produce más alegría que recibir.

## Estructura del proyecto

```
dar-es-mejor/
├── index.html   → estructura de la app (pantallas, botones, formularios)
├── style.css    → todos los estilos visuales
├── app.js       → toda la lógica (login, publicar, notificaciones, WhatsApp)
└── README.md    → este archivo
```

## Cómo abrir el proyecto en VSCode

1. Abrí VSCode.
2. `Archivo → Abrir carpeta...` y seleccioná la carpeta `dar-es-mejor`.
3. Instalá la extensión **Live Server** (de Ritwick Dey) desde el ícono de extensiones (Ctrl+Shift+X), buscá "Live Server".
4. Click derecho sobre `index.html` → **"Open with Live Server"**.
5. Se abre en el navegador en `http://127.0.0.1:5500` y se recarga sola cada vez que guardás un archivo.

## Cómo probar la app ahora mismo

Usuarios de prueba ya cargados:
- Email: `ana@demo.com` / Contraseña: `demo123`
- Email: `rober@demo.com` / Contraseña: `demo123`

O registrate con un usuario nuevo desde la pantalla de inicio.

## Estado actual (importante)

⚠️ **Los datos se guardan en `localStorage`**, es decir, en el navegador de cada persona. Esto significa:
- Funciona perfecto para probar y mostrar la idea.
- **No es una base de datos realmente compartida entre distintos dispositivos.** Si dos personas abren la app desde celulares distintos, no se ven las donaciones entre sí.

## Próximo paso: base de datos real compartida

Para que la app funcione de verdad entre todos los usuarios de Argentina (o donde sea), hay que migrar de `localStorage` a un backend en la nube. Las dos opciones más simples para este proyecto:

### Opción A: Supabase (recomendada)
- Base de datos PostgreSQL gratis hasta cierto uso.
- Tiene autenticación de usuarios lista para usar (reemplaza el login actual).
- Se conecta directo desde `app.js` con su SDK de JavaScript, sin necesidad de programar un servidor.

### Opción B: Firebase
- Firestore como base de datos, Firebase Auth para login.
- Muy similar en facilidad a Supabase, con buena documentación en español.

En ambos casos, lo que cambia es:
- `getDB()` / `saveDB()` → en vez de leer/escribir `localStorage`, hacen un `fetch` o llamada al SDK que lee/escribe en la nube.
- El login pasa de comparar contraseñas a mano a usar el sistema de autenticación del proveedor (más seguro).

Si querés, el siguiente paso con Claude puede ser armar esa migración paso a paso.

## Funcionalidades actuales

- ✅ Registro e inicio de sesión
- ✅ Publicar donaciones (categoría, estado, descripción, urgencia)
- ✅ Explorar donaciones con búsqueda y filtros por categoría
- ✅ Notificaciones cuando alguien se interesa en tu donación
- ✅ Botón directo a WhatsApp con mensaje pre-armado
- ✅ Perfil editable y gestión de tus propias donaciones

## Próximas ideas

- Migrar a base de datos en la nube (Supabase/Firebase)
- Geolocalización con mapa de donaciones cercanas
- Subida de fotos de los objetos
- Sistema de "agradecimientos" o reputación entre donantes
