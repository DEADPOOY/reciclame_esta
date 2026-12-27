//ahi va asta arriba del todo
/* el numero de lineas no es coincidencia xd */
window.Paginas = window.Paginas || {};
Object.assign(window.Paginas, (() => {
  const $ = (id) => document.getElementById(id);
  const E = App.esc;

  // ok me costo pero para que sea facil de entender voy a dejar de lado las groserias y payasadas y nos pondremos algo tecnicos

  /* esto va pa los jodidos*/
  // esto es pa los que no tienen sesion o una basica
  // Incluye la página de inicio, registro, login y la lógica compartida para autenticación.
  function Index() {
    $('form-inicio').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('q-inicio').value.trim();
      location.href = '../usuarios/Buscar.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    });

    const verificados = API.verificados();
    $('num-puntos').textContent = verificados.length;
    const alcaldias = new Set(verificados.map((p) => p.alcaldia).filter(Boolean));
    if ($('num-alcaldias')) $('num-alcaldias').textContent = alcaldias.size || 16;
    if ($('num-residuos')) $('num-residuos').textContent = API.residuos().length;

    // accesos rápidos a los tipos de residuo más comunes (con su id real)
    const chips = $('chips-rapidos');
    if (chips) {
      const populares = API.residuos().slice(0, 4);
      chips.innerHTML = populares.length
        ? '<span class="etiqueta">Populares:</span>' + populares.map((r) =>
          '<a class="chip-rapido" href="../usuarios/Filtro.html?tipos=' + encodeURIComponent(r.id) + '">' + E(r.nombre) + '</a>').join('')
        : '';
    }

    // muestra de centros verificados en la portada
    const destacados = $('destacados');
    if (destacados) {
      const muestra = verificados.slice(0, 6);
      destacados.innerHTML = muestra.length
        ? muestra.map((p) => App.tarjetaPunto(p)).join('')
        : '<div class="vacio">Todavía no hay centros de acopio verificados.</div>';
    }

    // si ya inició sesión, el banner invita a ir a su panel en lugar de registrarse
    const banner = $('banner-cuenta');
    const s = API.sesion();
    if (banner && s) {
      banner.innerHTML = '<div><h2>¡Hola de nuevo, ' + E(s.nombre.split(' ')[0]) + '!</h2>' +
        '<p>Tu cuenta está activa. Consulta centros de acopio, revisa horarios o genera un reporte desde tu panel personal.</p></div>' +
        '<div class="fila-botones"><a class="btn sec" href="' + App.menuPorRol(s.rol) + '">Ir a mi panel</a></div>';
    }
  }

  function Registro() {
    const f = $('form-registro');
    Validaciones.prepararRegistro(f);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!Validaciones.registro(f)) return;
      enviarCredenciales(f, true);
    });
    f.addEventListener('reset', () => { App.limpiarMarcas(f); App.mensaje('msg', ''); });
  }

  function Login() {
    const f = $('form-login');
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!Validaciones.login(f)) return;
      enviarCredenciales(f, false);
    });
    f.addEventListener('reset', () => { App.limpiarMarcas(f); App.mensaje('msg', ''); });
  }

  // Función compartida para registrar o iniciar sesión.
  // esto wuacha si eres mierdausuario o admin de los cabrones
  async function enviarCredenciales(form, registrar) {
    const boton = form.querySelector('[type="submit"]');
    boton.disabled = true;
    App.mensaje('msg', '');
    try {
      const datos = {
        email: form.email.value.trim(),
        password: form.password.value
      };
      if (registrar) await API.registrar(Object.assign(datos, { nombre: form.nombre.value }));
      else await API.login(datos);
      const session = API.sesion();
      if (!session) throw new Error('No se pudo crear tu perfil.');
      const next = App.parametro('next');
      const valido = next && /^(?:\.\.\/(?:admin|usuarios)\/)?[A-Za-z]+\.html(?:\?[\w=&%.-]*)?$/.test(next);
      location.href = valido ? next : App.menuPorRol(session.rol);
    } catch (error) {
      console.error(error);
      App.mensaje('msg', error.message || 'No se pudo completar el acceso.', 'error');
    } finally {
      boton.disabled = false;
    }
  }

  return { Index, Registro, Login };
})());
