# Motion Lab 3D

Prototipo web de escena 3D interactiva con control de movimientos sobre avatar humanoide.

## Estado del proyecto

- Tipo: practica academica de integracion Three.js.
- Objetivo: visualizar un personaje 3D y alternar animaciones desde interfaz.
- Entrega: lista para subir a GitHub.

## Demo

[![Abrir demo](https://img.shields.io/badge/Abrir-Demo%20Online-005BFF?style=for-the-badge)](https://mariosahuco.github.io/3D-Canva/)

## Que hace esta aplicacion

- Renderiza un avatar FBX en tiempo real.
- Carga tres movimientos y permite cambiar entre ellos sin recargar la escena.
- Mantiene control orbital de camara con presets rapidos.
- Incluye escenario decorativo con iluminacion multicapa y elementos dinamicos.

## Mapeo de movimientos

| Boton UI | Archivo usado | Funcion |
|---|---|---|
| Run To Rolling | `assets/models/Freestyle.fbx` | Accion principal |
| Golf Drive | `assets/models/Greeting.fbx` | Accion secundaria |
| Soccer Trip | `assets/models/PowerMove.fbx` | Accion dramatica |

Avatar base:

- `assets/models/avatar.fbx`

## Tecnico (resumen)

- `Three.js`: render, camara, luces, sombras, loaders.
- `FBXLoader`: importacion de personaje y animaciones.
- `AnimationMixer`: transiciones entre clips.
- `OrbitControls`: navegacion de camara.
- `HTML/CSS`: panel de control y estilo visual.

## Arbol de proyecto

```text
.
├─ assets/
│  └─ models/
│     ├─ avatar.fbx
│     ├─ Freestyle.fbx
│     ├─ Greeting.fbx
│     ├─ PowerMove.fbx
├─ js/
│  └─ main.js
├─ index.html
├─ styles.css
├─ pack.ps1
```

## Ejecucion local

1. Abrir la carpeta con VS Code.
2. Ejecutar `Open with Live Server` sobre `index.html`.
3. Comprobar que cargan avatar y animaciones.

## Notas

- Si un boton aparece sin efecto, revisa que el archivo FBX correspondiente exista en `assets/models/`.
- Si cambias de avatar, usa el mismo rig para evitar incompatibilidades de animacion.
