/**
 * Datos de "Armá la PC contra reloj", modos de juego y persistencia de desbloqueo.
 */

const PROGRESS_KEY = 'salaDeJuegos_pcBuilder_progress_v1';

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { hardModeWon: false, easyWins: 0 };
    const parsed = JSON.parse(raw);
    return {
      hardModeWon: Boolean(parsed.hardModeWon),
      easyWins: Number.isFinite(parsed.easyWins) ? parsed.easyWins : 0,
    };
  } catch {
    return { hardModeWon: false, easyWins: 0 };
  }
}

function saveProgress(data) {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
  } catch {
    // Ignorar si localStorage está restringido
  }
}

/**
 * Devuelve true cuando el jugador ya ganó el modo Difícil.
 */
export function isCustomModeUnlocked() {
  return loadProgress().hardModeWon;
}

/**
 * Lógica preparada: llamar a esta función cuando el modo Difícil esté
 * implementado y el jugador complete una partida victoriosa en Difícil.
 */
export function markHardModeWon() {
  const progress = loadProgress();
  progress.hardModeWon = true;
  saveProgress(progress);
  return progress;
}

export function recordModeWin(modeId) {
  const progress = loadProgress();
  if (modeId === 'facil') {
    progress.easyWins += 1;
  } else if (modeId === 'dificil') {
    progress.hardModeWon = true;
  }
  saveProgress(progress);
  return progress;
}

export const GAME_MODES = [
  {
    id: 'facil',
    name: 'Fácil',
    status: 'playable',
    badge: 'JUGABLE',
    timeSeconds: 120,
    penaltySeconds: 5,
    tutorial: true,
    description: 'Tutorial interactivo paso a paso que explica cada componente, su orden y su ubicación. Ideal para arrancar.',
    meta: ['2:00 min', 'Penalización −5 s', 'Con guía'],
  },
  {
    id: 'normal',
    name: 'Normal',
    status: 'dev',
    badge: 'En desarrollo',
    timeSeconds: 90,
    penaltySeconds: 8,
    tutorial: false,
    description: 'Menos tiempo y sin ayuda paso a paso para poner a prueba tu memoria de hardware.',
    meta: ['Próximamente'],
  },
  {
    id: 'dificil',
    name: 'Difícil',
    status: 'dev',
    badge: 'En desarrollo',
    timeSeconds: 60,
    penaltySeconds: 12,
    tutorial: false,
    description: 'Contra reloj intenso con penalizaciones altas y sin pistas en las ranuras.',
    meta: ['Próximamente'],
  },
  {
    id: 'personalizado',
    name: 'Personalizado',
    status: 'locked',
    badge: 'Bloqueado',
    timeSeconds: 90,
    penaltySeconds: 5,
    tutorial: false,
    lockedReason: 'Se desbloquea al ganar el modo Difícil',
    description: 'Elegí tu propio tiempo límite, penalización y si querés activar o no las guías.',
    meta: ['Requiere ganar Difícil'],
  },
];

