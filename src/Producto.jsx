import React from "react";
import { Link } from "react-router-dom";
import { precioCLP } from "./productos";

// El hijo muestra el producto y llama a la función que recibió del padre.
export default function Producto({ producto, agregar }) {
  function agregarAlCarrito() {
    agregar(producto);
  }

  return (
    <div className="col-sm-6 col-xl-4">
      <article className="card h-100">
        <div className="ilustracion" aria-hidden="true">
          {producto.icono}
        </div>
        <div className="card-body d-flex flex-column">
          <p className="small text-secondary mb-1">{producto.categoria}</p>
          <h3 className="h6">
            <Link className="nombre-producto" to={"/productos/" + producto.id}>
              {producto.nombre}
            </Link>
          </h3>
          <p className="fs-5 fw-semibold mt-auto pt-2">{precioCLP(producto.precio)}</p>
          <button
            className="btn btn-outline-primary"
            onClick={agregarAlCarrito}
            aria-label={"Agregar " + producto.nombre}
          >
            Agregar al carrito
          </button>
        </div>
      </article>
    </div>
  );
}
