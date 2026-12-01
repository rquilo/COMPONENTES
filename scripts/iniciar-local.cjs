const { spawn } = require("node:child_process");
const { existsSync, mkdirSync } = require("node:fs");
const path = require("node:path");

const raiz = path.resolve(__dirname, "..");
const soloEmuladores = process.argv.includes("--solo-emuladores");
const configuracionLocal = path.join(raiz, ".runtime", "config");
const cacheEmuladores = path.join(raiz, ".runtime", "emuladores");
mkdirSync(configuracionLocal, { recursive: true });
mkdirSync(cacheEmuladores, { recursive: true });

const argumentos = [
  require.resolve("firebase-tools/lib/bin/firebase.js"),
  soloEmuladores ? "emulators:start" : "emulators:exec",
  "--project", "demo-progvi-examen", "--only", "auth,firestore,storage",
  "--export-on-exit=./datos-locales",
];
if (existsSync(path.join(raiz, "datos-locales", "firebase-export-metadata.json"))) argumentos.push("--import=./datos-locales");
if (!soloEmuladores) argumentos.push("vite --host 127.0.0.1 --port 5180 --strictPort");

const proceso = spawn(process.execPath, argumentos, {
  cwd: raiz, stdio: "inherit",
  // En macOS/Linux solo el lanzador recibe Ctrl+C y deja exportar los datos.
  detached: process.platform !== "win32",
  env: {
    ...process.env,
    METADATA_SERVER_DETECTION: "none",
    GCLOUD_PROJECT: "demo-progvi-examen",
    GOOGLE_CLOUD_PROJECT: "demo-progvi-examen",
    XDG_CONFIG_HOME: configuracionLocal,
    FIREBASE_EMULATORS_PATH: cacheEmuladores,
    CHOKIDAR_USEPOLLING: "true",
    VITE_USAR_EMULADORES: "true",
  },
});
proceso.on("error", error => { console.error("No se pudo iniciar:", error.message); process.exitCode = 1; });
proceso.on("exit", (codigo, senal) => {
  // Vite debe cerrarse también después de la exportación de Firebase.
  if (process.platform !== "win32") {
    try { process.kill(-proceso.pid, "SIGTERM"); } catch (error) {
      if (error.code !== "ESRCH") console.error(error.message);
    }
  }
  process.exitCode = codigo ?? (senal === "SIGINT" ? 0 : 1);
});
for (const senal of ["SIGINT", "SIGTERM"]) process.on(senal, () => proceso.kill(senal));
