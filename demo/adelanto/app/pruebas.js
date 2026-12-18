/* ══════════════════════════════════════════════════════════════════
   CALENDARIO OFICIAL DE EVALUACIONES · TECH · 3er TRIMESTRE 2026
   Fuente: "Carrera de Derecho · Evaluaciones TECH 3 trimestre 2026" (PDF de la Carrera).
   Formato de cada ramo:
     id      = id de la asignatura en el Plan Ajustado (null si es solo del No Ajustado)
     naId    = id de la asignatura en el Plan No Ajustado (si se ofrece este trimestre)
     plan    = "na" cuando el ramo es exclusivo del Plan No Ajustado
     niv     = trimestre del programa según el PDF (3, 6, 9, 12, 15); el alterno usa su nivel
     p1/p2   = [["MM-DD", sección|null]]   ·  "MM-DD~MM-DD" = semana  ·  "~MM-DD" = semana del
     fin     = "MM-DD" | null (no aplica) | "?" (por confirmar)
     solo    = true → se muestra solo la nota (sin columnas de fechas)
   Los ids se distinguen por plan: un mismo número puede ser un ramo distinto en cada malla.
   ══════════════════════════════════════════════════════════════════ */
var PRU_TECH_NOTE="Calendario oficial de la Carrera · 3er trimestre 2026. <b>Exámenes finales: 9 al 11 de diciembre.</b> En las asignaturas regulares, quienes terminen con promedio entre <b>3,5 y 3,9</b> pueden rendir el examen final, que se califica <b>aprueba o reprueba</b>: si aprueban cierran con 4,0; si reprueban mantienen su nota de presentación. No aplica a los talleres.";
const EVALS_TECH=[
 /* ── PRIMER AÑO · 3er trimestre ── */
 {id:12,asig:"Argumentación Jurídica y Debate",niv:3,act:"30%",p1:[["10-09",null]],p2:[["~11-02",null]],fin:null},
 {id:10,asig:"Introducción a la Economía",niv:3,act:"30%",p1:[["10-13",null]],p2:[["11-10",null]],fin:"12-09"},
 {id:9,asig:"Fundamentos Filosóficos del Derecho",niv:3,act:"30%",p1:[["10-22",null]],p2:[["11-19",null]],fin:"12-10"},
 {id:11,asig:"Teoría Constitucional",niv:3,act:"30%",p1:[["10-28",null]],p2:[["11-25",null]],fin:"12-11"},
 /* ── SEGUNDO AÑO · 6º trimestre ── */
 {id:23,asig:"Derecho Internacional Público",niv:6,act:"10%",p1:[["10-13",1],["10-14",2]],p2:[["11-03",1],["11-04",2]],fin:"12-09"},
 {id:21,asig:"Bienes",niv:6,act:"10%",p1:[["10-24",null]],p2:[["11-21",null]],fin:"12-10"},
 {id:22,asig:"Derechos y Garantías Constitucionales",niv:6,act:"10%",p1:[["10-29",null]],p2:[["11-26",null]],fin:"12-11"},
 {id:24,asig:"Taller de Integración I",niv:6,act:"10%",p1:[["11-02~11-06",null]],p2:[["~11-30",null]],fin:"?",note:"Planificación especial."},
 /* ── TERCER AÑO · 9º trimestre ── */
 {id:33,asig:"Derecho Mercantil",niv:9,act:"10%",p1:[["10-21",null]],p2:[["11-11",null]],fin:"12-09"},
 {id:null,naId:33,plan:"na",asig:"Derecho Económico",niv:9,act:"10%",p1:[["10-21",null]],p2:[["11-11",null]],fin:"12-09"},
 {id:34,naId:34,asig:"Derecho Colectivo del Trabajo y Seg. Social",niv:9,act:"10%",p1:[["10-26",null]],p2:[["11-16",null]],fin:"12-10"},
 {id:32,naId:32,asig:"Procedimientos de Ejecución y Cautela",niv:9,act:"10%",p1:[["10-16",null]],p2:[["11-24",null]],fin:"12-11",note:"La 1ª evaluación es SENA: se rinde en la misma fecha en todas las secciones."},
 /* ── CUARTO AÑO · 12º trimestre ── */
 {id:46,asig:"Derecho Tributario I",niv:12,act:"10%",p1:[["10-29",null]],p2:[["11-26",null]],fin:"12-09"},
 {id:null,naId:42,plan:"na",asig:"Derecho Sucesorio",niv:12,act:"10%",p1:[["10-28",null]],p2:[["11-25",null]],fin:"12-10"},
 {id:null,naId:46,plan:"na",asig:"Taller de Litigación",niv:12,act:"10%",p1:[["10-22",null]],p2:[["11-19",null]],fin:null},
 {id:45,naId:45,asig:"Derecho Administrativo II",niv:12,act:"10%",p1:[["10-19",null]],p2:[["11-09",null]],fin:"12-11"},
 {id:48,asig:"Optativo de Especialidad I",niv:12,act:"10%",p1:[["10-23",null]],p2:[["12-04",null]],fin:"12-11"},
 {id:44,naId:43,asig:"Procedimientos Especiales Orales",niv:12,act:"10%",p1:[["10-13",null]],p2:[["11-17",null]],fin:null},
 {id:47,asig:"Taller de Integración II",niv:12,act:"10%",p1:[["11-02~11-06",null]],p2:[["~11-30",null]],fin:null,note:"Planificación especial."},
 /* ── QUINTO AÑO · 15º trimestre (este trimestre lo ofrece el Plan No Ajustado) ── */
 {id:null,naId:57,plan:"na",asig:"Derecho Tributario II",niv:15,act:"10%",p1:[["10-29",null]],p2:[["11-19",null]],fin:"12-09"},
 {id:null,naId:55,plan:"na",asig:"Seminario de Tesis",niv:15,act:null,p1:[],p2:[],fin:null,solo:true,note:"Las fechas se definen según la planificación del seminario."},
 {id:null,naId:54,plan:"na",asig:"Optativo de Especialidad II",niv:15,act:"10%",p1:[["10-14",null]],p2:[["11-11",null]],fin:"12-10"},
 {id:null,naId:58,plan:"na",asig:"Taller de Litigación Avanzada",niv:15,act:"10%",p1:[["10-19",null]],p2:[["11-30",null]],fin:null,note:"Planificación especial."},
 /* ── ALTERNO ── */
 {id:17,asig:"Teoría del Proceso",niv:5,act:"10%",alt:true,p1:[["10-21",null]],p2:[["11-25",null]],fin:"12-09"}
];
/* ===== Evaluaciones DIURNO (Primavera 2026) — generado del Excel oficial; año corregido 2025→2026 (viernes) ===== */
var EVALS_DIURNO=[
  {aj:[2],na:[],asig:"Derecho Político",niv:1,plan:"aj",alt:true,e1:[],e2:["10-02"],e3:["11-13"],noExam:false},
  {aj:[1],na:[],asig:"Historia del Derecho",niv:1,plan:"aj",alt:true,e1:[],e2:["09-25"],e3:["10-23"],noExam:false},
  {aj:[6],na:[],asig:"Historia y Ev. de las Instituciones Civiles",niv:1,plan:"aj",alt:true,e1:[],e2:["10-09"],e3:["11-06"],noExam:false},
  {aj:[10],na:[],asig:"Introducción a la Economía",niv:1,plan:"aj",alt:true,e1:[],e2:["09-11"],e3:["10-30"],noExam:false},
  {aj:[3],na:[],asig:"Introducción al Derecho",niv:1,plan:"aj",alt:true,e1:[],e2:["09-04", "10-16"],e3:["11-20"],noExam:false},
  {aj:[12],na:[],asig:"Argumentación Jurídica y Debate",niv:2,plan:"aj",alt:false,e1:["09-11"],e2:["10-23"],e3:["11-06"],noExam:true,note:"Inicio de debates: vie 6 de noviembre."},
  {aj:[9],na:[],asig:"Fundamentos Filosóficos del Derecho",niv:2,plan:"aj",alt:false,e1:[],e2:["10-02"],e3:["11-13"],noExam:false},
  {aj:[5],na:[],asig:"Historia Institucional de Chile",niv:2,plan:"aj",alt:false,e1:[],e2:["09-25"],e3:["10-30"],noExam:false},
  {aj:[11],na:[],asig:"Teoría Constitucional",niv:2,plan:"aj",alt:false,e1:["08-28"],e2:["10-09"],e3:["11-20"],noExam:false},
  {aj:[7],na:[],asig:"Teoría de la Ley y las Personas",niv:2,plan:"aj",alt:false,e1:["09-04"],e2:["10-16"],e3:["11-27"],noExam:false},
  {aj:[13],na:[],asig:"Acto Jurídico",niv:3,plan:"aj",alt:true,e1:["08-28"],e2:["10-02"],e3:["11-27"],noExam:false},
  {aj:[21],na:[],asig:"Bienes",niv:4,plan:"aj",alt:false,e1:["09-11"],e2:["10-23"],e3:["11-13"],noExam:false},
  {aj:[23],na:[],asig:"Derecho Internacional Público",niv:4,plan:"aj",alt:false,e1:["09-25"],e2:["10-30"],e3:[],noExam:false},
  {aj:[22],na:[],asig:"Derechos y Garantías Constitucionales",niv:4,plan:"aj",alt:false,e1:["10-09"],e2:["11-20"],e3:[],noExam:false},
  {aj:[24],na:[],asig:"Taller de Integración I (Ev. Ciclo)",niv:4,plan:"aj",alt:false,e1:["08-28"],e2:["10-16"],e3:["11-13"],noExam:false,note:"Semana Evaluación"},
  {aj:[19],na:[],asig:"Teoría de la Reacción Penal",niv:4,plan:"aj",alt:false,e1:["10-02"],e2:["11-06"],e3:[],noExam:false},
  {aj:[17],na:[],asig:"Teoría del Proceso",niv:4,plan:"aj",alt:false,e1:["09-04"],e2:["10-16"],e3:["11-27"],noExam:false},
  {aj:[30],na:[],asig:"Delitos en Particular II",niv:6,plan:"aj",alt:false,e1:["08-28"],e2:["10-09"],e3:["11-27"],noExam:false},
  {aj:[34],na:[],asig:"Derecho Colectivo del Trabajo y Seg. Social",niv:6,plan:"aj",alt:false,e1:["10-02"],e2:["11-06"],e3:[],noExam:false},
  {aj:[33],na:[],asig:"Derecho Mercantil",niv:6,plan:"aj",alt:false,e1:["09-25"],e2:["10-30"],e3:[],noExam:false},
  {aj:[28],na:[],asig:"Fuentes de las Obligaciones",niv:6,plan:"aj",alt:false,e1:["09-11"],e2:["10-23"],e3:["11-20"],noExam:false},
  {aj:[32],na:[],asig:"Procedimientos de Ejecución y Cautela",niv:6,plan:"aj",alt:false,e1:["09-04"],e2:["10-16"],e3:["11-13"],noExam:false,note:"Coordinada con SENA."},
  {aj:[41],na:[],asig:"Contratación Mercantil",niv:8,plan:"aj",alt:false,e1:["09-11"],e2:["10-30"],e3:[],noExam:false},
  {aj:[45],na:[],asig:"Derecho Administrativo II",niv:8,plan:"aj",alt:false,e1:["10-02"],e2:["10-23"],e3:[],noExam:false},
  {aj:[40],na:[],asig:"Derecho Sucesorio",niv:8,plan:"aj",alt:false,e1:["09-25"],e2:["11-13"],e3:[],noExam:false,note:"Coordinada con SENA."},
  {aj:[46],na:[],asig:"Derecho Tributario I",niv:8,plan:"aj",alt:false,e1:["10-16"],e2:["11-06"],e3:[],noExam:false},
  {aj:[48],na:[],asig:"Optativo de Especialidad I",niv:8,plan:"aj",alt:false,e1:["10-09"],e2:["11-20"],e3:[],noExam:false},
  {aj:[44],na:[],asig:"Procedimientos Especiales Orales",niv:8,plan:"aj",alt:false,e1:["09-04"],e2:["11-27"],e3:[],noExam:false},
  {aj:[47],na:[],asig:"Taller de Integración II (Ev. Ciclo)",niv:8,plan:"aj",alt:false,e1:[],e2:["09-25"],e3:["11-20"],noExam:false,note:"1ª: Entrega De Portafolios (fecha por confirmar). Semana Evaluación"},
  {aj:[],na:[44],asig:"Derecho de Sociedades",niv:8,plan:"na",alt:false,e1:["09-11"],e2:["11-06"],e3:[],noExam:false},
  {aj:[],na:[43],asig:"Procedimientos Especiales Orales (Ev. Ciclo)",niv:8,plan:"na",alt:false,e1:["09-04"],e2:["11-27"],e3:[],noExam:false},
  {aj:[],na:[49],asig:"Metodología de la Investigación Jurídica",niv:9,plan:"na",alt:false,e1:["08-28"],e2:["10-09"],e3:["11-20"],noExam:true,note:"Hito: Entrega Metodología Jurídica Hito: Exposciones Metodología Juríca"},
  {aj:[],na:[48],asig:"Recursos",niv:9,plan:"na",alt:false,e1:["10-02"],e2:["11-13"],e3:[],noExam:false},
  {aj:[],na:[57],asig:"Derecho Tributario II",niv:10,plan:"na",alt:false,e1:["08-28"],e2:["11-06"],e3:[],noExam:false},
  {aj:[],na:[53],asig:"Optativo de Especialidad I",niv:10,plan:"na",alt:false,e1:["09-25"],e2:["11-13"],e3:[],noExam:false},
  {aj:[],na:[54],asig:"Optativo de Especialidad II",niv:10,plan:"na",alt:false,e1:["10-02"],e2:["11-20"],e3:[],noExam:false},
  {aj:[],na:[56],asig:"Reorganización y Liquidación Patrimonial",niv:10,plan:"na",alt:false,e1:["09-11"],e2:["10-30"],e3:[],noExam:false},
  {aj:[],na:[55],asig:"Seminario de Tesis",niv:10,plan:"na",alt:false,e1:["09-04"],e2:["10-09"],e3:["11-13", "11-20"],noExam:false,note:"Semana Entrega Final 17-11-2025 Semana Exposiciones    24-11-2025 Semana Primera Entrega 01-09-2025 Semana Segunda Entrega 13-10-2025"},
  {aj:[],na:[58],asig:"Taller de Litigación Avanzada (Ev. Ciclo)",niv:10,plan:"na",alt:false,e1:["09-11"],e2:["10-09"],e3:["11-13"],noExam:false}
];
/* ===== Evaluaciones PRIMAVERA 2026 (semestral) — verificado contra el PDF oficial «2026_PRIMAVERA_EVALUACIONES_REGULAR» y las publicaciones de Teams (1 oct 2026) ===== */
var EVALS_SEM_VIE=[
 {"asig": "Derecho Político", "niv": 1, "aj": [2], "na": [3], "e2": ["10-02"], "e3": ["11-13"]},
 {"asig": "Historia del Derecho", "niv": 1, "aj": [1], "na": [1], "e2": ["09-25"], "e3": ["10-23"]},
 {"asig": "Introducción a la Economía", "niv": 1, "aj": [10], "na": [4], "e2": ["09-11"], "e3": ["10-30"]},
 {"asig": "Argumentación Jurídica y Debate", "niv": 2, "aj": [12], "na": [11], "noExam": true, "e1": ["09-07"], "e2": ["10-23"], "e3": ["11-06"]},
 {"asig": "Fundamentos Filosóficos del Derecho", "niv": 2, "aj": [9], "na": [8], "e1": ["09-21"], "e3": ["11-13"]},
 {"asig": "Historia Institucional de Chile", "niv": 2, "aj": [5], "na": [7], "e1": ["09-11"], "e3": ["10-30"]},
 {"asig": "Teoría Constitucional", "niv": 2, "aj": [11], "na": [10], "e1": ["08-28"], "e2": ["10-09"], "e3": ["11-20"]},
 {"asig": "Teoría de la Ley y las Personas", "niv": 2, "aj": [7], "na": [9], "e1": ["09-04"], "e2": ["10-16"], "e3": ["11-27"]},
 {"asig": "Acto Jurídico", "niv": 3, "aj": [13], "na": [13], "e1": ["08-28"], "e2": ["10-02"], "e3": ["11-27"]},
 {"asig": "Organización y Atribuciones de los Tribunales", "niv": 3, "aj": [14], "na": [14], "e1": ["09-07"], "e2": ["10-23"]},
 {"asig": "Bienes", "niv": 4, "aj": [21], "na": [19], "e1": ["09-11"], "e2": ["10-23"], "e3": ["11-13"]},
 {"asig": "Derecho Internacional Público", "niv": 4, "aj": [23], "na": [22], "e1": ["09-25"], "e2": ["10-30"]},
 {"asig": "Derechos y Garantías Constitucionales", "niv": 4, "aj": [22], "na": [21], "e1": ["10-09"], "e2": ["11-20"]},
 {"asig": "Taller de Integración I (Ev. Ciclo)", "niv": 4, "aj": [24], "na": [], "noExam": true, "e1": ["08-28"], "e2": ["10-16"], "e3": ["11-13"], "note": "SEMANA EVALUACIÓN"},
 {"asig": "Teoría de la Reacción Penal", "niv": 4, "aj": [19], "na": [23], "e1": ["10-02"], "e2": ["11-06"]},
 {"asig": "Teoría del Proceso", "niv": 4, "aj": [17], "na": [20], "e1": ["09-04"], "e2": ["10-16"], "e3": ["11-27"]},
 {"asig": "Delitos en Particular II", "niv": 6, "aj": [30], "na": [35], "e1": ["08-28"], "e2": ["10-09"], "e3": ["11-27"]},
 {"asig": "Derecho Colectivo del Trabajo y Seg. Social", "niv": 6, "aj": [34], "na": [34], "e1": ["10-02"], "e2": ["11-06"]},
 {"asig": "Derecho Mercantil", "niv": 6, "aj": [33], "na": [], "e1": ["09-25"], "e2": ["10-30"]},
 {"asig": "Fuentes de las Obligaciones", "niv": 6, "aj": [28], "na": [31], "e1": ["09-11"], "e2": ["10-23"], "e3": ["11-20"]},
 {"asig": "Procedimientos de Ejecución y Cautela", "niv": 6, "aj": [32], "na": [32], "e1": ["09-04"], "e2": ["10-16"], "e3": ["11-13"], "note": "SENA"},
 {"asig": "Contratación Mercantil", "niv": 8, "aj": [41], "na": [50], "e1": ["09-11"], "e2": ["10-30"]},
 {"asig": "Derecho Administrativo II", "niv": 8, "aj": [45], "na": [45], "e1": ["10-02"], "e2": ["10-23"]},
 {"asig": "Derecho Sucesorio", "niv": 8, "aj": [40], "na": [42], "e1": ["09-25"], "e2": ["11-13"], "note": "SENA"},
 {"asig": "Derecho Tributario I", "niv": 8, "aj": [46], "na": [51], "e1": ["10-16"], "e2": ["11-06"]},
 {"asig": "Procedimientos Especiales Orales", "niv": 8, "aj": [44], "na": [43], "noExam": true, "e1": ["09-04"], "e2": ["11-27"]},
 {"asig": "Procedimientos Especiales Orales (Ev. Ciclo)", "niv": 8, "aj": [], "na": [43], "plan": "na", "noExam": true, "e1": ["09-04"], "e2": ["11-27"]},
 {"asig": "Taller de Integración II (Ev. Ciclo)", "niv": 8, "aj": [47], "na": [], "noExam": true, "e2": ["09-25"], "e3": ["11-20"], "note": "SEMANA EVALUACIÓN"},
 {"asig": "Derecho Tributario II", "niv": 9, "aj": [52], "na": [57], "e1": ["08-28"], "e2": ["11-06"]},
 {"asig": "Optativo de Especialidad II", "niv": 9, "aj": [53], "na": [54], "e1": ["10-02"], "e2": ["11-20"]},
 {"asig": "Recursos", "niv": 9, "aj": [], "na": [48], "plan": "na", "e1": ["10-02"], "e2": ["11-13"]},
 {"asig": "Reorg. y Liquidación Patrimonial", "niv": 9, "aj": [49], "na": [56], "e1": ["09-11"], "e2": ["10-30"]},
 {"asig": "Optativo de Especialidad I", "niv": 10, "aj": [48], "na": [53], "e1": ["09-25"], "e2": ["11-13"]},
 {"asig": "Seminario de Tesis", "niv": 10, "aj": [], "na": [55], "plan": "na", "noExam": true, "e1": ["09-04"], "e2": ["10-09"], "e3": ["11-13", "11-20"], "note": "SEMANA ENTREGA FINAL 17-11-2026 · SEMANA EXPOSICIONES    24-11-2026 · SEMANA PRIMERA ENTREGA 01-09-2026 · SEMANA SEGUNDA ENTREGA 13-10-2026"},
 {"asig": "Taller de Litigación Avanzada (Ev. Ciclo)", "niv": 10, "aj": [], "na": [58], "plan": "na", "noExam": true, "e1": ["09-11"], "e2": ["10-09"], "e3": ["11-13"], "note": "EV. CICLO Taller de Litigación Avanzada (ACD) · EV. CICLO. Taller de Litigación Avanzada (APJO) · EV. CICLO. Taller de Litigación Avanzada (Inicio Juiicios Orales)"}
];
var EVALS_SEM_SAB=[{"asig": "Derecho Político", "niv": 1, "aj": [2], "na": [3], "e2": ["10-03"], "e3": ["11-14"]}, {"asig": "Historia del Derecho", "niv": 1, "aj": [1], "na": [1], "e2": ["09-26"], "e3": ["10-24"]}, {"asig": "Historia y Ev. de las Instituciones Civiles", "niv": 1, "aj": [6], "na": [2], "e2": ["10-10"], "e3": ["11-07"]}, {"asig": "Introducción a la Economía", "niv": 1, "aj": [10], "na": [4], "e2": ["09-12"], "e3": ["10-31"]}, {"asig": "Introducción al Derecho", "niv": 1, "aj": [3], "na": [5], "e2": ["09-05", "10-17"], "e3": ["11-21"]}, {"asig": "Argumentación Jurídica y Debate", "niv": 2, "aj": [12], "na": [11], "noExam": true, "e1": ["09-12"], "e2": ["10-24"], "e3": ["11-07"]}, {"asig": "Fundamentos Filosóficos del Derecho", "niv": 2, "aj": [9], "na": [8], "e2": ["10-03"], "e3": ["11-14"]}, {"asig": "Historia Institucional de Chile", "niv": 2, "aj": [5], "na": [7], "e2": ["09-26"], "e3": ["10-31"]}, {"asig": "Teoría Constitucional", "niv": 2, "aj": [11], "na": [10], "e1": ["08-29"], "e2": ["10-10"], "e3": ["11-21"]}, {"asig": "Teoría de la Ley y las Personas", "niv": 2, "aj": [7], "na": [9], "e1": ["09-05"], "e2": ["10-17"], "e3": ["11-28"]}, {"asig": "Acto Jurídico", "niv": 3, "aj": [13], "na": [13], "e1": ["08-29"], "e2": ["10-03"], "e3": ["11-28"]}, {"asig": "Bienes", "niv": 4, "aj": [21], "na": [19], "e1": ["09-12"], "e2": ["10-24"], "e3": ["11-14"]}, {"asig": "Derecho Internacional Público", "niv": 4, "aj": [23], "na": [22], "e1": ["09-26"], "e2": ["10-31"]}, {"asig": "Derechos y Garantías Constitucionales", "niv": 4, "aj": [22], "na": [21], "e1": ["10-10"], "e2": ["11-21"]}, {"asig": "Taller de Integración I (Ev. Ciclo)", "niv": 4, "aj": [24], "na": [], "noExam": true, "e1": ["08-28"], "e2": ["10-16"], "e3": ["11-13"], "note": "SEMANA EVALUACIÓN"}, {"asig": "Teoría de la Reacción Penal", "niv": 4, "aj": [19], "na": [23], "e1": ["10-03"], "e2": ["11-07"]}, {"asig": "Teoría del Proceso", "niv": 4, "aj": [17], "na": [20], "e1": ["09-05"], "e2": ["10-17"], "e3": ["11-28"]}, {"asig": "Delitos en Particular II", "niv": 6, "aj": [30], "na": [35], "e1": ["08-29"], "e2": ["10-10"], "e3": ["11-28"]}, {"asig": "Derecho Colectivo del Trabajo y Seg. Social", "niv": 6, "aj": [34], "na": [34], "e1": ["10-03"], "e2": ["11-07"]}, {"asig": "Derecho Mercantil", "niv": 6, "aj": [33], "na": [], "e1": ["09-26"], "e2": ["10-31"]}, {"asig": "Fuentes de las Obligaciones", "niv": 6, "aj": [28], "na": [31], "e1": ["09-12"], "e2": ["10-24"], "e3": ["11-21"]}, {"asig": "Procedimientos de Ejecución y Cautela", "niv": 6, "aj": [32], "na": [32], "e1": ["09-05"], "e2": ["10-16"], "e3": ["11-14"], "note": "SENA"}, {"asig": "Contratación Mercantil", "niv": 8, "aj": [41], "na": [50], "e1": ["09-12"], "e2": ["10-31"]}, {"asig": "Derecho Administrativo II", "niv": 8, "aj": [45], "na": [45], "e1": ["10-03"], "e2": ["10-24"]}, {"asig": "Derecho Sucesorio", "niv": 8, "aj": [40], "na": [42], "e1": ["09-25"], "e2": ["11-14"], "note": "SENA"}, {"asig": "Derecho Tributario I", "niv": 8, "aj": [46], "na": [51], "e1": ["10-17"], "e2": ["11-07"]}, {"asig": "Derecho de Sociedades", "niv": 8, "aj": [], "na": [44], "plan": "na", "e1": ["09-12"], "e2": ["11-07"]}, {"asig": "Optativo de Especialidad I", "niv": 8, "aj": [48], "na": [], "e1": ["10-10"], "e2": ["11-21"]}, {"asig": "Procedimientos Especiales Orales", "niv": 8, "aj": [44], "na": [43], "noExam": true, "e1": ["09-05"], "e2": ["11-28"]}, {"asig": "Procedimientos Especiales Orales (Ev. Ciclo)", "niv": 8, "aj": [], "na": [43], "plan": "na", "noExam": true, "e1": ["09-05"], "e2": ["11-28"]}, {"asig": "Taller de Integración II (Ev. Ciclo)", "niv": 8, "aj": [47], "na": [], "noExam": true, "e2": ["09-25"], "e3": ["11-20"], "note": "SEMANA EVALUACIÓN"}, {"asig": "Derecho Tributario II", "niv": 9, "aj": [52], "na": [57], "e1": ["08-29"], "e2": ["11-07"]}, {"asig": "Metodología de la Investigación Jurídica", "niv": 9, "aj": [], "na": [49], "plan": "na", "noExam": true, "e1": ["08-28"], "e2": ["10-09"], "e3": ["11-20"], "note": "Entrega · Exposiciones"}, {"asig": "Optativo de Especialidad II", "niv": 9, "aj": [53], "na": [54], "e1": ["10-03"], "e2": ["11-21"]}, {"asig": "Recursos", "niv": 9, "aj": [], "na": [48], "plan": "na", "e1": ["10-03"], "e2": ["11-14"]}, {"asig": "Reorg. y Liquidación Patrimonial", "niv": 9, "aj": [49], "na": [56], "e1": ["09-12"], "e2": ["10-31"]}, {"asig": "Optativo de Especialidad I", "niv": 10, "aj": [], "na": [53], "plan": "na", "e1": ["09-26"], "e2": ["11-14"]}, {"asig": "Seminario de Tesis", "niv": 10, "aj": [], "na": [55], "plan": "na", "noExam": true, "e1": ["09-04"], "e2": ["10-09"], "e3": ["11-13", "11-20"], "note": "SEMANA ENTREGA FINAL 17-11-2026 · SEMANA EXPOSICIONES    24-11-2026 · SEMANA PRIMERA ENTREGA 01-09-2026 · SEMANA SEGUNDA ENTREGA 13-10-2026"}, {"asig": "Taller de Litigación Avanzada (Ev. Ciclo)", "niv": 10, "aj": [], "na": [58], "plan": "na", "noExam": true, "e1": ["09-11"], "e2": ["10-09"], "e3": ["11-13"], "note": "EV. CICLO Taller de Litigación Avanzada (ACD) · EV. CICLO. Taller de Litigación Avanzada (APJO) · EV. CICLO. Taller de Litigación Avanzada (Inicio Juiicios Orales)"}];
/* ===== Motor de ponderaciones (hoja PORCENTAJES) · nº evaluaciones cruzado con el calendario oficial ===== */
var PON_AJ={"1":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"2":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"3":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"4":{"n":"Departamento 2 evaluaciones","ev":[30,40],"p":30},"5":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"6":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"7":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"8":{"n":"Departamento 2 evaluaciones","ev":[30,40],"p":30},"9":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"10":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"11":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"12":{"n":"Argumentación Jurídica y Debate","ev":[20,30,50],"p":null,"esp":1,"req":2},"13":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"14":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"15":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"16":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"17":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"18":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"19":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"20":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"21":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"22":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"23":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"24":{"n":"Taller de Integración I","ev":[20,30,40],"p":10,"esp":1,"nf":"La última evaluación debe ser ≥ 4,0"},"25":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"26":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"27":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"28":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"29":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"30":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"31":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"32":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"33":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"34":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"35":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"36":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"37":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"38":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"39":{"n":"Taller de Litigación","ev":[20,30,50],"p":null,"esp":1},"40":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"41":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"42":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"43":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"44":{"n":"Procedimientos Especiales Orales","ev":[45,45,10],"p":null,"esp":1},"45":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"46":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"47":{"n":"Taller de Integración I","ev":[20,30,40],"p":10,"esp":1,"nf":"La última evaluación debe ser ≥ 4,0"},"48":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"49":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"50":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"51":{"n":"Seminario de Investigación Jurídica","ev":[10,20,70],"p":null,"esp":1,"nf":"La entrega final (70%) se compone de 50% producto y 20% exposición"},"52":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"53":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"54":{"n":"Taller de Integración I","ev":[20,30,40],"p":10,"esp":1,"nf":"La última evaluación debe ser ≥ 4,0"},"55":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10}};
var PON_NA={"1":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"2":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"3":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"4":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"5":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"6":{"n":"Departamento 2 evaluaciones","ev":[30,40],"p":30},"7":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"8":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"9":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"10":{"n":"Departamento 3 evaluaciones","ev":[10,20,40],"p":30},"11":{"n":"Argumentación Jurídica y Debate","ev":[20,30,50],"p":null,"esp":1,"req":2},"12":{"n":"Departamento 2 evaluaciones","ev":[30,40],"p":30},"13":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"14":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"15":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"16":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"17":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"18":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"19":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"20":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"21":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"22":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"23":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"24":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"25":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"26":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"27":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"28":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"29":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"30":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"31":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"32":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"33":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"34":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"35":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"36":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"37":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"38":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"39":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"40":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"41":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"42":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"43":{"n":"Procedimientos Especiales Orales","ev":[45,45,10],"p":null,"esp":1},"44":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"45":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"46":{"n":"Taller de Litigación","ev":[20,30,50],"p":null,"esp":1},"47":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"48":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"49":{"n":"Metodología de la Investigación Jurídica","ev":[10,20,70],"p":null,"esp":1,"nf":"50% producto · 20% exposición"},"50":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"51":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"52":{"n":"Regular 3 evaluaciones","ev":[30,30,30],"p":10},"53":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"54":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"55":{"n":"Seminario de Tesis","ev":[10,20,70],"p":null,"esp":1,"nf":"50% producto · 20% exposición"},"56":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"57":{"n":"Regular 2 evaluaciones","ev":[40,50],"p":10},"58":{"n":"Taller de Litigación","ev":[20,30,50],"p":null,"esp":1}};
var PRU_DIURNO_NOTE="Calendario oficial de la Carrera, primavera 2026. Exámenes finales: semana del 5 al 11 de diciembre.";
var EVALS=EVALS_TECH, PRU_REG="tri", PRU_NOTE=PRU_TECH_NOTE;
window.__pruDatos=function(){ return {EVALS:EVALS, REG:PRU_REG}; };
/* v2.13.3 · semana de exámenes de las jornadas semestrales, y la ventana de exámenes del período para Inicio
   (trimestral: del primer al último «fin» del calendario; semestral: PRU_SEM_EXAMEN) */
