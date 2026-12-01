// El tamaño se calcula en bytes: 1024 bytes = 1 KB.
export const LIMITE_ARCHIVO = 5 * 1024 * 1024;
export const TIPOS_ARCHIVO = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "text/plain",
];

export function validarArchivo(archivo) {
  if (!archivo) {
    return "Selecciona un archivo.";
  }
  if (archivo.size === 0) {
    return "El archivo está vacío.";
  }
  if (archivo.size > LIMITE_ARCHIVO) {
    return "El archivo no puede superar 5 MB.";
  }
  if (!TIPOS_ARCHIVO.includes(archivo.type)) {
    return "Usa un archivo JPG, PNG, WEBP, PDF o TXT.";
  }

  return "";
}