export const PC_COMPONENTS = [
  {
    id: 'gabinete',
    order: 0,
    name: 'Gabinete',
    shortName: 'Gabinete',
    slotLabel: 'Chasis principal',
    spec: 'Torre ATX',
    tutorial: 'Es la estructura que sostiene, protege y ventila todos los componentes. Siempre arrancamos ubicando el gabinete en la mesa de trabajo.',
    successMsg: '¡Gabinete listo! Ahora ya tenemos el interior preparado para instalar las piezas.',
    wrongSlotHint: 'El gabinete es la base: colocalo primero en la mesa de trabajo.',
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true">
      <rect x="11" y="5" width="26" height="38" rx="3"/>
      <rect x="15" y="10" width="18" height="17" rx="1.5"/>
      <circle cx="24" cy="34" r="2.6"/>
      <line x1="17" y1="39" x2="31" y2="39"/>
    </svg>`,
  },
  {
    id: 'fuente',
    order: 1,
    name: 'Fuente de poder',
    shortName: 'Fuente',
    slotLabel: 'Bahía inferior (PSU)',
    spec: '650W · 80+',
    tutorial: 'Convierte la corriente eléctrica para alimentar cada pieza. Conviene atornillarla en la bahía inferior antes de montar la placa madre para trabajar con espacio.',
    successMsg: '¡Fuente instalada! Ya tenemos la energía ubicada en la base del gabinete.',
    wrongSlotHint: 'La fuente va en la bahía inferior izquierda (PSU) del gabinete.',
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true">
      <rect x="6" y="12" width="36" height="24" rx="3"/>
      <circle cx="20" cy="24" r="7"/>
      <circle cx="20" cy="24" r="2"/>
      <path d="M32 18h5M32 24h5M32 30h5"/>
    </svg>`,
  },
  {
    id: 'placa-madre',
    order: 2,
    name: 'Placa madre',
    shortName: 'Placa madre',
    slotLabel: 'Base central',
    spec: 'Motherboard ATX',
    tutorial: 'Es el circuito principal donde se conectan el procesador, la RAM, el disco y la placa de video. Va fijada en el panel central del gabinete.',
    successMsg: '¡Placa madre montada! Ya podés colocar los componentes sobre ella.',
    wrongSlotHint: 'La placa madre ocupa el panel central principal dentro del gabinete.',
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true">
      <rect x="7" y="7" width="34" height="34" rx="3"/>
      <rect x="13" y="13" width="12" height="12" rx="1.5"/>
      <line x1="31" y1="12" x2="31" y2="26"/>
      <line x1="35" y1="12" x2="35" y2="26"/>
      <line x1="13" y1="32" x2="29" y2="32"/>
      <line x1="13" y1="36" x2="24" y2="36"/>
    </svg>`,
  },
  {
    id: 'procesador',
    order: 3,
    name: 'Procesador (CPU)',
    shortName: 'Procesador',
    slotLabel: 'Zócalo CPU',
    spec: 'Socket CPU',
    tutorial: 'Es el cerebro de la computadora: ejecuta instrucciones y cálculos. Se apoya con cuidado en el zócalo cuadrado superior de la placa madre.',
    successMsg: '¡Procesador encajado! El cerebro de la PC está en su zócalo.',
    wrongSlotHint: 'El procesador va en el zócalo cuadrado (CPU) arriba a la izquierda de la placa madre.',
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true">
      <rect x="13" y="13" width="22" height="22" rx="3"/>
      <rect x="19" y="19" width="10" height="10" rx="1"/>
      <path d="M18 7v6M24 7v6M30 7v6M18 35v6M24 35v6M30 35v6M7 18h6M7 24h6M7 30h6M35 18h6M35 24h6M35 30h6"/>
    </svg>`,
  },
  {
    id: 'ram',
    order: 4,
    name: 'Memoria RAM',
    shortName: 'RAM',
    slotLabel: 'Ranuras DIMM',
    spec: '16 GB DDR4',
    tutorial: 'Guarda los datos temporales de los programas que están abiertos para que todo funcione rápido. Va en las ranuras verticales a la derecha del procesador.',
    successMsg: '¡Memoria RAM colocada! Los seguros laterales hicieron clic.',
    wrongSlotHint: 'La RAM va en las ranuras verticales (DIMM) a la derecha del procesador.',
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true">
      <rect x="6" y="16" width="36" height="16" rx="2"/>
      <rect x="11" y="20" width="5" height="8"/>
      <rect x="19" y="20" width="5" height="8"/>
      <rect x="27" y="20" width="5" height="8"/>
      <path d="M10 32v4M16 32v4M22 32v4M28 32v4M34 32v4M38 32v4"/>
    </svg>`,
  },
  {
    id: 'disco',
    order: 5,
    name: 'Disco SSD',
    shortName: 'Disco',
    slotLabel: 'Ranura M.2 / SSD',
    spec: '512 GB NVMe',
    tutorial: 'Almacena Windows, programas y tus archivos de forma permanente (no se borran al apagar). Conviene instalarlo antes de la placa de video para no tapar la ranura.',
    successMsg: '¡Disco SSD instalado! Ahí se guardarán el sistema operativo y los archivos.',
    wrongSlotHint: 'El disco SSD va en la ranura M.2 / almacenamiento en la zona media de la placa madre.',
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true">
      <rect x="9" y="11" width="30" height="26" rx="3"/>
      <circle cx="24" cy="22" r="5"/>
      <line x1="15" y1="32" x2="33" y2="32"/>
      <circle cx="14" cy="16" r="1.2" fill="currentColor"/>
      <circle cx="34" cy="16" r="1.2" fill="currentColor"/>
    </svg>`,
  },
  {
    id: 'gpu',
    order: 6,
    name: 'Placa de video',
    shortName: 'Placa de video',
    slotLabel: 'Ranura PCIe x16',
    spec: 'GPU Dedicada',
    tutorial: 'Procesa los gráficos, imágenes y juegos en pantalla. Como es grande, se coloca en la ranura PCIe horizontal después del disco y la RAM.',
    successMsg: '¡Placa de video instalada! Ya casi terminamos el armado.',
    wrongSlotHint: 'La placa de video va en la ranura PCIe horizontal en la parte inferior de la placa madre.',
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true">
      <rect x="6" y="13" width="36" height="20" rx="3"/>
      <circle cx="18" cy="23" r="5.5"/>
      <circle cx="32" cy="23" r="5.5"/>
      <line x1="12" y1="33" x2="12" y2="37"/>
      <line x1="18" y1="33" x2="18" y2="37"/>
      <line x1="24" y1="33" x2="24" y2="37"/>
    </svg>`,
  },
  {
    id: 'cables',
    order: 7,
    name: 'Cables de energía',
    shortName: 'Cables',
    slotLabel: 'Conexiones internas',
    spec: '24p + CPU + PCIe',
    tutorial: 'Último paso: conectar los cables desde la fuente hacia la placa madre, el procesador y la placa de video para darles corriente y poder encender la PC.',
    successMsg: '¡Todos los cables conectados! PC armada y lista para encender.',
    wrongSlotHint: 'Los cables van en el canal de conexiones internas abajo a la derecha.',
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="8" y="10" width="10" height="10" rx="2"/>
      <rect x="30" y="28" width="10" height="10" rx="2"/>
      <path d="M13 20v6c0 4 3 7 7 7h10"/>
      <path d="M18 15h8c5 0 9 4 9 9v4"/>
    </svg>`,
  },
];
