/*
 * PROYECTAEC — acompañamiento para Fases 2 y 3 (propuesta en revisión).
 * Extiende la pestaña existente, preserva Investigación y separa registros por equipo.
 * No añade servicios externos ni sincronización entre dispositivos.
 */
(function () {
  "use strict";

  const CONFIG = {
    desarrollo: {
      titulo: "Fase 2. Desarrollo y creación",
      proposito: "Transformar lo investigado en una producción original, con decisiones, pruebas, retroalimentación y mejoras.",
      criterios: [
        "Aplicación y comprensión de los hallazgos investigados",
        "Originalidad y autoría de las decisiones creativas",
        "Experimentación, borradores y mejoras justificadas",
        "Organización y contribuciones del equipo",
        "Participación accesible y apoyos pertinentes"
      ],
      campos: [
        ["productoPlan", "Producto y propósito de aprendizaje", "¿Qué elaborará el equipo y qué conocimientos demostrará?"],
        ["aplicacion", "Hallazgos de Investigación que se aplicarán", "Indica tres ideas que deben verse reflejadas en el producto."],
        ["roles", "Responsabilidades de los integrantes", "Distribuye las tareas y registra contribuciones concretas."],
        ["materiales", "Materiales, tiempos y recursos disponibles", "Prioriza recursos accesibles y alternativas de bajo costo."],
        ["borrador", "Primera versión o prueba del producto", "¿Qué se creó primero? Indica fecha, boceto, enlace o registro."],
        ["avances", "Avances y dificultades observadas", "Describe lo que ocurrió, evitando confundir propuestas con acciones realizadas."],
        ["retroalimentacion", "Retroalimentación docente y entre pares", "¿Qué recomendación recibieron y por qué?"],
        ["mejoras", "Cambios realizados después de la retroalimentación", "Explica cómo cambió el producto y qué se aprendió del error."],
        ["participacion", "Aportaciones individuales verificables", "Describe tareas observadas o respaldadas por evidencias."],
        ["apoyos", "Apoyos pedagógicos y alternativas de expresión", "Describe estrategias concretas, sin escribir diagnósticos médicos."],
        ["evidencias", "Evidencias conservadas", "Nombra fotografías, archivos, borradores o enlaces accesibles."]
      ],
      bloques: [
        ["1. Planificación del producto", ["productoPlan", "aplicacion", "roles", "materiales"]],
        ["2. Construcción, revisión y mejora", ["borrador", "avances", "retroalimentacion", "mejoras"]],
        ["3. Contribuciones e inclusión", ["participacion", "apoyos", "evidencias"]]
      ],
      indicadores: [
        "El producto responde a los hallazgos investigados.",
        "Cada integrante dispone de una responsabilidad identificable.",
        "Se conserva evidencia de una prueba, borrador o primera versión.",
        "La retroalimentación genera una decisión o mejora documentada.",
        "Se ofrecen apoyos sin restringir anticipadamente la participación."
      ]
    },
    socializacion: {
      titulo: "Fase 3. Socialización y reflexión",
      proposito: "Comunicar el aprendizaje ante una audiencia auténtica, garantizar intervenciones significativas y reflexionar sobre el proceso.",
      criterios: [
        "Comprensión y explicación de los contenidos trabajados",
        "Claridad de la comunicación en modalidades accesibles",
        "Participación y distribución de intervenciones",
        "Uso del producto y de evidencias para sustentar conclusiones",
        "Reflexión, aprendizaje a partir del error y autoevaluación"
      ],
      campos: [
        ["modalidad", "Modalidad de presentación", "Feria, podcast, exposición, muestra audiovisual, galería u otra."],
        ["fechaPresentacion", "Fecha y público previsto", "Indica la fecha prevista o efectiva; identifica claramente cuál."],
        ["guion", "Secuencia de intervenciones y mensaje central", "¿Cómo explicarán lo investigado y las decisiones del producto?"],
        ["roles", "Intervenciones y responsabilidades por integrante", "No asignes tareas únicamente por las dificultades del estudiante."],
        ["ensayos", "Ensayos y retroalimentación de la comunicación", "¿Qué aspectos se practicaron y qué se corrigió?"],
        ["apoyos", "Alternativas para participar y apoyos aplicados", "Guion breve, explicación del material, demostración, apoyo visual u otra modalidad."],
        ["evidencias", "Evidencias de socialización", "Registra fotos, audios, enlaces o productos; distingue previsto y realizado."],
        ["reflexionFinal", "Qué aprendió el equipo y qué mejoraría", "Incluye aprendizajes, desafíos, emociones y aportaciones de cada integrante."],
        ["acuerdos", "Próximos pasos y continuidad", "¿Qué cambiarían en una nueva implementación?"]
      ],
      bloques: [
        ["1. Preparación de la comunicación", ["modalidad", "fechaPresentacion", "guion", "roles"]],
        ["2. Ensayos y condiciones inclusivas", ["ensayos", "apoyos", "evidencias"]],
        ["3. Reflexión y continuidad", ["reflexionFinal", "acuerdos"]]
      ],
      indicadores: [
        "Se comunica con claridad el aprendizaje y no solo se exhibe un objeto.",
        "Las intervenciones de los integrantes están organizadas.",
        "Se permiten distintas formas de comunicar el conocimiento.",
        "Se documentan ensayos o retroalimentaciones previas.",
        "La reflexión final distingue los resultados alcanzados de lo pendiente."
      ]
    }
  };

  function h(value) { return escaparHtml(String(value == null ? "" : value)); }
  function equipoActual() { return proyectoActivo.grupos[grupoActivoIdx]; }

  function datosPorEquipo() {
    const grupo = equipoActual();
    if (!grupo.fasesPosteriores) {
      // Recuperación prudente: solo el primer equipo hereda registros antiguos
      // que en versiones previas estaban compartidos por todo el proyecto.
      const antiguos = grupoActivoIdx === 0 ? (proyectoActivo.fasesPosteriores || {}) : {};
      grupo.fasesPosteriores = {
        desarrollo: Object.assign({}, antiguos.desarrollo || {}),
        socializacion: Object.assign({}, antiguos.socializacion || {})
      };
    }
    ["desarrollo", "socializacion"].forEach(function (fase) {
      if (!grupo.fasesPosteriores[fase]) grupo.fasesPosteriores[fase] = {};
      const registro = grupo.fasesPosteriores[fase];
      if (!registro.checklist) registro.checklist = {};
      if (!registro.rubrica) registro.rubrica = {};
    });
    return grupo.fasesPosteriores;
  }

  function campoHtml(fase, definicion, datos) {
    const id = definicion[0], titulo = definicion[1], ayuda = definicion[2];
    return '<div class="form-group" style="margin-bottom:12px;">' +
      '<label class="field-label" for="fase_' + fase + '_' + id + '">' + h(titulo) + '</label>' +
      '<p class="help-text" style="margin:2px 0 5px;">' + h(ayuda) + '</p>' +
      '<textarea id="fase_' + fase + '_' + id + '" rows="3" oninput="actualizarFasePosterior(\'' + fase + '\', \'' + id + '\', this.value)">' +
      h(datos[id] || "") + '</textarea></div>';
  }

  function bloquesHtml(fase, datos) {
    const cfg = CONFIG[fase];
    return cfg.bloques.map(function (bloque, indice) {
      const campos = bloque[1].map(function (id) {
        return campoHtml(fase, cfg.campos.find(function (c) { return c[0] === id; }), datos);
      }).join("");
      return '<details class="session-box" ' + (indice === 0 ? 'open' : '') + '>' +
        '<summary>' + h(bloque[0]) + '</summary>' +
        '<div class="session-content">' + campos + '</div></details>';
    }).join("");
  }

  function checklistHtml(fase, datos) {
    const opciones = ["No observado", "Cumple", "En proceso", "Requiere apoyo"];
    const filas = CONFIG[fase].indicadores.map(function (texto, idx) {
      const seleccion = datos.checklist[idx] || "No observado";
      const opts = opciones.map(function (op) {
        return '<option value="' + h(op) + '" ' + (seleccion === op ? 'selected' : '') + '>' + h(op) + '</option>';
      }).join("");
      return '<tr><td>' + h(texto) + '</td><td><select onchange="actualizarCheckFaseProyecto(\'' +
        fase + '\',' + idx + ',this.value)">' + opts + '</select></td></tr>';
    }).join("");
    return '<div style="overflow-x:auto;"><table class="data-table"><thead><tr>' +
      '<th>Indicador observable</th><th>Seguimiento docente</th></tr></thead><tbody>' +
      filas + '</tbody></table></div>';
  }

  function estadoRubrica(datos, fase) {
    const valores = CONFIG[fase].criterios.map(function (_, i) {
      return Number(datos.rubrica[i] || 0);
    });
    const respondidos = valores.filter(function (v) { return v >= 1 && v <= 4; }).length;
    return {
      respondidos: respondidos,
      completo: respondidos === valores.length,
      nota: valores.reduce(function (sum, v) { return sum + v; }, 0) / 2
    };
  }

  function rubricaHtml(fase, datos) {
    const niveles = ["Sin evaluar", "1 - Inicial", "2 - En proceso", "3 - Logrado", "4 - Destacado"];
    const filas = CONFIG[fase].criterios.map(function (criterio, indice) {
      const valor = String(datos.rubrica[indice] || "0");
      const opciones = niveles.map(function (n, i) {
        return '<option value="' + i + '" ' + (valor === String(i) ? 'selected' : '') + '>' + h(n) + '</option>';
      }).join("");
      return '<tr><td>' + h(criterio) + '</td><td><select onchange="actualizarRubricaFaseProyecto(\'' +
        fase + '\',' + indice + ',this.value)">' + opciones + '</select></td></tr>';
    }).join("");
    const estado = estadoRubrica(datos, fase);
    const resumen = estado.completo
      ? "Evaluación completa: " + estado.nota.toFixed(2).replace(".", ",") + " / 10"
      : "Evaluación pendiente: " + estado.respondidos + " de 5 criterios valorados (no se asigna nota final aún)";
    return '<h4>Rúbrica formativa de ' + h(fase === "desarrollo" ? "Desarrollo" : "Socialización") + '</h4>' +
      '<p class="help-text">Cinco criterios de hasta 2 puntos cada uno. Un apoyo pedagógico pertinente no implica una penalización automática.</p>' +
      '<div style="overflow-x:auto;"><table class="data-table"><thead><tr><th>Criterio</th><th>Valoración</th></tr></thead>' +
      '<tbody>' + filas + '</tbody></table></div>' +
      '<div class="banner-info"><strong>' + h(resumen) + '</strong></div>';
  }

  function faseHtml(fase, datos, notaInvestigacion) {
    const cfg = CONFIG[fase], grupo = equipoActual();
    const inicio = fase === "desarrollo"
      ? '<p><strong>Producto previsto desde Investigación:</strong> ' + h(grupo.productoFinal || "Por definir") + '</p>' +
        '<p><strong>Resultado de Investigación:</strong> ' + h(notaInvestigacion) + '</p>'
      : '<p><strong>Antes de presentar:</strong> comprueba que cada integrante pueda explicar alguna decisión o aprendizaje.</p>';
    const botonFase = fase === "desarrollo" ? "Desarrollo" : "Socialización";
    return '<section class="group-config-card" style="border-left-color:' +
      (fase === "desarrollo" ? 'var(--secondary)' : 'var(--primary)') + ';">' +
      '<h3>' + h(cfg.titulo) + ' — ' + h(grupo.letra) + '</h3>' +
      '<p class="help-text">' + h(cfg.proposito) + '</p>' + inicio +
      bloquesHtml(fase, datos) +
      '<details class="session-box"><summary>4. Seguimiento y evaluación de esta fase</summary>' +
      '<div class="session-content">' + checklistHtml(fase, datos) + rubricaHtml(fase, datos) + '</div></details>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">' +
      '<button type="button" class="btn btn-secondary" onclick="imprimirFaseProyecto(\'' + fase + '\',\'guia\')">Imprimir guía para el equipo</button>' +
      '<button type="button" class="btn btn-outline" onclick="imprimirFaseProyecto(\'' + fase + '\',\'seguimiento\')">Imprimir seguimiento y evaluación</button>' +
      '<button type="button" class="btn btn-outline" onclick="cambiarFaseActualProyecto(\'' + botonFase + '\')">Marcar fase actual: ' + botonFase + '</button>' +
      '</div></section>';
  }

  window.renderizarPestanaContinuarFases = function () {
    if (!proyectoActivo) return "";
    const datos = datosPorEquipo(), grupo = equipoActual();
    const investigacion = calcularNotaRubrica(grupo.evaluacion.niveles);
    return '<div class="panel">' +
      '<h2 style="margin-top:0;color:var(--primary);">Desarrollo y Socialización — ' + h(grupo.letra) + '</h2>' +
      '<div class="banner-info"><strong>Se mantienen tus registros de Investigación.</strong> ' +
      'Las fases 2 y 3 se registran por separado para cada equipo y se guardan automáticamente en este navegador. ' +
      'Guarda también un respaldo JSON cuando termines una sesión.</div>' +
      '<p class="help-text">No incluyas diagnósticos médicos ni información sensible de estudiantes. ' +
      'Registra apoyos pedagógicos, contribuciones y evidencias observables.</p>' +
      faseHtml("desarrollo", datos.desarrollo, investigacion.texto) +
      faseHtml("socializacion", datos.socializacion, investigacion.texto) +
      '</div>';
  };

  window.actualizarFasePosterior = function (fase, campo, valor) {
    if (!CONFIG[fase] || !proyectoActivo) return;
    datosPorEquipo()[fase][campo] = valor;
    programarAutoguardado();
  };

  window.actualizarCheckFaseProyecto = function (fase, indice, valor) {
    if (!CONFIG[fase] || !proyectoActivo) return;
    datosPorEquipo()[fase].checklist[indice] = valor;
    programarAutoguardado();
  };

  window.actualizarRubricaFaseProyecto = function (fase, indice, valor) {
    if (!CONFIG[fase] || !proyectoActivo) return;
    datosPorEquipo()[fase].rubrica[indice] = valor;
    programarAutoguardado();
    // Actualización únicamente al cambiar la selección, nunca mientras se escribe.
    cambiarPestanaProyecto("fases");
  };

  window.imprimirFaseProyecto = function (fase, tipo) {
    if (!proyectoActivo || !CONFIG[fase]) return;
    const datos = datosPorEquipo()[fase], grupo = equipoActual(), cfg = CONFIG[fase];
    const cabecera = '<div class="doc-header"><h1>PROYECTAEC — ' + h(cfg.titulo) + '</h1>' +
      '<p><strong>Proyecto:</strong> ' + h(proyectoActivo.nombre) + '</p>' +
      '<p><strong>Docente:</strong> ' + h(proyectoActivo.docenteNombre) +
      ' | <strong>Grado:</strong> ' + h(proyectoActivo.grado) +
      ' | <strong>Equipo:</strong> ' + h(grupo.letra) + '</p>' +
      '<p><strong>Integrantes:</strong> ' + h(grupo.integrantes || "Por completar") + '</p></div>';
    const contenidos = cfg.campos.map(function (campo, i) {
      const v = datos[campo[0]] || "";
      const ayuda = tipo === "guia"
        ? '<p style="font-size:10pt;">' + h(campo[2]) + '</p>' +
          '<div class="write-lines"></div><div class="write-lines"></div>'
        : '<div class="text-block">' + h(v || "Sin registro") + '</div>';
      return '<div class="sec-box"><strong>' + (i + 1) + '. ' + h(campo[1]) + '</strong>' + ayuda + '</div>';
    }).join("");
    let evaluacion = "";
    if (tipo === "seguimiento") {
      const filas = cfg.criterios.map(function (texto, i) {
        const nivel = Number(datos.rubrica[i] || 0);
        return '<tr><td>' + h(texto) + '</td><td>' + (nivel || "Pendiente") + '</td></tr>';
      }).join("");
      const lista = cfg.indicadores.map(function (texto, i) {
        return '<tr><td>' + h(texto) + '</td><td>' + h(datos.checklist[i] || "No observado") + '</td></tr>';
      }).join("");
      const est = estadoRubrica(datos, fase);
      evaluacion = '<h3>Indicadores de seguimiento</h3><table class="work-table"><tbody>' +
        lista + '</tbody></table><h3>Rúbrica</h3><table class="work-table"><tbody>' +
        filas + '</tbody></table><p><strong>Nota final:</strong> ' +
        (est.completo ? h(est.nota.toFixed(2).replace(".", ",") + " / 10") : "Pendiente (rúbrica incompleta)") + '</p>';
    }
    const cierre = '<p style="font-size:10pt;"><em>Instrumento de planificación y seguimiento. ' +
      'La valoración debe basarse en contribuciones verificables y en apoyos pertinentes.</em></p>';
    abrirVentanaImpresionLista("PROYECTAEC " + cfg.titulo + " - " + grupo.letra,
      cabecera + '<p><strong>Propósito:</strong> ' + h(cfg.proposito) + '</p>' +
      contenidos + evaluacion + cierre, false);
  };
})();