var PRU_SEM_EXAMEN="12-05~12-11";
window.__pruExamenes=function(){
  var md=[];
  if(PRU_REG==="sem") md=PRU_SEM_EXAMEN.split("~");
  else EVALS.forEach(function(e){ if(e.fin&&/^\d\d-\d\d$/.test(e.fin)) md.push(e.fin); });
  if(!md.length) return null;
  md.sort(); return {ini:PRU_ANIO+"-"+md[0], fin:PRU_ANIO+"-"+md[md.length-1]};
};
let pruMode="mine";
const DOW=["dom","lun","mar","mié","jue","vie","sáb"];
function fmtOne(md){
  if(!md)return "—";
  md=String(md);
  if(md.indexOf("~")>=0){                       /* semana: "11-02~11-06" o "~11-02" */
    const p=md.split("~");
    /* espacios duros: si hay que partir la línea, se parte después de "Semana" y no en medio de la fecha */
    if(!p[0]){ const b=p[1]; return `Semana del\u00a0${+b.slice(3)}\u00a0${MESC[+b.slice(0,2)-1]}`; }
    const ma=+p[0].slice(0,2), da=+p[0].slice(3), mb=+p[1].slice(0,2), db=+p[1].slice(3);
    return `Semana del\u00a0${da}${ma!==mb?"\u00a0"+MESC[ma-1]:""}\u00a0al\u00a0${db}\u00a0${MESC[mb-1]}`;
  }
  const mm=+md.slice(0,2),dd=+md.slice(3);
  return `${DOW[new Date(2026,mm-1,dd).getDay()]} ${dd} ${MESC[mm-1]}`;
}
/* ¿La sección inscrita es del Plan No Ajustado? (bloques *pna y "Solo Seminario de Tesis") */
function _pruEsNA(k){return /pna$|tes$/.test(String(k||""));}
/* Id inscrito que corresponde a esta evaluación, según el plan del estudiante.
   Los números de asignatura se repiten entre planes, así que sin mirar el plan
   se mostrarían fechas de un ramo que el estudiante no cursa. */
