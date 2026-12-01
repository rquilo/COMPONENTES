import React from "react";
import { almacenamiento } from "./firebase";
import { TIPOS_ARCHIVO, validarArchivo } from "./validarArchivo";

export default class Archivos extends React.Component {
  state = {
    archivo: null,
    archivos: [],
    progreso: 0,
    subiendo: false,
    cargando: true,
    borrando: "",
    aviso: "",
  };

  componentDidMount() {
    this.activo = true;
    this.ruta = "usuarios/" + this.props.usuario.uid;
    this.cargarArchivos();
  }

  componentWillUnmount() {
    // Cancelamos una subida pendiente si se sale de esta sección.
    this.activo = false;
    if (this.tareaSubida) {
      this.tareaSubida.cancel();
    }
  }

  cargarArchivos = async () => {
    try {
      const resultado = await almacenamiento.ref(this.ruta).listAll();
      const lista = [];

      // await espera la respuesta de Firebase antes de continuar.
      for (const referencia of resultado.items) {
        const datos = await referencia.getMetadata();
        const url = await referencia.getDownloadURL();
        let nombre = referencia.name;
        if (datos.customMetadata && datos.customMetadata.nombre) {
          nombre = datos.customMetadata.nombre;
        }

        lista.push({
          ruta: referencia.fullPath,
          nombre: nombre,
          size: datos.size,
          url: url,
        });
      }

      if (this.activo) {
        this.setState({ archivos: lista });
      }
    } catch {
      if (this.activo) {
        this.setState({ aviso: "No se pudieron cargar los archivos. Revisa la conexión con Firebase." });
      }
    } finally {
      if (this.activo) {
        this.setState({ cargando: false });
      }
    }
  };

  seleccionarArchivo = (evento) => {
    this.setState({
      archivo: evento.target.files[0],
      aviso: "",
    });
  };

  subir = (evento) => {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const archivo = this.state.archivo;
    const error = validarArchivo(archivo);

    if (error) {
      this.setState({ aviso: error });
      return;
    }

    this.setState({ aviso: "", progreso: 0, subiendo: true });

    // Reemplazamos símbolos del nombre y agregamos un identificador único.
    // Así, dos archivos con el mismo nombre no se reemplazan.
    const nombreSeguro = archivo.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const rutaArchivo = this.ruta + "/" + crypto.randomUUID() + "_" + nombreSeguro;
    const referencia = almacenamiento.ref(rutaArchivo);

    this.tareaSubida = referencia.put(archivo, {
      contentType: archivo.type,
      customMetadata: { nombre: archivo.name },
    });

    this.tareaSubida.on(
      "state_changed",
      (estado) => {
        const porcentaje = estado.bytesTransferred / estado.totalBytes * 100;
        if (this.activo) {
          this.setState({ progreso: Math.round(porcentaje) });
        }
      },
      (errorSubida) => {
        if (!this.activo) {
          return;
        }

        let mensaje = "No se pudo subir el archivo. Inténtalo nuevamente.";
        if (errorSubida.code === "storage/canceled") {
          mensaje = "Subida cancelada.";
        }
        this.tareaSubida = null;
        this.setState({ aviso: mensaje, subiendo: false });
      },
      () => {
        if (!this.activo) {
          return;
        }

        this.tareaSubida = null;
        formulario.reset();
        this.setState({
          aviso: "Archivo subido a Firebase Storage.",
          subiendo: false,
          archivo: null,
        });
        this.cargarArchivos();
      }
    );
  };

  cancelar = () => {
    if (this.tareaSubida) {
      this.tareaSubida.cancel();
    }
  };

  eliminar = (rutaArchivo) => {
    this.setState({ borrando: rutaArchivo });

    almacenamiento.ref(rutaArchivo).delete()
      .then(() => {
        if (this.activo) {
          this.setState({ aviso: "Archivo eliminado." });
          this.cargarArchivos();
        }
      })
      .catch(() => {
        if (this.activo) {
          this.setState({ aviso: "No se pudo eliminar el archivo." });
        }
      })
      .finally(() => {
        if (this.activo) {
          this.setState({ borrando: "" });
        }
      });
  };

  render() {
    let textoSubir = "Subir archivo";
    if (this.state.subiendo) {
      textoSubir = "Subiendo...";
    }

    let contenidoLista;
    if (this.state.cargando) {
      contenidoLista = <p role="status">Cargando archivos...</p>;
    } else if (this.state.archivos.length === 0) {
      contenidoLista = <p className="text-secondary">Todavía no has subido archivos.</p>;
    } else {
      contenidoLista = (
        <ul className="list-group">
          {this.state.archivos.map((archivo) => {
            let textoEliminar = "Eliminar";
            if (this.state.borrando === archivo.ruta) {
              textoEliminar = "Eliminando...";
            }
            const tamanioKB = Math.max(1, Math.ceil(archivo.size / 1024));

            return (
              <li className="list-group-item d-flex justify-content-between align-items-center gap-3 flex-wrap" key={archivo.ruta}>
                <div className="nombre-archivo">
                  <a href={archivo.url} target="_blank" rel="noreferrer">{archivo.nombre}</a>
                  <span className="d-block small text-secondary">
                    {tamanioKB} KB · Abrir o descargar
                  </span>
                </div>
                <button
                  className="btn btn-sm btn-outline-danger"
                  disabled={this.state.borrando !== ""}
                  onClick={() => this.eliminar(archivo.ruta)}
                >
                  {textoEliminar}
                </button>
              </li>
            );
          })}
        </ul>
      );
    }

    return (
      <section>
        <h1 className="h3">Mis archivos</h1>
        <p className="text-secondary">
          Guarda una imagen o un documento relacionado con los productos.
        </p>

        <form className="card card-body mb-4" onSubmit={this.subir}>
          <label className="form-label" htmlFor="archivo">Seleccionar archivo</label>
          <input
            id="archivo"
            type="file"
            className="form-control"
            accept={TIPOS_ARCHIVO.join(",")}
            disabled={this.state.subiendo}
            onChange={this.seleccionarArchivo}
          />
          <p className="form-text">JPG, PNG, WEBP, PDF o TXT. Tamaño máximo: 5 MB.</p>
          <div className="d-flex gap-2">
            <button className="btn btn-primary" disabled={this.state.subiendo}>
              {textoSubir}
            </button>
            {this.state.subiendo && (
              <button type="button" className="btn btn-outline-secondary" onClick={this.cancelar}>
                Cancelar
              </button>
            )}
          </div>

          {this.state.subiendo && (
            <div
              className="progress mt-3"
              role="progressbar"
              aria-label="Progreso de subida"
              aria-valuenow={this.state.progreso}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              {/* Solo el ancho depende del porcentaje que entrega Firebase. */}
              <div className="progress-bar" style={{ width: this.state.progreso + "%" }}>
                {this.state.progreso}%
              </div>
            </div>
          )}
        </form>

        {this.state.aviso && (
          <p className="alert alert-info" role="status">{this.state.aviso}</p>
        )}
        {contenidoLista}
      </section>
    );
  }
}
