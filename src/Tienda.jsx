import React from "react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { auth } from "./firebase";
import productos from "./productos";
import Producto from "./Producto";
import Carrito from "./Carrito";
import DetalleProducto from "./DetalleProducto";
import Formulario from "./Formulario";
import Archivos from "./Archivos";

// Este es el componente padre. El carrito se guarda en su estado.
export default class Tienda extends React.Component {
  state = {
    carrito: [],
    aviso: "",
  };

  agregar = (producto) => {
    // Usamos el estado anterior para no perder cambios si se pulsa rápido.
    this.setState((estadoAnterior) => {
      const encontrado = estadoAnterior.carrito.find((item) => item.id === producto.id);

      if (encontrado && encontrado.cantidad === 99) {
        return { aviso: "El máximo es 99 unidades por producto." };
      }

      let carritoNuevo;
      if (encontrado) {
        // Si ya existe, aumentamos su cantidad.
        carritoNuevo = estadoAnterior.carrito.map((item) => {
          if (item.id === producto.id) {
            return { ...item, cantidad: item.cantidad + 1 };
          }
          return item;
        });
      } else {
        // Creamos una copia del arreglo y agregamos el producto.
        carritoNuevo = [...estadoAnterior.carrito];
        carritoNuevo.push({ ...producto, cantidad: 1 });
      }

      return {
        carrito: carritoNuevo,
        aviso: producto.nombre + " agregado al carrito.",
      };
    });
  };

  cambiarCantidad = (id, cambio) => {
    this.setState((estadoAnterior) => {
      const carritoNuevo = estadoAnterior.carrito.map((producto) => {
        if (producto.id !== id) {
          return producto;
        }

        const cantidadNueva = producto.cantidad + cambio;
        if (cantidadNueva < 1 || cantidadNueva > 99) {
          return producto;
        }

        return { ...producto, cantidad: cantidadNueva };
      });

      return {
        carrito: carritoNuevo,
        aviso: "Cantidad actualizada.",
      };
    });
  };

  quitar = (id) => {
    this.setState((estadoAnterior) => {
      const carritoNuevo = estadoAnterior.carrito.filter((producto) => producto.id !== id);
      return {
        carrito: carritoNuevo,
        aviso: "Producto quitado del carrito.",
      };
    });
  };

  vaciar = () => {
    this.setState({
      carrito: [],
      aviso: "Carrito vacío.",
    });
  };

  cerrarSesion = () => {
    auth.signOut().catch(() => {
      this.setState({ aviso: "No se pudo cerrar la sesión. Inténtalo nuevamente." });
    });
  };

  render() {
    const catalogo = (
      <section>
        <h1 className="h3">Catálogo de productos</h1>
        <p className="text-secondary mb-4">
          Artículos para tu día de estudio. Elige un producto para ver su detalle.
        </p>
        <div className="row g-3">
          {/* Cada hijo recibe un producto y la función del padre. */}
          {productos.map((producto) => (
            <Producto
              key={producto.id}
              producto={producto}
              agregar={this.agregar}
            />
          ))}
        </div>
      </section>
    );

    return (
      <main className="container py-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <nav className="nav nav-pills gap-1" aria-label="Secciones">
            <NavLink className="nav-link" to="/productos">Productos</NavLink>
            <NavLink className="nav-link" to="/consulta">Formulario</NavLink>
            <NavLink className="nav-link" to="/archivos">Mis archivos</NavLink>
          </nav>
          <div className="d-flex align-items-center gap-3 flex-wrap">
            <span className="small text-secondary correo-usuario">
              {this.props.usuario.email}
            </span>
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={this.cerrarSesion}
            >
              Cerrar sesión
            </button>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-8">
            {this.state.aviso && (
              <div className="alert alert-info py-2" role="status">
                {this.state.aviso}
              </div>
            )}
            <Routes>
              <Route path="/productos" element={catalogo} />
              <Route path="/productos/:id" element={<DetalleProducto agregar={this.agregar} />} />
              <Route path="/consulta" element={<Formulario usuario={this.props.usuario} />} />
              <Route path="/archivos" element={<Archivos usuario={this.props.usuario} />} />
              <Route path="*" element={<Navigate to="/productos" replace />} />
            </Routes>
          </div>
          <div className="col-lg-4">
            <Carrito
              carrito={this.state.carrito}
              cambiarCantidad={this.cambiarCantidad}
              quitar={this.quitar}
              vaciar={this.vaciar}
            />
          </div>
        </div>
      </main>
    );
  }
}