function _pruIdIns(e,ids){
  for(var i=0;i<ids.length;i++){
    var id=ids[i];
    if(_pruEsNA(insc[id])){ if(e.naId!=null&&e.naId===id)return id; }
    else                  { if(e.id!=null&&e.id===id)return id; }
  }
  return null;
}
function fmtEval(arr){
  if(!arr||!arr.length)return '<span class="ednone">Por confirmar</span>';
  if(arr.length===1){const [md,s]=arr[0];return fmtOne(md)+(s!=null?` <span class="edsec">(S${s})</span>`:"");}
  return arr.map(([md,s])=>`<span class="edseg"><span class="edsec">S${s}</span> ${fmtOne(md)}</span>`).join("");
}
function pruEarliest(e){const ds=[...(e.p1||[]),...(e.p2||[])].map(x=>x[0]).concat(e.e1||[],e.e2||[],e.e3||[]).filter(Boolean).map(x=>String(x).replace(/^~/,""));return ds.length?ds.slice().sort()[0]:"99-99";}
/* ── Fechas que ya pasaron: se tachan, y cada ramo destaca su próxima evaluación ──
   Una fecha del calendario puede ser "MM-DD", "~MM-DD" (la semana que parte ese día) o "MM-DD~MM-DD" (un rango). */
