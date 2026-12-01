/**
 * Datos de la landing que la API NO entrega.
 * Edita este archivo para cambiar textos, enlaces o contacto sin tocar el diseño.
 * Los datos del ciclo (nombre, fechas, vacantes, precio, requisitos) vienen de la API.
 */
import type { Area } from "../lib/ciclo";

const VIDEO_URL = "https://www.facebook.com/reel/1930530414777010";

export const sitio = {
  nombre: "CEPRE UNAJMA",
  descripcion:
    "Centro Preuniversitario de la Universidad Nacional José María Arguedas. Prepárate e ingresa a la UNAJMA.",

  urls: {
    matricularme: "https://sgcepre.unajma.edu.pe/postulante/inscripcion",
    acceder: "https://sgcepre.unajma.edu.pe/",
  },

  lema: "Ingresa a la UNAJMA a través del CEPRE",

  /** Agrupación de carreras por área (la API no la entrega). */
  areas: [
    {
      nombre: "Área A",
      carreras: [
        "Ingeniería Civil",
        "Ingeniería Agroindustrial",
        "Ingeniería de Sistemas",
        "Ingeniería Ambiental",
        "Matemáticas y Estadística Aplicadas",
      ],
    },
    { nombre: "Área B", carreras: ["Enfermería", "Psicología"] },
    {
      nombre: "Área C",
      carreras: [
        "Administración de Empresas",
        "Contabilidad",
        "Educación Primaria Intercultural",
      ],
    },
  ] satisfies Area[],

  horarioClases: "Lunes a viernes de 7:00 a. m. a 1:00 p. m.",

  /** Montos de las cuotas (la API solo indica cuántas cuotas hay). Pon `undefined` para ocultarlo. */
  cuotas: {
    total: 650,
    detalle: ["1.ª cuota: S/ 500.00", "2.ª cuota: S/ 150.00"],
  } as { total: number; detalle: string[] } | undefined,

  pasos: [
    "Mira el video guía de matrícula.",
    "Ten listos los requisitos de matrícula escaneados.",
    "Regístrate en el sistema completando todos los datos solicitados.",
    "Realiza el pago del ciclo en cualquiera de estas entidades financieras: Caja de la sede administrativa de la UNAJMA (Jr. Juan Francisco Ramos N° 380, al costado del Parque José María Arguedas – Andahuaylas), Banco de la nación (Con el código de pago asignado), Caja Ica (Con el código asignado). Recuerda que una vez realizado el pago no hay devolución",
    "Acércate a la oficina del CEPRE para tomarte la foto de tu carné de estudiante.",
  ],

  video: {
    url: VIDEO_URL,
    embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(VIDEO_URL)}&show_text=false&autoplay=true`,
  },

  contacto: {
    direccion: "Av. Sol Naciente – Totoral, San Jerónimo",
    referencia: "A la altura del Óvalo del Niño",
    telefonos: ["912 757 826", "922 803 833"],
    correo: "cepre@unajma.edu.pe",
    web: "cepre.unajma.edu.pe",
    atencion: [
      "Lunes a viernes",
      "08:00 a. m. – 01:00 p. m.",
      "02:00 p. m. – 04:30 p. m.",
    ],
    // Verificar que estas direcciones de redes sean las oficiales.
    tiktok: {
      usuario: "@cepre.unajma",
      url: "https://www.tiktok.com/@cepre.unajma",
    },
    facebook: {
      nombre: "Cepre Unajma",
      url: "https://www.facebook.com/cepreunajma",
    },
  },
};
