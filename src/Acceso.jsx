import React, { useState } from "react";
import { auth, usarEmuladores } from "./firebase";

export default function Acceso() {
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [registro, setRegistro] = useState(false);
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);

  function ingresar(evento) {
    evento.preventDefault();
    setAviso("");
    setOcupado(true);

    // Elegimos entre crear una cuenta o entrar con una existente.
    let solicitud;
    if (registro) {
      solicitud = auth.createUserWithEmailAndPassword(correo.trim(), clave);
    } else {
      solicitud = auth.signInWithEmailAndPassword(correo.trim(), clave);
    }

    solicitud.catch((error) => {
      let mensaje = "No se pudo conectar. Revisa la conexión con Firebase.";

      if (error.code === "auth/email-already-in-use") {
        mensaje = "Este correo ya tiene una cuenta. Inicia sesión.";
      } else if (error.code === "auth/invalid-email") {
        mensaje = "Ingresa un correo válido.";
      } else if (error.code === "auth/weak-password") {
        mensaje = "La contraseña debe tener al menos 6 caracteres.";
      } else if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/user-not-found" ||
        error.code === "auth/wrong-password"
      ) {
        mensaje = "El correo o la contraseña no son correctos.";
      } else if (error.code === "auth/too-many-requests") {
        mensaje = "Espera un momento antes de volver a intentarlo.";
      }

      setAviso(mensaje);
    }).finally(() => {
      setOcupado(false);
    });
  }

  function recuperar() {
    if (!correo.trim()) {
      setAviso("Escribe tu correo para recuperar la contraseña.");
      return;
    }

    setOcupado(true);
    auth.sendPasswordResetEmail(correo.trim())
      .then(() => {
        if (usarEmuladores) {
          setAviso("En local no se envían correos: el enlace de recuperación aparece en la terminal de los emuladores.");
        } else {
          setAviso("Si existe una cuenta con ese correo, recibirás las instrucciones de recuperación.");
        }
      })
      .catch(() => {
        setAviso("No se pudo solicitar la recuperación. Revisa el correo y la conexión.");
      })
      .finally(() => {
        setOcupado(false);
      });
  }

  function cambiarFormulario() {
    setRegistro(!registro);
    setAviso("");
    setClave("");
  }

  let titulo = "Iniciar sesión";
  let textoBoton = "Entrar";
  let textoCambiar = "Crear una cuenta";
  let autocompletarClave = "current-password";
  let minimoClave;

  if (registro) {
    titulo = "Crear cuenta";
    textoBoton = "Registrarme";
    textoCambiar = "Ya tengo una cuenta";
    autocompletarClave = "new-password";
    minimoClave = 6;
  }
  if (ocupado) {
    textoBoton = "Espera un momento...";
  }

  return (
    <main className="container py-5">
      <div className="row justify-content-center align-items-center g-5">
        <div className="col-md-5">
          <span className="text-uppercase small fw-bold text-primary">Una tienda para aprender</span>
          <h1 className="display-6 fw-bold mt-2">Productos, carrito<br />y tus consultas.</h1>
          <p className="text-secondary mt-3">
            Revisa el catálogo, agrega productos y envía tus consultas.
            También puedes guardar imágenes y documentos.
          </p>
          {usarEmuladores && (
            <p className="small text-secondary">
              Puedes crear una cuenta de prueba con datos ficticios. Todo se guarda en este computador.
            </p>
          )}
        </div>

        <div className="col-md-5 col-lg-4">
          <section className="card">
            <div className="card-body p-4">
              <h2 className="h4 mb-4">{titulo}</h2>
              <form onSubmit={ingresar}>
                <label className="form-label" htmlFor="correo-acceso">Correo electrónico</label>
                <input
                  className="form-control mb-3"
                  id="correo-acceso"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength="150"
                  value={correo}
                  onChange={(evento) => setCorreo(evento.target.value)}
                />
                <label className="form-label" htmlFor="clave">Contraseña</label>
                <input
                  className="form-control mb-2"
                  id="clave"
                  type="password"
                  autoComplete={autocompletarClave}
                  minLength={minimoClave}
                  required
                  value={clave}
                  onChange={(evento) => setClave(evento.target.value)}
                />
                {registro && <p className="form-text">Usa al menos 6 caracteres.</p>}
                <button className="btn btn-primary w-100 mt-3" disabled={ocupado}>
                  {textoBoton}
                </button>
              </form>

              {aviso && <p className="alert alert-info mt-3 mb-0" role="status">{aviso}</p>}
              <button className="btn btn-link w-100 mt-2" disabled={ocupado} onClick={cambiarFormulario}>
                {textoCambiar}
              </button>
              {!registro && (
                <button className="btn btn-sm btn-link w-100" disabled={ocupado} onClick={recuperar}>
                  Recuperar contraseña
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
