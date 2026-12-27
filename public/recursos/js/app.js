//ahi va asta arriba del todo
/* ReciclaTech · núcleo del sitio: cabecera, menú, pie, control de acceso por perfil y utilidades.
 * Cada página declara en <body>:
 *   data-pagina = nombre de la página      data-menu = opción activa del menú
 *   data-acceso = libre | invitado | usuario | admin
 */
const App = (() => {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Iconos de línea (SVG en línea, sin recursos externos).
  const TRAZOS = {
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    buscar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    filtro: '<path d="M4 6h16M7 12h10M10 18h4"/><circle cx="8" cy="6" r="1.6" fill="currentColor" stroke="none"/><circle cx="16" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="18" r="1.6" fill="currentColor" stroke="none"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    reciclar: '<path d="m7 19-3-3 3-3"/><path d="M4 16h9a4 4 0 0 0 3.5-2"/><path d="m17 5 3 3-3 3"/><path d="M20 8h-9a4 4 0 0 0-3.5 2"/><path d="m9 15 3-3 3 3"/>',
    escudo: '<path d="M12 3 5 6v6c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    luna: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
    inicio: '<path d="m3 10 9-7 9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>',
    edificio: '<path d="M4 21V5l8-3 8 3v16"/><path d="M2 21h20"/><path d="M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4"/>',
    capas: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/><path d="m3 17.5 9 5 9-5"/>',
    mapa: '<path d="m9 4-6 2v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/>',
    bandera: '<path d="M5 21V4"/><path d="M5 5c4-2 8 2 14 0v9c-6 2-10-2-14 0"/>',
    usuarios: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5 6.5-5s5.9 1.6 6.5 5"/><path d="M16 5.2a3.4 3.4 0 0 1 0 5.6M18 15.3c2 .7 3.2 2.2 3.5 4.7"/>',
    documento: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    alerta: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 10v4M12 17.5v.5"/>',
    corazon: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    rayo: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>',
    telefono: '<path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
    ojo: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    'ojo-off': '<path d="m3 3 18 18"/><path d="M10.6 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.5 6.9A17.3 17.3 0 0 0 2 12s3.6 7 10 7c1.7 0 3.2-.4 4.5-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    camion: '<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    hoja: '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15"/><path d="M5 19c3-5 7-8 11-10"/>',
    grafico: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    correo: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    llave: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l2 2M14 9l2 2"/>'
  };
  const icono = (nombre, clase) => '<svg class="ico' + (clase ? ' ' + clase : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (TRAZOS[nombre] || '') + '</svg>';
  const parametro = (n) => new URLSearchParams(location.search).get(n);
  const archivoActual = () => location.pathname.split('/').pop() || 'Index.html';
  const seccionActual = () => location.pathname.split('/').slice(-2, -1)[0];
  const enSeccion = (seccion, archivo) => seccionActual() === seccion
    ? archivo
    : '../' + seccion + '/' + archivo;
  const rutaPublica = (archivo) => enSeccion('publico', archivo);
  const rutaUsuario = (archivo) => enSeccion('usuarios', archivo);
  const rutaAdmin = (archivo) => enSeccion('admin', archivo);
  const menuPorRol = (rol) => rol === 'admin'
    ? rutaAdmin('MenuAdmin.html')
    : rutaUsuario('MenuUsuario.html');

  // avisos directos mi pa
  function aviso(msg, tipo) {
    let c = document.getElementById('aviso');
    if (!c) { c = document.createElement('div'); c.id = 'aviso'; c.setAttribute('aria-live', 'polite'); document.body.appendChild(c); }
    const t = document.createElement('div');
    t.className = 'toast ' + (tipo || '');
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => t.remove(), 4500);
  }
  function avisoDiferido(msg, tipo) { try { sessionStorage.setItem('reciclatech_aviso', JSON.stringify({ msg, tipo })); } catch (e) { /* nada */ } }
  function mostrarAvisoPendiente() {
    try {
      const v = sessionStorage.getItem('reciclatech_aviso');
      if (v) { sessionStorage.removeItem('reciclatech_aviso'); const a = JSON.parse(v); aviso(a.msg, a.tipo); }
    } catch (e) { /* nada */ }
  }

  //por si un usuario pendejo se quiere colar en donde no
  function guardia(acceso) {
    const s = API.sesion();
    if (acceso === 'invitado' && s) { location.replace(menuPorRol(s.rol)); return false; }
    if ((acceso === 'usuario' || acceso === 'admin') && !s) {
      avisoDiferido('Inicia sesión para continuar.', 'error');
      const seccion = seccionActual();
      const destino = seccion === 'publico'
        ? archivoActual() + location.search
        : '../' + seccion + '/' + archivoActual() + location.search;
      location.replace(rutaPublica('Login.html') + '?next=' + encodeURIComponent(destino));
      return false;
    }
    if (acceso === 'usuario' && s.rol !== 'usuario') { avisoDiferido('Esa sección es solo para usuarios registrados.', 'error'); location.replace(menuPorRol(s.rol)); return false; }
    if (acceso === 'admin' && s.rol !== 'admin') { avisoDiferido('No tienes permiso para entrar al panel de administración.', 'error'); location.replace(menuPorRol(s.rol)); return false; }
    return true;
  }

  //aqui esta lo bueno lo cabron de todo el pie la cabezita y todo aca bn aca
  const enlace = (href, texto, activo) =>
    '<a href="' + href + '"' + (activo === href ? ' class="activo" aria-current="page"' : '') + '>' + texto + '</a>';

  function pintarCabecera(s, activo) {
    let nav; let acc;
    if (s && s.rol === 'admin') {
      nav = enlace(menuPorRol('admin'), 'Panel de administración', activo) +
        enlace(rutaUsuario('Consulta.html'), 'Ver sitio público', activo);
      acc = '<span class="saludo">Administrador</span><button class="btn sec" id="btn-salir" type="button">Cerrar sesión</button>';
    } else if (s) {
      nav = enlace(rutaUsuario('MenuUsuario.html'), 'Inicio', activo) + enlace(rutaUsuario('Consulta.html'), 'Centros', activo) +
        enlace(rutaUsuario('Buscar.html'), 'Buscar puntos', activo) + enlace(rutaUsuario('Horarios.html'), 'Horarios', activo) +
        enlace(rutaUsuario('Reporte.html'), 'Reportar', activo);
      acc = '<span class="saludo">Hola, ' + esc(s.nombre.split(' ')[0]) + '</span><button class="btn sec" id="btn-salir" type="button">Cerrar sesión</button>';
    } else {
      nav = enlace(rutaPublica('Index.html'), 'Inicio', activo) + enlace(rutaUsuario('Buscar.html'), 'Buscar puntos', activo) +
        enlace(rutaUsuario('Consulta.html'), 'Centros de acopio', activo) + enlace(rutaUsuario('Horarios.html'), 'Horarios', activo);
      acc = '<a class="btn sec" href="' + rutaPublica('Login.html') + '">Iniciar sesión</a><a class="btn" href="' +
        rutaPublica('Registro.html') + '">Registrarse</a>';
    }
    const destino = s ? menuPorRol(s.rol) : rutaPublica('Index.html');
    const botonTema = '<button class="btn-tema" id="btn-tema" type="button" aria-label="Activar modo oscuro" aria-pressed="false">' + icono('luna') + '<span>Oscuro</span></button>';
    return '<div class="cabecera-in"><a class="logo" href="' + destino + '" aria-label="ReciclaTech"><img class="logo-marca" src="/recursos/imagenes/logo.png" alt="" aria-hidden="true">eciclaTech</a>' +
      '<button class="menu-toggle" id="btn-menu" type="button" aria-label="Abrir menú" aria-expanded="false">' + icono('filtro') + ' Menú</button>' +
      '<nav class="nav" aria-label="Principal">' + nav + '</nav><div class="acciones">' + acc + botonTema + '</div></div>';
  }

  function pintarMenuAdmin(activo) {
    const items = [['MenuAdmin.html', 'Inicio', 'inicio'], ['AdmPuntos.html', 'Puntos de recepción', 'edificio'], ['Ficha.html', 'Ficha del punto', 'escudo'],
      ['AdmResiduos.html', 'Tipos de residuos', 'capas'], ['AdmHorarios.html', 'Horarios', 'reloj'], ['AdmUbicacion.html', 'Ubicación', 'mapa'],
      ['AdmReportes.html', 'Reportes', 'bandera']];
    return '<p class="menu-admin-titulo">Administración</p>' + items.map((i) =>
      '<a href="' + rutaAdmin(i[0]) + '"' + (activo === i[0] ? ' class="activo" aria-current="page"' : '') + '>' + icono(i[2]) + i[1] + '</a>').join('');
  }

  function pintarPie(s) {
    const explorar = [['pub:Index.html', 'Inicio'], ['usu:Buscar.html', 'Buscar puntos'], ['usu:Consulta.html', 'Centros de acopio'], ['usu:Horarios.html', 'Horarios'], ['usu:Filtro.html', 'Filtrar por dispositivo']];
    const cuenta = s
      ? [['menu:' + menuPorRol(s.rol), 'Mi panel'], ['Reporte.html', 'Generar reporte']]
        .concat(s.rol === 'admin' ? [['admin:MenuAdmin.html', 'Administración']] : [])
      : [['pub:Login.html', 'Iniciar sesión'], ['pub:Registro.html', 'Crear cuenta'], ['Reporte.html', 'Generar reporte']];
    const urlCuenta = (clave) => clave.startsWith('menu:') ? clave.slice(5) : clave.startsWith('admin:') ? rutaAdmin(clave.slice(6)) : clave.startsWith('pub:') ? rutaPublica(clave.slice(4)) : rutaUsuario(clave);
    return '<div class="pie-in">' +
      '<div><a class="pie-marca" href="' + rutaPublica('Index.html') + '"><img src="/recursos/imagenes/logo.png" alt="">eciclaTech</a>' +
      '<p class="pie-desc">Localiza centros de acopio de residuos electrónicos en la Ciudad de México, filtra por tipo de dispositivo y reporta incidencias para mantener la información al día.</p></div>' +
      '<div><h4>Explorar</h4>' + explorar.map((i) => '<a class="pie-enlace" href="' + (i[0].startsWith('pub:') ? rutaPublica(i[0].slice(4)) : rutaUsuario(i[0].slice(4))) + '">' + i[1] + '</a>').join('') + '</div>' +
      '<div><h4>Cuenta</h4>' + cuenta.map((i) => '<a class="pie-enlace" href="' + urlCuenta(i[0]) + '">' + i[1] + '</a>').join('') +
      '<a class="pie-enlace" href="https://github.com/DEADPOOY/reciclame_esta" target="_blank" rel="noopener">Repositorio en GitHub</a></div>' +
      '</div><div class="pie-base"><span>© ' + new Date().getFullYear() + ' ReciclaTech · Proyecto escolar</span><span>Hecho en la Ciudad de México</span></div>';
  }

  function armarLayout() {
    const b = document.body; const s = API.sesion(); const activo = b.dataset.menu || '';
    const cab = document.getElementById('cabecera');
    if (cab) { cab.className = 'cabecera'; cab.innerHTML = pintarCabecera(s, activo); }
    const lateral = document.getElementById('menu-admin');
    if (lateral) { lateral.className = 'menu-admin'; lateral.innerHTML = pintarMenuAdmin(activo); }
    const pie = document.getElementById('pie');
    if (pie) { pie.className = 'pie'; pie.innerHTML = pintarPie(s); }
    // Los huecos <span data-ico="nombre"> se reemplazan por su icono SVG en línea.
    document.querySelectorAll('[data-ico]').forEach((hueco) => {
      hueco.outerHTML = icono(hueco.dataset.ico, hueco.dataset.icoClase || '');
    });
    // Botones para mostrar u ocultar la contraseña en los formularios de acceso.
    document.querySelectorAll('.ver-pass').forEach((b) => {
      const input = b.closest('.campo-password') ? b.closest('.campo-password').querySelector('input') : null;
      if (!input) return;
      const pintarBoton = () => {
        const visible = input.type === 'text';
        b.innerHTML = icono(visible ? 'ojo-off' : 'ojo');
        b.setAttribute('aria-label', visible ? 'Ocultar contraseña' : 'Mostrar contraseña');
        b.setAttribute('aria-pressed', visible ? 'true' : 'false');
      };
      b.addEventListener('click', () => { input.type = input.type === 'password' ? 'text' : 'password'; pintarBoton(); input.focus(); });
      pintarBoton();
    });
    const salir = document.getElementById('btn-salir');
    if (salir) salir.addEventListener('click', () => ejecutar(async () => {
      await API.cerrarSesion();
      location.href = rutaPublica('Index.html');
    }));
    const tog = document.getElementById('btn-menu');
    if (tog) tog.addEventListener('click', () => {
      const abierta = cab.classList.toggle('abierta'); tog.setAttribute('aria-expanded', abierta ? 'true' : 'false');
    });
    const btnTema = document.getElementById('btn-tema');
    if (btnTema) {
      const sincronizarTema = () => {
        const oscuro = document.documentElement.dataset.tema === 'oscuro';
        btnTema.innerHTML = icono(oscuro ? 'sol' : 'luna') + '<span>' + (oscuro ? 'Claro' : 'Oscuro') + '</span>';
        btnTema.setAttribute('aria-label', oscuro ? 'Activar modo claro' : 'Activar modo oscuro');
        btnTema.setAttribute('aria-pressed', oscuro ? 'true' : 'false');
        btnTema.title = oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
      };
      btnTema.addEventListener('click', () => {
        if (window.Tema) window.Tema.alternar();
        else {
          const raiz = document.documentElement;
          const nuevo = raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
          raiz.dataset.tema = nuevo;
          raiz.style.colorScheme = nuevo === 'oscuro' ? 'dark' : 'light';
          try { localStorage.setItem('reciclatech_tema', nuevo); } catch (e) { /* nada */ }
        }
        sincronizarTema();
      });
      window.addEventListener('storage', (ev) => {
        if (ev.key !== 'reciclatech_tema') return;
        const nuevo = ev.newValue === 'oscuro' ? 'oscuro' : 'claro';
        if (window.Tema) window.Tema.aplicar(nuevo);
        else document.documentElement.dataset.tema = nuevo;
        sincronizarTema();
      });
      sincronizarTema();
    }
  }
// no pienso explicar lo anterior porque se netiende y alch ya me dio hueva pa

  // aqui esta lo mero bueno loq eu ocupan las paginas y el pinche mapa de meirda
  const chipsResiduos = (p, max) => {
    const lista = Array.isArray(p.residuos) ? p.residuos : [];
    const visibles = max ? lista.slice(0, max) : lista;
    const resto = lista.length - visibles.length;
    const html = visibles.map((id) => '<span class="chip">' + esc(API.nombreResiduo(id)) + '</span>').join('') +
      (resto > 0 ? '<span class="chip chip-mas" title="Este centro recibe ' + lista.length + ' tipos de residuos">+' + resto + ' más</span>' : '');
    return html || '<span class="suave chico">Sin tipos de residuo registrados</span>';
  };
  const badgeFicha = (p) => p.ficha.estado === 'verificada'
    ? '<span class="insignia ok">Ficha verificada</span>' : '<span class="insignia pend">Ficha pendiente</span>';
  // Tarjeta de centro de acopio reutilizable en inicio, búsqueda y filtros.
  const tarjetaPunto = (p, extra) => '<article class="punto-card" data-id="' + p.id + '">' +
    '<div class="punto-card-top"><div class="punto-ico">' + icono('edificio') + '</div>' +
    '<div class="punto-info"><h3>' + esc(p.nombre) + '</h3>' +
    '<p class="punto-dir">' + icono('pin') + '<span>' + esc(API.dirCompleta(p)) + '</span></p></div>' +
    (extra || '') + '</div>' +
    '<div class="chips">' + chipsResiduos(p, 4) + '</div>' +
    '<div class="acciones-card"><span class="suave chico">' + esc(p.alcaldia || 'CDMX') + '</span>' +
    '<span><a class="btn sec chico" href="' + rutaUsuario('Punto.html?id=' + p.id) + '">Ver información</a></span></div></article>';
  const coordenadasValidas = (p) => p && p.lat != null && p.lng != null &&
    Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng));
  const consultaMapa = (p) => {
    if (coordenadasValidas(p)) return p.lat + ',' + p.lng;
    if (!p || !API.tieneUbicacion(p)) return 'Ciudad de México';
    return p.cp + ', Ciudad de México';
  };
  const urlMapa = (p) => 'https://www.google.com/maps/embed?origin=mfe&pb=!1m2!2m1!1s' +
    encodeURIComponent(consultaMapa(p));
  const urlMapaGrande = (p) => 'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(consultaMapa(p));

  /* ---------- punto más cercano a la ubicación del visitante ---------- */
  // Coordenadas aproximadas del centro de cada alcaldía. Se usan solo cuando el
  // punto no tiene latitud/longitud capturadas, para no dejar vacía la sección.
  const ALCALDIA_COORDS = {
    'Álvaro Obregón': [19.3593, -99.2033],
    'Azcapotzalco': [19.4869, -99.1850],
    'Benito Juárez': [19.3984, -99.1577],
    'Coyoacán': [19.3467, -99.1617],
    'Cuajimalpa de Morelos': [19.3650, -99.2930],
    'Cuauhtémoc': [19.4326, -99.1332],
    'Gustavo A. Madero': [19.4939, -99.1100],
    'Iztacalco': [19.3950, -99.0970],
    'Iztapalapa': [19.3550, -99.0620],
    'La Magdalena Contreras': [19.3333, -99.2333],
    'Miguel Hidalgo': [19.4300, -99.2000],
    'Milpa Alta': [19.1920, -99.0230],
    'Tláhuac': [19.2860, -99.0050],
    'Tlalpan': [19.2960, -99.1680],
    'Venustiano Carranza': [19.4333, -99.1000],
    'Xochimilco': [19.2570, -99.1040]
  };

  function coordenadasPunto(p) {
    if (coordenadasValidas(p)) return { lat: Number(p.lat), lng: Number(p.lng), exacta: true };
    const nombre = p.alcaldia || '';
    const clave = ALCALDIA_COORDS[nombre] ? nombre
      : Object.keys(ALCALDIA_COORDS).find((k) => API.norm(k) === API.norm(nombre));
    return clave ? { lat: ALCALDIA_COORDS[clave][0], lng: ALCALDIA_COORDS[clave][1], exacta: false } : null;
  }

  function distanciaKm(a, b) {
    const radio = 6371;
    const rad = (g) => g * Math.PI / 180;
    const dLat = rad(b.lat - a.lat);
    const dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * radio * Math.asin(Math.sqrt(h));
  }

  function iniciarPuntoCercano() {
    const boton = document.getElementById('btn-mi-ubicacion');
    if (!boton) return;
    const estado = document.getElementById('cerca-estado');
    const resultado = document.getElementById('cerca-resultado');
    const mostrar = (texto, tipo) => {
      if (!estado) return;
      estado.hidden = !texto;
      estado.className = 'mensaje ' + (tipo || 'info');
      estado.textContent = texto || '';
    };
    const mensajeGeo = (error) => {
      if (error && error.code === 1) return 'No diste permiso de ubicación. Actívalo en tu navegador o busca el centro manualmente.';
      if (error && error.code === 2) return 'Tu ubicación no está disponible en este momento. Intenta de nuevo o busca el centro manualmente.';
      if (error && error.code === 3) return 'La búsqueda de tu ubicación tardó demasiado. Intenta de nuevo.';
      return 'No pudimos obtener tu ubicación. Busca el centro manualmente.';
    };

    function pintar(pos) {
      const usuario = { lat: pos.latitude, lng: pos.longitude };
      const candidatos = API.verificados()
        .map((p) => ({ p, c: coordenadasPunto(p) }))
        .filter((x) => x.c)
        .map((x) => ({ p: x.p, c: x.c, km: distanciaKm(usuario, x.c) }))
        .sort((a, b) => a.km - b.km);

      if (!candidatos.length) {
        mostrar('Todavía no hay centros verificados con ubicación registrada. Prueba a buscar uno manualmente.', 'error');
        resultado.innerHTML = '<a class="btn sec chico" href="' + rutaUsuario('Buscar.html') + '">Buscar centros</a>';
        return;
      }

      const mejor = candidatos[0];
      const aproximada = mejor.c.exacta ? '' : ' aprox.';
      const mapa = urlMapaGrande(mejor.p);
      mostrar('', 'info');
      resultado.innerHTML = '<article class="punto-card cerca-card">' +
        '<div class="punto-card-top"><div class="punto-ico">' + icono('pin') + '</div>' +
        '<div class="punto-info"><div class="cerca-titulo"><h3>' + esc(mejor.p.nombre) + '</h3>' +
        '<span class="insignia ok">A ' + mejor.km.toFixed(1) + ' km' + aproximada + '</span></div>' +
        '<p class="punto-dir">' + esc(API.dirCompleta(mejor.p)) + '</p></div></div>' +
        '<div class="chips">' + chipsResiduos(mejor.p, 4) + '</div>' +
        '<div class="acciones-card"><span></span>' +
        '<span><a class="btn sec chico" href="' + rutaUsuario('Punto.html?id=' + mejor.p.id) + '">Ver información</a> ' +
        '<a class="btn chico" href="' + mapa + '" target="_blank" rel="noopener">Cómo llegar</a></span></div>' +
        (mejor.c.exacta ? '' : '<p class="suave chico" style="margin:0">La distancia es aproximada porque el centro aún no tiene coordenadas exactas; se calculó con el centro de su alcaldía.</p>') +
        '</article>';
    }

    boton.addEventListener('click', () => {
      if (!navigator.geolocation) {
        mostrar('Tu navegador no permite obtener la ubicación.', 'error');
        return;
      }
      boton.disabled = true;
      mostrar('Buscando tu ubicación…', 'info');
      navigator.geolocation.getCurrentPosition(
        (pos) => { boton.disabled = false; pintar(pos.coords); },
        (error) => {
          boton.disabled = false;
          mostrar(mensajeGeo(error), 'error');
          resultado.innerHTML = '<a class="btn sec chico" href="' + rutaUsuario('Buscar.html') + '">Buscar centros manualmente</a>';
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    });
  }
  const tablaHorario = (p) => {
    const hoy = (new Date().getDay() + 6) % 7;
    return '<div class="tabla-wrap"><table class="tabla-horario"><thead><tr><th>Día</th><th>Horario de atención</th></tr></thead><tbody>' +
      API.DIAS.map((d, i) => {
        const h = p.horarios[d];
        const valor = h && h.cerrado ? '<span class="chip">Cerrado</span>' : API.fmtDia(h);
        return '<tr' + (i === hoy ? ' class="hoy"' : '') + '><td>' + API.NOMBRE_DIA[d] + (i === hoy ? '<span class="etiqueta-hoy">Hoy</span>' : '') + '</td><td>' + valor + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  };
  const opcionesPuntos = (lista, sel, ph) => '<option value="">' + esc(ph || 'Seleccione un punto de recepción') + '</option>' +
    lista.map((p) => '<option value="' + p.id + '"' + (String(sel) === String(p.id) ? ' selected' : '') + '>' + esc(p.nombre) + '</option>').join('');
  const opcionesLista = (lista, sel, ph) => '<option value="">' + esc(ph) + '</option>' +
    lista.map((x) => '<option' + (sel === x ? ' selected' : '') + '>' + esc(x) + '</option>').join('');

  /* validación de formularios: marca campos vacíos/ inválidos y muestra el texto bajo el campo */
  function marcar(campo, msg) {
    campo.classList.toggle('invalido', !!msg);
    campo.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const cont = campo.closest('.campo') || campo.parentElement;
    const e = cont ? cont.querySelector('.error-campo') : null;
    if (e) e.textContent = msg || '';
  }
  function limpiarMarcas(form) { form.querySelectorAll('.invalido').forEach((c) => marcar(c, '')); }
  function requerido(campo, msg) {
    const vacio = !String(campo.value).trim();
    marcar(campo, vacio ? (msg || 'Este campo es obligatorio.') : '');
    return !vacio;
  }
  function mensaje(id, texto, tipo) {
    const m = document.getElementById(id); if (!m) return;
    m.hidden = !texto; m.className = 'mensaje ' + (tipo || 'info'); m.textContent = texto || '';
  }

  async function iniciar() {
    try {
      await API.cargar();
      const acceso = document.body.dataset.acceso || 'libre';
      if (!guardia(acceso)) return;
      armarLayout();
      iniciarPuntoCercano();
      mostrarAvisoPendiente();
      const nombre = document.body.dataset.pagina;
      if (window.Paginas && window.Paginas[nombre]) window.Paginas[nombre]();
    } catch (error) {
      console.error(error);
      aviso('No fue posible conectar con ReciclaTech: ' + error.message, 'error');
    }
  }
  document.addEventListener('DOMContentLoaded', iniciar);

  function ejecutar(accion) {
    return Promise.resolve().then(accion).catch((error) => {
      console.error(error);
      aviso(error.message || 'La operación no pudo completarse.', 'error');
    });
  }

  return { esc, icono, parametro, aviso, avisoDiferido, menuPorRol, chipsResiduos, badgeFicha, tarjetaPunto, urlMapa, urlMapaGrande,
    tablaHorario, opcionesPuntos, opcionesLista, marcar, limpiarMarcas, requerido, mensaje, ejecutar
    };
})();
