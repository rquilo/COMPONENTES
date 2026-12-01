import React from "react";
import { precioCLP } from "./productos";

export default function Carrito({ carrito, cambiarCantidad, quitar, vaciar }) {
  // Recorremos el carrito para sumar las unidades y el precio total.
  let total = 0;
  let cantidad = 0;
  carrito.forEach((producto) => {
    total = total + producto.precio * producto.cantidad;
    cantidad = cantidad + producto.cantidad;
  });

  let contenido;
  if (carrito.length === 0) {
    contenido = (
      <p className="text-secondary py-3 mb-0">
        Tu carrito está vacío. Agrega un producto del catálogo.
      </p>
    );
  } else {
    contenido = (
      <>
        <ul className="list-unstyled mb-0">
          {carrito.map((producto) => (
            <li className="py-3 border-bottom" key={producto.id}>
              <p className="fw-semibold mb-1">{producto.nombre}</p>
              <p className="small mb-2">
                {precioCLP(producto.precio * producto.cantidad)}
              </p>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <button
                  className="btn btn-sm btn-outline-secondary"
                  aria-label={"Restar " + producto.nombre}
                  disabled={producto.cantidad === 1}
                  onClick={() => cambiarCantidad(producto.id, -1)}
                >
                  −
                </button>
                <span aria-label={"Cantidad de " + producto.nombre}>
                  {producto.cantidad}
                </span>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  aria-label={"Sumar " + producto.nombre}
                  disabled={producto.cantidad === 99}
                  onClick={() => cambiarCantidad(producto.id, 1)}
                >
                  +
                </button>
                <button
                  className="btn btn-sm btn-link text-danger ms-auto"
                  aria-label={"Quitar " + producto.nombre}
                  onClick={() => quitar(producto.id)}
                >
                  Quitar
                </button>
              </div>
            </li>
          ))}
        </ul>
        <p className="d-flex justify-content-between fw-bold fs-5 pt-3">
          <span>Total</span>
          <span>{precioCLP(total)}</span>
        </p>
        <button className="btn btn-outline-secondary btn-sm w-100" onClick={vaciar}>
          Vaciar carrito
        </button>
      </>
    );
  }

  return (
    <aside className="card">
      <div className="card-body">
        <h2 className="h5 d-flex justify-content-between">
          Mi carrito
          <span className="badge text-bg-primary">{cantidad}</span>
        </h2>
        {contenido}
        <p className="small text-secondary mt-3 mb-0">
          Ejercicio de estudio. No se realizan cobros.
        </p>
      </div>
    </aside>
  );
}
