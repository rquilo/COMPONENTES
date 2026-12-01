import { spawnSync } from "node:child_process";
import { loadEnv } from "vite";

const variables = { ...loadEnv("production", process.cwd(), ""), ...process.env };
const necesarias = ["VITE_FIREBASE_API_KEY", "VITE_FIREBASE_AUTH_DOMAIN", "VITE_FIREBASE_PROJECT_ID", "VITE_FIREBASE_STORAGE_BUCKET", "VITE_FIREBASE_APP_ID"];
const faltantes = necesarias.filter(nombre => !variables[nombre]);
if (faltantes.length) {
  console.error("Antes de publicar, configura: " + faltantes.join(", "));
  process.exit(1);
}
const resultado = spawnSync(process.execPath, ["node_modules/vite/bin/vite.js", "build"], {
  stdio: "inherit", env: { ...variables, VITE_USAR_EMULADORES: "false" },
});
process.exit(resultado.status ?? 1);
