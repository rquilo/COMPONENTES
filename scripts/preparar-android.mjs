import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

// Cordova empaqueta la misma web compilada dentro del APK.
const destino = "movil/www";
rmSync(destino, { recursive: true, force: true });
mkdirSync(destino, { recursive: true });
cpSync("dist", destino, { recursive: true });
const pagina = readFileSync(destino + "/index.html", "utf8");
writeFileSync(destino + "/index.html", pagina.replace("</body>", '<script src="cordova.js"></script></body>'));
console.log("Aplicación web preparada en movil/www.");