var PRU_ANIO=2026;
function _pruDia(s){ return new Date(PRU_ANIO,+s.slice(0,2)-1,+s.slice(3)); }
function _pruHoy(){ var t=new Date(); return new Date(t.getFullYear(),t.getMonth(),t.getDate()); }
function _pruRango(md){
  if(!md||md==="?")return null; md=String(md);
  if(md.indexOf("~")<0){ var d=_pruDia(md); return {a:d,b:d}; }
  var p=md.split("~");
  if(!p[0]){ var a=_pruDia(p[1]), b=new Date(a); b.setDate(b.getDate()+6); return {a:a,b:b}; }
  return {a:_pruDia(p[0]),b:_pruDia(p[1])};
}
/* "pasada" si ya terminó, "hoy" si es hoy o está en curso, "" si viene o no tiene fecha */
function pruEstado(md){ var r=_pruRango(md); if(!r)return ""; var h=_pruHoy(); return r.b<h?"pasada":(r.a<=h?"hoy":""); }
function pruFalta(md){
  var r=_pruRango(md); if(!r)return ""; var n=Math.round((r.a-_pruHoy())/864e5);
  if(n<=0)return r.a.getTime()===r.b.getTime()?"Hoy":"Esta semana";
  return n===1?"Mañana":"En "+n+" días";
}
function _pruCls(md){ return pruEstado(md)==="pasada"?" edpast":""; }
function fmtEvalCol(arr,sec){
  if(!arr||!arr.length)return '<span class="ednone">Por confirmar</span>';
  if(sec){const f=arr.find(x=>String(x[1])===String(sec));if(f)return `<span class="edbig${_pruCls(f[0])}">${fmtOne(f[0])}</span>`;}
  if(arr.length===1){const [md,s]=arr[0];return `<span class="edbig${_pruCls(md)}">${fmtOne(md)}</span>`+(s!=null?`<span class="edsec"> (S${s})</span>`:"");}
  return arr.map(([md,s])=>`<span class="edseg${_pruCls(md)}"><span class="edsec">S${s}</span> ${fmtOne(md)}</span>`).join("");
}
/* fechas que se muestran en una columna: con sección conocida, solo la de esa sección */
function _pruMds(arr,sec){
  if(!arr||!arr.length)return [];
  if(sec){const f=arr.find(x=>String(x[1])===String(sec));if(f)return [f[0]];}
  return arr.map(x=>x[0]);
}
/* Estado de cada columna y de la tarjeta: la próxima evaluación pendiente y si ya pasó todo.
   «Por confirmar» cuenta como pendiente; «No aplica» y «No rinde examen», no. */
