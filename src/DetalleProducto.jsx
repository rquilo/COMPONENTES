import React from "react";
import { Link, useParams } from "react-router-dom";
import productos, { precioCLP } from "./productos";

export default function DetalleProducto({ agregar }) {
  // El id viene de la dirección /productos/:id.
  const { id } = useParams();
  const producto = productos.find((elemento) => elemento.id === id);

  if (!producto) {
    return (
      <section>
        <h1 className="h3">Producto no encontrado</h1>
        <Link to="/productos">Volver al catálogo</Link>
      </section>
    );
  }

  return (
    <section>
      <Link to="/productos">← Volver al catálogo</Link>
      <div className="card mt-3">
        <div className="card-body p-4">
          <div className="ilustracion detalle mb-3" aria-hidden="true">
            {producto.icono}
          </div>
          <p className="small text-secondary">{producto.categoria}</p>
          <h1 className="h3">{producto.nombre}</h1>
          <p>{producto.descripcion}</p>
          <p className="fs-4 fw-bold">{precioCLP(producto.precio)}</p>
          <button className="btn btn-primary" onClick={() => agregar(producto)}>
            Agregar al carrito
          </button>
        </div>
      </div>
    </section>
  );
}
