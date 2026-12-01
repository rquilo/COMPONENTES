import React, { useEffect, useState } from "react";
import { auth, errorConfiguracion, usarEmuladores } from "./firebase";
import Acceso from "./Acceso";
import Tienda from "./Tienda";

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!auth) {
      return;
    }

    // Firebase nos avisa cuando una persona entra o cierra sesión.
    const dejarDeEscuchar = auth.onAuthStateChanged((cuenta) => {
      setUsuario(cuenta);
      setCargando(false);
    });
    return dejarDeEscuchar;
  }, []);

  if (errorConfiguracion) {
    return (
      <main className="container py-5">
        <div className="alert alert-danger">
          Falta configurar Firebase. Revisa las variables indicadas en el README.
        </div>
      </main>
    );
  }

  let contenido;
  if (cargando) {
    contenido = <main className="container py-5" role="status">Cargando aplicación...</main>;
  } else if (usuario) {
    contenido = <Tienda key={usuario.uid} usuario={usuario} />;
  } else {
    contenido = <Acceso />;
  }

  return (
    <>
      <header className="encabezado py-3">
        <div className="container d-flex justify-content-between align-items-center gap-3">
          <div>
            <strong className="fs-4">Mi tienda</strong>
            <span className="d-block small">Programación de Componentes</span>
          </div>
          {usarEmuladores && <span className="badge text-bg-light">Prueba local</span>}
        </div>
      </header>
      {contenido}
      <footer className="container py-4 text-center text-secondary small">
        PROG VI · Examen · Rodrigo Quilodran
      </footer>
    </>
  );
}