function _pruTarjeta(cols){
  var next=null, nextMd=null, ip=-1, conFecha=false, pend=false;
  cols.forEach(function(c,i){
    if(c.na){ c.st=""; return; }
    var est=c.mds.map(pruEstado);
    c.st=!c.mds.length?"":(est.every(function(s){ return s==="pasada"; })?"pasada":(est.indexOf("hoy")>=0?"hoy":""));
    if(c.mds.length)conFecha=true;
    if(c.st!=="pasada")pend=true;
    c.mds.forEach(function(md){
      var r=_pruRango(md); if(!r||pruEstado(md)==="pasada")return;
      if(!next||r.a<next){ next=r.a; nextMd=md; ip=i; }
    });
  });
  return {next:next, ip:ip, falta:nextMd?pruFalta(nextMd):"", term:conFecha&&!pend};
}
function _pruColHTML(c,prox){
  return `<div class="ecol${c.st==="pasada"?" pasada":""}${prox?" prox":""}"><div class="ecl">${c.lbl}</div><div class="ecv">${c.html}</div>`+
    (c.st==="pasada"?'<span class="eya-sr">, ya pasó</span>':(prox?`<div class="efalta">${prox}</div>`:""))+`</div>`;   /* el tachado no se lee en voz alta */
}
/* Para otras secciones (Estudiar, v2.7): la próxima evaluación de un ramo que el estudiante tiene inscrito,
   con su sección si la eligió. null si no lo tiene inscrito, si el calendario no está publicado o si ya no le quedan fechas. */
