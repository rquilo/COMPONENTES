import React from "react";
import SimpleReactValidator from "simple-react-validator";
import firebase, { baseDeDatos } from "./firebase";

export default class Formulario extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      nombre: "",
      correo: props.usuario.email || "",
      mensaje: "",
      consultas: [],
      aviso: "",
      cargando: true,
      guardando: false,
      borrando: "",
    };

    this.validador = new SimpleReactValidator({
      className: "text-danger small mt-1",
      messages: {
        required: "Campo obligatorio.",
        email: "Ingresa un correo válido.",
        min: "El campo :attribute debe tener al menos :min caracteres.",
        max: "El campo :attribute no puede superar :max caracteres.",
      },
    });

    // Cada usuario tiene su propia colección de consultas.
    this.consultasRef = baseDeDatos
      .collection("usuarios")
      .doc(props.usuario.uid)
      .collection("consultas");
  }

  componentDidMount() {
    // Al abrir el componente, escuchamos los datos de Firestore.
    this.dejarDeEscuchar = this.consultasRef.orderBy("fecha", "desc").onSnapshot(
      (resultado) => {
        const lista = [];
        resultado.forEach((documento) => {
          const datos = documento.data();
          lista.push({
            id: documento.id,
            nombre: datos.nombre,
            correo: datos.correo,
            mensaje: datos.mensaje,
          });
        });
        this.setState({ consultas: lista, cargando: false });
      },
      () => {
        this.setState({
          aviso: "No se pudieron cargar las consultas. Revisa la conexión con Firebase.",
          cargando: false,
        });
      }
    );
  }

  componentWillUnmount() {
    // Al salir de esta sección, dejamos de escuchar los cambios.
    if (this.dejarDeEscuchar) {
      this.dejarDeEscuchar();
    }
  }

  guardar = (evento) => {
    evento.preventDefault();

    if (!this.validador.allValid()) {
      this.validador.showMessages();
      // setState vuelve a dibujar el formulario y muestra los errores.
      this.setState({ aviso: "Revisa los campos del formulario." });
      return;
    }

    this.setState({ guardando: true, aviso: "" });

    const consulta = {
      nombre: this.state.nombre.trim(),
      correo: this.state.correo.trim(),
      mensaje: this.state.mensaje.trim(),
      fecha: firebase.firestore.FieldValue.serverTimestamp(),
    };

    this.consultasRef.add(consulta)
      .then(() => {
        this.validador.hideMessages();
        this.setState({
          nombre: "",
          mensaje: "",
          aviso: "Consulta guardada en Firestore.",
        });
      })
      .catch(() => {
        this.setState({ aviso: "No se pudo guardar. Revisa la conexión y vuelve a intentarlo." });
      })
      .finally(() => {
        this.setState({ guardando: false });
      });
  };

  eliminar = (id) => {
    this.setState({ borrando: id });

    this.consultasRef.doc(id).delete()
      .then(() => {
        this.setState({ aviso: "Consulta eliminada." });
      })
      .catch(() => {
        this.setState({ aviso: "No se pudo eliminar la consulta." });
      })
      .finally(() => {
        this.setState({ borrando: "" });
      });
  };

  render() {
    let textoGuardar = "Guardar consulta";
    if (this.state.guardando) {
      textoGuardar = "Guardando...";
    }

    let contenidoLista;
    if (this.state.cargando) {
      contenidoLista = <p role="status">Cargando consultas...</p>;
    } else if (this.state.consultas.length === 0) {
      contenidoLista = <p className="text-secondary">Todavía no has guardado consultas.</p>;
    } else {
      contenidoLista = (
        <ul className="list-group">
          {this.state.consultas.map((consulta) => {
            let textoEliminar = "Eliminar";
            if (this.state.borrando === consulta.id) {
              textoEliminar = "Eliminando...";
            }

            return (
              <li className="list-group-item" key={consulta.id}>
                <div className="d-flex justify-content-between align-items-start gap-3">
                  <h3 className="h6">{consulta.nombre}</h3>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    disabled={this.state.borrando !== ""}
                    onClick={() => this.eliminar(consulta.id)}
                  >
                    {textoEliminar}
                  </button>
                </div>
                <p className="small text-secondary mb-2">{consulta.correo}</p>
                <p className="mensaje mb-0">{consulta.mensaje}</p>
              </li>
            );
          })}
        </ul>
      );
    }

    return (
      <section>
        <h1 className="h3">Consulta sobre un producto</h1>
        <p className="text-secondary">
          Completa el formulario. Puedes revisar tus consultas guardadas más abajo.
        </p>

        <form className="card card-body mb-4" onSubmit={this.guardar} noValidate>
          <fieldset disabled={this.state.guardando}>
            <div className="mb-3">
              <label className="form-label" htmlFor="nombre">Nombre</label>
              <input
                id="nombre"
                className="form-control"
                maxLength="80"
                value={this.state.nombre}
                onChange={(evento) => this.setState({ nombre: evento.target.value })}
              />
              {this.validador.message("nombre", this.state.nombre.trim(), "required|min:2|max:80")}
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="correo-consulta">Correo electrónico</label>
              <input
                id="correo-consulta"
                type="email"
                className="form-control"
                maxLength="150"
                value={this.state.correo}
                onChange={(evento) => this.setState({ correo: evento.target.value })}
              />
              {this.validador.message("correo", this.state.correo.trim(), "required|email|max:150")}
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="mensaje">Mensaje</label>
              <textarea
                id="mensaje"
                className="form-control"
                rows="4"
                maxLength="1000"
                value={this.state.mensaje}
                onChange={(evento) => this.setState({ mensaje: evento.target.value })}
              />
              {this.validador.message("mensaje", this.state.mensaje.trim(), "required|min:10|max:1000")}
              <p className="form-text">Entre 10 y 1.000 caracteres.</p>
            </div>

            <button className="btn btn-primary">{textoGuardar}</button>
          </fieldset>
        </form>

        {this.state.aviso && (
          <p className="alert alert-info" role="status">{this.state.aviso}</p>
        )}
        <h2 className="h5">Mis consultas</h2>
        {contenidoLista}
      </section>
    );
  }
}
