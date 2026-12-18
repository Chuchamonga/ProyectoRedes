# Red del edificio ED3 en 3D

Maqueta 3D interactiva del rediseño de la red del edificio ED3 (INF-3642 Diseño de Redes, UTO-FNI, I Feria Tecnológica 2026).

- Recorrido guiado en 9 pasos: edificio, red actual, borde redundante, núcleo, gabinetes de acceso, Wi-Fi, VLAN, simulador de fallas y costos.
- Modelo del edificio tomado del archivo de SketchUp de la facultad.
- La ubicación de ambientes y equipos es referencial; se ajusta con «Ajustar ubicaciones».

Archivos: `index.html` (página), `app.js` (escena y datos de la red), `model.json` (geometría del edificio). Usa three.js r128 desde cdnjs y jsDelivr.

Para verla en local hace falta un servidor (por ejemplo `python -m http.server`), porque la página carga `model.json` con fetch.