function _pruNorm(s){ return String(s||"").replace(/\([^)]*\)/g," ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim().replace(/\breorg\b/g,"reorganizacion"); }
window.__fechas={proxima:function(nombre){
  try{
    if(!pruebasVisibles())return null;
    var n=_pruNorm(nombre), ids=Object.keys(insc).map(Number), e=null;
    for(var i=0;i<EVALS.length;i++){ if(_pruNorm(EVALS[i].asig)===n){ e=EVALS[i]; break; } }
    if(!e||e.solo)return null;
    var cols;
    if(PRU_REG==="sem"){
      if(!ids.some(function(id){ var p=String(insc[id]||"").indexOf("na_")===0?"na":"aj"; return (e[p]||[]).indexOf(id)>=0; }))return null;
      cols=[{lbl:"1ª evaluación",mds:e.e1||[]},{lbl:"2ª evaluación",mds:e.e2||[]}];
      if(e.e3&&e.e3.length)cols.push({lbl:"3ª evaluación",mds:e.e3});
      cols.push({lbl:"Examen",mds:e.noExam?[]:[PRU_SEM_EXAMEN],na:!!e.noExam});
    } else {
      var idIns=_pruIdIns(e,ids); if(idIns==null)return null;
      var sec=keySec(insc[idIns]);
      cols=[{lbl:"1ª prueba",mds:_pruMds(e.p1,sec)},{lbl:"2ª prueba",mds:_pruMds(e.p2,sec)},{lbl:"Examen final",mds:(e.fin&&e.fin!=="?")?[e.fin]:[],na:!e.fin}];
    }
    var t=_pruTarjeta(cols); if(!t.next)return null;
    var md=null; cols[t.ip].mds.forEach(function(x){ var r=_pruRango(x); if(r&&r.a.getTime()===t.next.getTime())md=x; });
    return {nombre:cols[t.ip].lbl, dias:Math.round((t.next-_pruHoy())/864e5), texto:md?fmtOne(md):"", falta:t.falta};
  }catch(err){ return null; }
}};
function renderPru(mode,dest){
  const ib=document.getElementById("inscBox"), el=dest||document.getElementById("pruList");
  const ids=Object.keys(insc).map(Number);
  if(!dest && typeof aplicaVisPru==="function")aplicaVisPru();
  if(!pruebasVisibles()){
    if(ib){ib.style.display="none";ib.innerHTML="";}
    /* v2.15 · estado vacío, sin caja. Las fechas generales del período solo están cargadas para el trimestre TECH */
    if(el)el.innerHTML='<div class="u-vacio"><b>El calendario de evaluaciones de este período todavía no está publicado.</b>'+
      '<span>La Carrera lo dará a conocer más adelante y, cuando eso ocurra, aparecerá aquí con las fechas de cada ramo. '+
      (PRU_REG==="tri"?'Mientras tanto, abajo tienes las <b>fechas generales del período</b> según el calendario académico oficial. ':'')+
      'Mantente atento al <b>Mural</b>.</span></div>';
    return;
  }
  if(!dest){
    pruMode=mode;
    if(mode==="mine"){
      ib.style.display="";
      ib.innerHTML=ids.length?`<div class="ititle">Mostrando <b>tus ramos inscritos</b>. Para cambiarlos, ve a <b>Horario</b> y toca tus ramos.</div>`:`<div class="ititle">Aún no marcas ramos. Ve a <b>Horario</b>, toca los que inscribiste y vuelve aquí. Mientras tanto, mira <b>“Todas las pruebas”</b> arriba.</div>`;
    } else {ib.style.display="none";ib.innerHTML="";}
  }
  let list=EVALS.slice().sort((a,b)=>(a.alt?1:0)-(b.alt?1:0)||a.niv-b.niv||pruEarliest(a).localeCompare(pruEarliest(b)));
  if(mode==="mine")list=list.filter(e=>{
    if(PRU_REG==="sem")return ids.some(id=>{const p=String(insc[id]||"").indexOf("na_")===0?"na":"aj";return (e[p]||[]).includes(id);});
    return _pruIdIns(e,ids)!=null;
  });
  if(mode==="mine"&&!list.length){el.innerHTML="";return;}
  const colD=a=>(!a||!a.length)?'<span class="ednone">Por confirmar</span>':(a.length===1?`<span class="edbig${_pruCls(a[0])}">${fmtOne(a[0])}</span>`:a.map(md=>`<span class="edseg${_pruCls(md)}">${fmtOne(md)}</span>`).join(""));
  const tarjetas=list.map(e=>{
    if(PRU_REG==="sem"){
      let secTxt="";
      if(mode==="mine"){
        const hit=ids.find(id=>{const p=String(insc[id]||"").indexOf("na_")===0?"na":"aj";return (e[p]||[]).includes(id);});
        if(hit!=null){const m=/_sec(.+?)(?:_alt)?$/.exec(insc[hit]||"");if(m)secTxt=" · Sección "+m[1].replace(/_/g,"-");}
      }
      const ex=e.noExam?'<span class="ednone">No rinde examen</span>':'<span class="edseg">5–11 dic · por definir</span>';
      /* La 3ª columna solo se muestra si el ramo tiene tercera evaluación.
         Si e1 falta en primer año (niv 1-2), la evaluación existe pero la fija el departamento → "Por confirmar". */
      const tieneE3=!!(e.e3&&e.e3.length);
      const cols=[{lbl:"1ª evaluación",mds:e.e1||[],html:colD(e.e1)},{lbl:"2ª evaluación",mds:e.e2||[],html:colD(e.e2)}];
      if(tieneE3)cols.push({lbl:"3ª evaluación",mds:e.e3,html:colD(e.e3)});
      cols.push({lbl:"Examen",mds:e.noExam?[]:[PRU_SEM_EXAMEN],na:!!e.noExam,html:ex});
      const t=_pruTarjeta(cols), gridCls=tieneE3?"ecols ecols4":"ecols ecols3";
      return {next:t.next,term:t.term,html:`<div class="ecard${t.term?" eterm":""}"><div class="ehead"><b>${e.asig}</b><span class="eniv">Nivel ${e.niv}${e.plan==="na"?" · No ajustada":""}${e.alt?" · alterna":""}${secTxt}</span></div><div class="${gridCls}">${cols.map((c,i)=>_pruColHTML(c,i===t.ip?t.falta:"")).join("")}</div>${e.note?`<div class="enote">${e.note}</div>`:""}</div>`};
    }
    const idIns=(mode==="mine")?_pruIdIns(e,ids):null;
    const sec=(idIns!=null)?keySec(insc[idIns]):0;
    const secTxt=sec?` · S${sec}`:"";
    const finTxt=(e.fin==="?")?'<span class="ednone">Por confirmar</span>':(e.fin?`<span class="edbig${_pruCls(e.fin)}">${fmtOne(e.fin)}</span>`:"No aplica");
    const cols=e.solo?[]:[{lbl:"1ª prueba",mds:_pruMds(e.p1,sec),html:fmtEvalCol(e.p1,sec)},{lbl:"2ª prueba",mds:_pruMds(e.p2,sec),html:fmtEvalCol(e.p2,sec)},
                          {lbl:"Examen final",mds:(e.fin&&e.fin!=="?")?[e.fin]:[],na:!e.fin,html:finTxt}];
    const t=_pruTarjeta(cols);
    const colsTri=e.solo?"":`<div class="ecols">${cols.map((c,i)=>_pruColHTML(c,i===t.ip?t.falta:"")).join("")}</div>`;
    return {next:t.next,term:t.term,html:`<div class="ecard${t.term?" eterm":""}"><div class="ehead"><b>${e.asig}</b><span class="eniv">Nivel ${e.niv}${e.plan==="na"?" · Plan No Ajustado":""}${e.alt?" · alterno":""}${secTxt}</span></div>${colsTri}${e.note?`<div class="enote">${e.note}</div>`:""}</div>`};
  });
  /* En «tus ramos», primero lo que viene (por fecha) y al final los ramos que ya rindieron todo */
  let cuerpo;
  if(mode==="mine"){
    const orden=tarjetas.map((t,i)=>({t:t,i:i}));
    const grupo=x=>x.t.term?2:(x.t.next?0:1);
    orden.sort((x,y)=>grupo(x)-grupo(y)||(grupo(x)===0?x.t.next-y.t.next:0)||x.i-y.i);
    const vivas=orden.filter(x=>!x.t.term), listas=orden.filter(x=>x.t.term);
    cuerpo=vivas.map(x=>x.t.html).join("")+(listas.length?`<div class="eya-sep">Ya pasaron todas sus fechas</div>`+listas.map(x=>x.t.html).join(""):"");
  } else cuerpo=tarjetas.map(t=>t.html).join("");
  el.innerHTML=(PRU_NOTE?`<div class="pinfo">${PRU_NOTE}</div>`:"")+cuerpo;
}
/* ---------- Todas las pruebas (calendario completo, en ventana) ---------- */
var allPruModal=document.getElementById("allPruModal");
function pintaAllPru(){ var box=document.getElementById("allPruList"); if(box)renderPru("all",box); }
function abrirAllPru(){
  if(!pruebasVisibles())return;
  if(!allPruModal)return;
  pintaAllPru();
  allPruModal.style.display="flex";
  var x=document.getElementById("allPruX"); if(x)x.focus();
  if(typeof logInteraccion==="function")logInteraccion("pruebas","ver calendario completo");
}
function cerrarAllPru(){ if(allPruModal)allPruModal.style.display="none"; }
(function(){
  var b=document.getElementById("toAllPru"); if(b)b.onclick=abrirAllPru;
  var x=document.getElementById("allPruX"); if(x)x.onclick=cerrarAllPru;
  if(allPruModal)allPruModal.onclick=function(e){ if(e.target===allPruModal)cerrarAllPru(); };
})();
/* Ajusta la sección Pruebas según si la jornada tiene el calendario publicado.
   Se vuelve a aplicar cada vez que se cambia de jornada. */
var MSG_PRU_PEND="Se publicará cuando la Carrera lo informe.";
function aplicaVisPru(){
  var on=pruebasVisibles(), sec=document.getElementById("pru");
  if(!sec)return on;
  var barra=sec.querySelector(".horBtns"); if(barra)barra.style.display=on?"":"none";
  sec.querySelectorAll(".note").forEach(function(x){ x.style.display=on?"":"none"; });
  sec.querySelectorAll(".pinfo").forEach(function(x){ x.style.display=""; });   /* las fechas del período siempre se ven */
  /* v2.15 · las notas escritas para el trimestre TECH no van en las jornadas semestrales, tengan o no publicado su calendario */
  if(PRU_REG!=="tri")sec.querySelectorAll('[data-solo="tech"]').forEach(function(x){ x.style.display="none"; });
  var sub=sec.querySelector(".msub");
  if(sub){
    if(sub.textContent!==MSG_PRU_PEND)sub.dataset.orig=sub.textContent;
    sub.textContent=on?(sub.dataset.orig||sub.textContent):MSG_PRU_PEND;
  }
  return on;
}
aplicaVisPru();

renderPru("mine");
/* Navegación rápida por año sobre el tablero de avance.
   Se repinta sola cada vez que el tablero se vuelve a dibujar. */
(function(){
  var nav=document.getElementById("ynav"), board=document.getElementById("years");
  if(!nav||!board)return;
  var items=[];
  function irA(el){
    var r1=el.getBoundingClientRect(), r0=board.getBoundingClientRect();
    var dest=board.scrollLeft+(r1.left-r0.left)-6;
    try{ board.scrollTo({left:dest,behavior:"smooth"}); }catch(e){ board.scrollLeft=dest; }
  }
  function marca(i){ [].forEach.call(nav.children,function(b,k){ b.classList.toggle("on",k===i); }); }
  function pinta(){
    var cols=[].slice.call(board.querySelectorAll(".lvl"));
    var vistos={}; items=[];
    cols.forEach(function(c){
      var e=c.querySelector(".lvl-eyebrow"); if(!e)return;
      var t=(e.textContent||"").trim(); if(!t||vistos[t])return;
      vistos[t]=1; items.push({t:t,el:c});
    });
    nav.innerHTML="";
    if(items.length<2)return;
    items.forEach(function(it,i){
      var b=document.createElement("button");
      b.type="button"; b.textContent=it.t;
      b.setAttribute("aria-label","Ir a "+it.t);
      b.onclick=function(){ irA(it.el); marca(i); };
      nav.appendChild(b);
    });
    marca(0);
  }
  var tm=null;
  board.addEventListener("scroll",function(){
    clearTimeout(tm);
    tm=setTimeout(function(){
      if(!items.length)return;
      var r0=board.getBoundingClientRect(), best=0;
      items.forEach(function(it,i){ if(it.el.getBoundingClientRect().left-r0.left<=24)best=i; });
      marca(best);
    },90);
  });
  try{ new MutationObserver(pinta).observe(board,{childList:true}); }catch(e){}
  pinta();
})();

renderHorView("fit");
