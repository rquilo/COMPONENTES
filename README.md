# Mi tienda

Proyecto para el examen de Programación de Componentes.

Autor: Rodrigo Quilodran.

Tienda de ejemplo hecha con React, Bootstrap y Firebase. Incluye catálogo,
carrito, registro e inicio de sesión, formulario de consultas y subida de archivos.

[Abrir la tienda](https://taupe-kleicha-7e0595.netlify.app/).
Cada usuario puede subir y eliminar sus archivos, de hasta 5 MB, en Firebase Storage.

## Ejecutar

Necesitas Node.js 22 y Java 21.

```bash
npm install
npm start
```

Abre http://127.0.0.1:5180 y crea una cuenta de prueba.
La primera ejecución necesita internet para descargar los emuladores de Firebase.

Los usuarios, consultas y archivos se guardan en emuladores locales.
Para cerrar, presiona `Ctrl + C` y espera a que termine de guardar los datos.
El carrito se vacía al recargar la página.

## Compilar

```bash
npm run build
```

La carpeta `dist` contiene la versión compilada para usar con los emuladores.
Para publicar en Netlify, configura Firebase con las variables de `.env.example`,
activa Auth, Firestore y Storage y publica las reglas incluidas.
`npm run build:publicar` compila la versión conectada a Firebase en la nube.

## Android

Con Android Studio, SDK 36, Java 17 y Gradle instalados, configura Firebase
en `.env.production.local` usando `.env.example` como referencia y ejecuta:

```bash
npm run build:android
npm install --prefix movil
npm run preparar --prefix movil
npm run compilar --prefix movil
```

Abre `movil/platforms/android` en Android Studio para usar el emulador.
El APK queda en `movil/platforms/android/app/build/outputs/apk/release/`.
La compilación genera un APK sin firma; fírmalo con tu clave antes de distribuirlo.
Las claves de firma y los archivos de configuración local no se suben al repositorio.
