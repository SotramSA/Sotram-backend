import type { Request } from 'express';

function val(s: any): string { return (s ?? '').toString(); }

// Construye el objeto respuestasPorEtiqueta a partir del body de la solicitud
export function buildRespuestasPorEtiquetaFromSolicitud(body: any): Record<string, string> {
  const v = body || {};
  const respuestas: Record<string, string> = {};

  // Información General
  respuestas['Fecha actual'] = new Date().toString();
  respuestas['Rol'] = val(v.tipoRol);
  respuestas['Codigo Cargo o Vehiculo'] = val(v.codigoVehiculo);
  respuestas['Primer Apellido'] = val(v.primerApellido);
  respuestas['Segundo Apellido'] = val(v.segundoApellido);
  respuestas['Nombres'] = val(v.nombres || v.nombre);
  respuestas['Dirección'] = val(v.direccion);
  respuestas['Ciudad'] = val(v.ciudad);
  respuestas['Telefono'] = val(v.telefono);
  respuestas['Correo'] = val(v.correo);
  respuestas['Fecha de nacimiento'] = val(v.fechaNacimiento);
  respuestas['Tipo de Identificación'] = val(v.tipoIdentificacion);
  respuestas['Número de identificación'] = val(v.cedula);
  respuestas['Profesió u Oficio'] = val(v.profesion);
  respuestas['Nacionalidad'] = val(v.nacionalidad);
  respuestas['Años de experiencia laboral'] = val(v.aniosExperiencia);
  respuestas['Libreta Militar Nro'] = val(v.libretaMilitar);
  respuestas['Vehiculo'] = val(v.esPropietarioVehiculo);
  respuestas['Categoria Licencia'] = val(v.categoriaLicencia);
  respuestas['Número Licencia'] = val(v.numeroLicencia);

  // Información Personal
  respuestas['Esta trabajando actualmente'] = val(v.trabajaActualmente);
  respuestas['Empresa Actual'] = val(v.empresaActual);
  respuestas['Tipo de Vinculación'] = val(v.tipoVinculacion);
  respuestas['Tipo de Contrato'] = val(v.tipoContrato);
  respuestas['Trabajo antes en esta empresa'] = val(v.trabajoAntesEnEmpresa);
  respuestas['Solicitio trabajo en esta empresa'] = val(v.solicitoTrabajoAntes);
  respuestas['Fecha trabajo anterior en la empresa'] = val(v.fechaTrabajoAntes);
  respuestas['Pariente en la empresa'] = val(v.tieneParienteEnEmpresa);
  respuestas['Nombre del pariente'] = val(v.parienteNombre);
  respuestas['Dependecia del pariente'] = val(v.parienteDependencia);
  respuestas['Como tuvo conocimiento de la vacante'] = val(v.conocimientoVacante);
  respuestas['Ciudad en la que ha vivido la mayor parte de su vida'] = val(v.ciudadVidaMayorVida);
  respuestas['En que ciudades ha trabajado'] = val(v.ciudadesRegionesTrabajado);
  respuestas['Aceptaria trabajar en una ciudad diferente'] = val(v.aceptariaTrabajarOtroSitio);
  respuestas['Tipo de Vivienda'] = val(v.tipoVivienda);
  respuestas['Nombre del arrendador'] = val(v.arrendadorNombre);
  respuestas['Telefono del arrendador'] = val(v.arrendadorTelefono);
  respuestas['Hace cuanto recide en este lugar'] = val(v.tiempoResidencia);
  respuestas['Tiene algun ingreso adicional'] = val(v.tieneIngresoAdicional);
  respuestas['Valor del ingreso mensual'] = val(v.valorIngresoAdicional);
  respuestas['Cuanto suman sus obligaciones mensuales'] = val(v.obligacionesMensuales);
  respuestas['Por que conceptos'] = val((v as any).obligacionesConceptos ?? (v as any).conceptosObligaciones);
  respuestas['Aspiración salarial'] = val(v.aspiracionSalarial);
  respuestas['Cuales son sus aficiones'] = val(v.aficiones);
  respuestas['Practica algun deporte'] = val(v.practicaDeporte);
  respuestas['Cual deporte practica'] = val(v.deporteCual);
  respuestas['Tiene reconocimientos'] = val(v.tieneReconocimientos);
  respuestas['¿Pertenece a asociaciones?'] = val(v.perteneceAsociaciones);
  respuestas['Detalle de asociaciones'] = val(v.asociacionesDetalle);
  respuestas['Objetivo profesional'] = val(v.objetivo);

  // Información Familiar
  respuestas['Numero de personas a su Cargo'] = val(v.numeroDependientesEconomicos);
  respuestas['Nombre del padre'] = val(v.padreNombre);
  respuestas['Profesion del padre'] = val(v.padreProfesion);
  respuestas['Telefono del padre'] = val(v.padreTelefono);
  respuestas['Nombre de la madre'] = val(v.madreNombre);
  respuestas['Profesion de la madre'] = val(v.madreProfesion);
  respuestas['Telefono de la madre'] = val(v.madreTelefono);

  // Pareja / Conyuge
  respuestas['Nombre Esposa(o)'] = val(v.conyugeNombre);
  respuestas['Profesion de la pareja'] = val(v.conyugeProfesion);
  respuestas['Empresa donde trabaja'] = val(v.conyugeEmpresa);
  respuestas['Cargo actual'] = val(v.conyugeCargo);
  respuestas['Dirección pareja'] = val(v.conyugeDireccion);
  respuestas['Telefono pareja'] = val(v.conyugeTelefono);
  respuestas['Ciudad pareja'] = val(v.conyugeCiudad);
  respuestas['Numero de personas que depende economicamente'] = val(v.numeroDependientesEconomicos);
  respuestas['Parentesco'] = val(v.parentescoDependientes); // No existe en frontend actualmente
  respuestas['Edades'] = val(v.edadesDependientes); // No existe en frontend actualmente

  const h = v.hermanos || [];
  const h0 = h[0] || {}; const h1 = h[1] || {}; const h2 = h[2] || {};
  respuestas['Nombre hermano #1'] = val(h0.nombre);
  respuestas['Profesion hermano #1'] = val(h0.profesion);
  respuestas['Edad hermano #1'] = val(h0.edad);
  respuestas['Telefono hermano #1'] = val(h0.telefono);
  respuestas['Nombre hermano #2'] = val(h1.nombre);
  respuestas['Profesion hermano #2'] = val(h1.profesion);
  respuestas['Edad hermano #2'] = val(h1.edad);
  respuestas['Telefono hermano #2'] = val(h1.telefono);
  respuestas['Nombre hermano #3'] = val(h2.nombre);
  respuestas['Profesion hermano #3'] = val(h2.profesion);
  respuestas['Edad hermano #3'] = val(h2.edad);
  respuestas['Telefono hermano #3'] = val(h2.telefono);

  // Formación Académica básica primaria
  respuestas['Formación Academica'] = val(v.formacionAcademicaTitulo || '');
  respuestas['Primaria año de finalización'] = val(v.basicaPrimariaAniosFinalizada);
  respuestas['Primaria años cursados'] = val(v.basicaPrimariaAniosCursado);
  respuestas['Primaria Titulo obtenido'] = val(v.basicaPrimariaTituloObtenido);
  respuestas['Primaria nombre de la institución'] = val(v.basicaPrimariaInstitucion);
  respuestas['Primaria ciudad'] = val(v.basicaPrimariaCiudad);
  // Educación superior (checkboxes)
  respuestas['Tecnico'] = val(v.superiorTecnico);
  respuestas['Tecnologico'] = val(v.superiorTecnologico);
  respuestas['Profesional'] = val(v.superiorProfesional);
  respuestas['Posgrado'] = val(v.posgradoHasCursos);

  // Educación Superior (detalles)
  respuestas['Educación Superior año de finalización'] = val((v as any).superiorAniosFinalizada);
  respuestas['Educación Superior Años cursados'] = val((v as any).superiorAniosCursados);
  respuestas['Educación Superior titulo obtenido'] = val(v.superiorTituloObtenido);
  respuestas['Educación Superior Nombre de la institución'] = val(v.superiorInstitucion);
  respuestas['Educación Superior Ciudad'] = val(v.superiorCiudad);

  // Posgrados (detalles principales si estuvieran)
  respuestas['Posgrados año de finalización'] = val((v as any).posgradoAnioFinalizacion);
  respuestas['Posgrados Años cursados'] = val((v as any).posgradoAniosCursados);
  respuestas['Posgrados titulo obtenido'] = val((v as any).posgradoTituloObtenido);
  respuestas['Posgrados Nombre de la institución'] = val((v as any).posgradoInstitucionPrincipal || v.posgradoInstitucion);
  respuestas['Posgrado Ciudad'] = val((v as any).posgradoCiudad);

  // Cursos / Diplomados / Seminarios
  respuestas['Ha realizado cursos, diplomados o seminarios'] = val(v.posgradoHasCursos);
  respuestas['Intensidad horaria del curso'] = val(v.posgradoIntensidadHorario);
  respuestas['Nombre del curso'] = val(v.posgradoProgramaNombre);
  respuestas['Institución del curso'] = val(v.posgradoInstitucion);

  // Estudios actuales
  respuestas['Cursa estudios actualmente'] = val(v.posgradoEstudiaActualmente);
  respuestas['Que tipo de estudios'] = val(v.posgradoTipoEstudios);
  respuestas['Duracion'] = val(v.posgradoDuracion);
  respuestas['Año/ semestre que cursa'] = val(v.posgradoAnioSemestreQueCursa);
  respuestas['Nombre de la institución'] = val(v.posgradoInstitucion);
  respuestas['Horario'] = val(v.posgradoHorario);

  // Sistemas / Programas
  respuestas['Sistemas'] = val(v.conocimientosSistemas);
  respuestas['Programa #1'] = val(v.programasManeja1);
  respuestas['Programa #1 Nivel'] = val(v.programasManeja1Nivel);
  respuestas['Programa #2'] = val(v.programasManeja2);
  respuestas['Programa #2 Nivel'] = val(v.programasManeja2Nivel);
  respuestas['Programa #3'] = val(v.programasManeja3);
  respuestas['Programa #3 Nivel'] = val(v.programasManeja3Nivel);
  respuestas['Programa #4'] = val(v.programasManeja4);
  respuestas['Programa #4 Nivel'] = val(v.programasManeja4Nivel);

  // Idiomas
  respuestas['Idiomas'] = val(v.conoceIdiomas);
  const idi = Array.isArray(v.idiomas) ? v.idiomas : [];
  const i0 = idi[0] || { idioma: '', lectura: '', escritura: '', hablado: '' };
  const i1 = idi[1] || { idioma: '', lectura: '', escritura: '', hablado: '' };
  respuestas['Idiomas #1'] = val(i0.idioma);
  respuestas['idioma #1 escritura'] = val(i0.escritura);
  respuestas['idioma #1 lectura'] = val(i0.lectura);
  respuestas['idioma #1 hablado'] = val(i0.hablado);
  respuestas['Idiomas #2'] = val(i1.idioma);
  respuestas['idioma #2 escritura'] = val(i1.escritura);
  respuestas['idioma #2 lectura'] = val(i1.lectura);
  respuestas['idioma #2 hablado'] = val(i1.hablado);

  // Trayectoria por empresas
  respuestas['Trayectoria por empresas'] = 'Trayectoria por empresas';
  const trayEmpSel = Array.isArray(v.trayectoriasEmpresasSeleccionadas) ? v.trayectoriasEmpresasSeleccionadas.filter((x: string) => x && x.toLowerCase() !== 'otras') : [];
  respuestas['Mencione las empresas de transporte con\n las que ha estado vinculado'] = trayEmpSel.join(', ');
  respuestas['otras empresas transporte vinculado'] = val(v.trayectoriasEmpresasOtra);
  respuestas['Otras empresas'] = val(v.trayectoriasEmpresasOtra);

  // Experiencia Laboral (hasta 3)
  respuestas['Experiencia Laboral'] = 'Experiencia Laboral';
  const exps = Array.isArray(v.experienciasLaborales) ? v.experienciasLaborales : [];
  const e = (i: number) => exps[i] || {};
  for (let i = 0; i < 3; i++) {
    const idx = i + 1;
    const ei = e(i);
    respuestas[`Nombre de la empresa #${idx}`] = val(ei.empresaNombre);
    respuestas[`Jefe inmediato #${idx}`] = val(ei.jefeInmediato);
    respuestas[`Direccion empresa #${idx}`] = val(ei.direccion);
    respuestas[`Ciudad empresa #${idx}`] = val(ei.ciudad);
    respuestas[`Sueldo Inicial #${idx}`] = val(ei.sueldoInicial);
    respuestas[`Sueldo final #${idx}`] = val(ei.sueldoFinal);
    respuestas[`Cargo desempeñado #${idx}`] = val(ei.cargo);
    respuestas[`Telefonos empresa #${idx}`] = val(ei.telefonos);
    respuestas[`Fecha ingreso #${idx}`] = val(ei.fechaIngreso);
    respuestas[`Fecha de retiro #${idx}`] = val(ei.fechaRetiro);
    respuestas[`horario de trabajo #${idx}`] = val(ei.horarioTrabajo);
    respuestas[`Tipo de Contrato #${idx}`] = val(ei.tipoContrato);
    respuestas[`Total tiempo servido #${idx}`] = val(ei.totalTiempoServicio);
    respuestas[`Logros obtenidos #${idx}`] = val(ei.logros);
    respuestas[`Motivo del retiro #${idx}`] = val(ei.motivoRetiro);
    respuestas[`Funciones realizadas #${idx}`] = val(ei.funciones);
    respuestas[`Observaciones #${idx}`] = val(ei.observaciones);
  }

  // Seguridad Social
  const epsVal = val(v.epsAfiliado);
  const epsAf = epsVal.toLowerCase();
  if (epsAf === 'no') {
    respuestas['Entidad promotora de salud'] = 'No';
    respuestas['Cual entidad'] = '';
    respuestas['Fecha de afiliacion eps'] = '';
    respuestas['Cotizante o beneficiario'] = '';
    // mantener compatibilidad previa
    respuestas['EPS afiliado'] = 'No';
    respuestas['EPS nombre'] = '';
    respuestas['EPS fecha de afiliación'] = '';
    respuestas['EPS tipo de afiliado'] = '';
  } else {
    respuestas['Entidad promotora de salud'] = epsVal;
    respuestas['Cual entidad'] = val(v.epsNombre);
    respuestas['Fecha de afiliacion eps'] = val(v.epsFechaAfiliacion);
    respuestas['Cotizante o beneficiario'] = val(v.epsTipoAfiliado);
    // compatibilidad previa
    respuestas['EPS afiliado'] = epsVal;
    respuestas['EPS nombre'] = val(v.epsNombre);
    respuestas['EPS fecha de afiliación'] = val(v.epsFechaAfiliacion);
    respuestas['EPS tipo de afiliado'] = val(v.epsTipoAfiliado);
  }

  const pensVal = val(v.fondoPensionesAfiliado);
  const pensAf = pensVal.toLowerCase();
  if (pensAf === 'no') {
    respuestas['Fondo de pensiones'] = 'No';
    respuestas['Cual fondo de pensiones'] = '';
    respuestas['Fecha de afilicion a pensiones'] = '';
    // compatibilidad previa
    respuestas['Fondo de pensiones afiliado'] = 'No';
    respuestas['Fondo de pensiones nombre'] = '';
    respuestas['Fondo de pensiones fecha de afiliación'] = '';
  } else {
    respuestas['Fondo de pensiones'] = pensVal;
    respuestas['Cual fondo de pensiones'] = val(v.fondoPensionesNombre);
    respuestas['Fecha de afilicion a pensiones'] = val(v.fondoPensionesFechaAfiliacion);
    // compatibilidad previa
    respuestas['Fondo de pensiones afiliado'] = pensVal;
    respuestas['Fondo de pensiones nombre'] = val(v.fondoPensionesNombre);
    respuestas['Fondo de pensiones fecha de afiliación'] = val(v.fondoPensionesFechaAfiliacion);
  }

  const cesVal = val(v.fondoCesantiasAfiliado);
  const cesAf = cesVal.toLowerCase();
  if (cesAf === 'no') {
    respuestas['Fondo de cesantias'] = 'No';
    respuestas['Cual fondo de cesantias'] = '';
    respuestas['Fecha de afiliacion de cesantias'] = '';
    // compatibilidad previa
    respuestas['Fondo de cesantías afiliado'] = 'No';
    respuestas['Fondo de cesantías nombre'] = '';
    respuestas['Fondo de cesantías fecha de afiliación'] = '';
  } else {
    respuestas['Fondo de cesantias'] = cesVal;
    respuestas['Cual fondo de cesantias'] = val(v.fondoCesantiasNombre);
    respuestas['Fecha de afiliacion de cesantias'] = val(v.fondoCesantiasFechaAfiliacion);
    // compatibilidad previa
    respuestas['Fondo de cesantías afiliado'] = cesVal;
    respuestas['Fondo de cesantías nombre'] = val(v.fondoCesantiasNombre);
    respuestas['Fondo de cesantías fecha de afiliación'] = val(v.fondoCesantiasFechaAfiliacion);
  }

  // Referencias personales
  const r0 = v.referenciasPersonales?.[0] || { nombre: '', ocupacion: '', direccion: '', telefono: '' };
  const r1 = v.referenciasPersonales?.[1] || { nombre: '', ocupacion: '', direccion: '', telefono: '' };
  respuestas['Nombre #1'] = val(r0.nombre);
  respuestas['Ocupación #1'] = val(r0.ocupacion);
  respuestas['Direccion #1'] = val(r0.direccion);
  respuestas['Telefono #1'] = val(r0.telefono);
  respuestas['Nombre #2'] = val(r1.nombre);
  respuestas['Ocupación #2'] = val(r1.ocupacion);
  respuestas['Direccion #2'] = val(r1.direccion);
  respuestas['Telefono #2'] = val(r1.telefono);

  if (v.referenciaFamiliar) {
    respuestas['Nombre #3'] = val(v.referenciaFamiliar.nombre);
    respuestas['Ocupación #3'] = val(v.referenciaFamiliar.ocupacion);
    respuestas['Direccion #3'] = val(v.referenciaFamiliar.direccion);
    respuestas['Telefono #3'] = val(v.referenciaFamiliar.telefono);
  }

  return respuestas;
}