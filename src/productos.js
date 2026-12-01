// Datos de ejemplo del ejercicio 1. No representan una tienda real.
const productos = [
  { id: "cuaderno", nombre: "Cuaderno universitario", precio: 2990, icono: "📒", categoria: "Papelería", descripcion: "Cuaderno de 100 hojas para apuntes y ejercicios del curso." },
  { id: "lapices", nombre: "Set de lápices", precio: 1990, icono: "✏️", categoria: "Papelería", descripcion: "Set de lápices de colores para organizar tus apuntes." },
  { id: "mochila", nombre: "Mochila", precio: 18990, icono: "🎒", categoria: "Accesorios", descripcion: "Mochila con espacio para cuadernos, libros y artículos de estudio." },
  { id: "audifonos", nombre: "Audífonos", precio: 12990, icono: "🎧", categoria: "Tecnología", descripcion: "Audífonos para escuchar clases y practicar con material de audio." },
  { id: "mouse", nombre: "Mouse inalámbrico", precio: 8990, icono: "🖱️", categoria: "Tecnología", descripcion: "Mouse inalámbrico de uso diario para trabajar con tu computador." },
  { id: "botella", nombre: "Botella reutilizable", precio: 5990, icono: "💧", categoria: "Accesorios", descripcion: "Botella reutilizable para acompañarte durante la jornada de estudio." },
];

export function precioCLP(valor) {
  return new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 }).format(valor);
}

export default productos;
