// Fuente única de las etapas del tracker de Contactos — la usan el tablero, la tabla, el
// formulario de alta y la ficha, así que un cambio de vocabulario se hace en un solo lugar.
export const ETAPAS_CONTACTO = [
  { valor: "objetivo", etiqueta: "Objetivo" },
  { valor: "contactado", etiqueta: "Contactado" },
  { valor: "en_conversacion", etiqueta: "En conversación" },
  { valor: "activo", etiqueta: "Activo" },
  { valor: "dormido", etiqueta: "Dormido" },
];

export const CANALES_CONTACTO = [
  { valor: "", etiqueta: "Sin definir" },
  { valor: "mail", etiqueta: "Mail" },
  { valor: "linkedin", etiqueta: "LinkedIn" },
  { valor: "whatsapp", etiqueta: "WhatsApp" },
];
