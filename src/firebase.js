import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/firestore";
import "firebase/compat/storage";

// compat conserva los métodos de Firebase usados en los materiales del curso.
export const usarEmuladores = import.meta.env.VITE_USAR_EMULADORES !== "false";

let configuracion;
if (usarEmuladores) {
  configuracion = {
    projectId: "demo-progvi-examen",
    apiKey: "demo-progvi-examen",
    appId: "demo-progvi-examen",
    storageBucket: "demo-progvi-examen.appspot.com",
  };
} else {
  // Estos valores se completan cuando creemos el proyecto Firebase de nube.
  configuracion = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
}

export let errorConfiguracion = false;
if (!usarEmuladores) {
  for (const valor of Object.values(configuracion)) {
    if (!valor) {
      errorConfiguracion = true;
    }
  }
}

export let auth = null;
export let baseDeDatos = null;
export let almacenamiento = null;

if (!errorConfiguracion) {
  const app = firebase.initializeApp(configuracion);
  auth = app.auth();
  baseDeDatos = app.firestore();
  almacenamiento = app.storage();

  // Conecta las mismas funciones a los servicios que corren en este computador.
  if (usarEmuladores) {
    auth.useEmulator("http://127.0.0.1:9099", { disableWarnings: true });
    baseDeDatos.useEmulator("127.0.0.1", 8180);
    almacenamiento.useEmulator("127.0.0.1", 9199);
  }
}

export default firebase;
