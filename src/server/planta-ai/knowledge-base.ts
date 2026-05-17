export type PlantCareProfile = {
  slug: string;
  commonNames: string[];
  scientificName: string;
  category: string;
  aliases: string[];
  idealLight: string;
  watering: {
    spring: string;
    summer: string;
    fall: string;
    winter: string;
    baselineMlPerLiter: number;
    signalsExcess: string[];
    signalsDefect: string[];
    tips: string[];
  };
  substrate: string;
  humidity: string;
  temperature: string;
  fertilization: {
    frequency: string;
    type: string;
    applicationMethod: string;
    seasonalAdjustments: string[];
  };
  pruning: {
    frequency: string;
    bestTime: string;
    techniques: string[];
  };
  repotting: {
    frequency: string;
    bestTime: string;
    instructions: string[];
  };
  commonIssues: Array<{ issue: string; solution: string }>;
  seasonalCare: Array<{ season: string; recommendations: string[] }>;
  preventionTips: string[];
  toxicityWarning?: string;
  sources: string[];
};

export type SymptomRule = {
  slug: string;
  label: string;
  category:
    | "watering"
    | "light"
    | "nutrition"
    | "pest"
    | "disease"
    | "environment";
  symptomKeywords: string[];
  contextKeywords?: string[];
  contradictoryKeywords?: string[];
  description: string;
  causes: string[];
  safeActions: string[];
  escalationSigns: string[];
  contagious: boolean;
  severityBias: "Leve" | "Moderada" | "Crítica";
  evidenceHints: string[];
  sources: string[];
};

export const plantCareProfiles: PlantCareProfile[] = [
  {
    slug: "monstera-deliciosa",
    commonNames: ["Monstera", "Costilla de Adán", "Monstera deliciosa"],
    scientificName: "Monstera deliciosa",
    category: "tropical",
    aliases: ["monstera", "costilla de adan", "costilla de adán"],
    idealLight: "luz brillante indirecta, sin sol fuerte del mediodía",
    watering: {
      spring: "cada 7-10 días, dejando secar 3-5 cm superficiales",
      summer: "cada 5-8 días, ajustando según calor y ventilación",
      fall: "cada 8-12 días",
      winter: "cada 12-16 días",
      baselineMlPerLiter: 180,
      signalsExcess: ["hojas amarillas uniformes", "pecíolos blandos", "sustrato pesado por varios días"],
      signalsDefect: ["bordes secos", "hojas caídas con sustrato seco", "raíces aéreas muy deshidratadas"],
      tips: ["riega despacio hasta humedecer todo el sustrato", "evita agua estancada en el plato"],
    },
    substrate: "mezcla aireada con corteza, perlita y fibra de coco o turba",
    humidity: "media a alta, ideal 55-70%",
    temperature: "18-30°C",
    fertilization: {
      frequency: "cada 4-6 semanas en crecimiento",
      type: "fertilizante balanceado para follaje",
      applicationMethod: "aplicar a media dosis sobre sustrato húmedo",
      seasonalAdjustments: ["reducir en invierno", "suspender si la planta está estresada o recién trasplantada"],
    },
    pruning: {
      frequency: "según hojas dañadas o control de tamaño",
      bestTime: "primavera o inicio de verano",
      techniques: ["retira hojas amarillas desde la base", "desinfecta tijeras entre cortes"],
    },
    repotting: {
      frequency: "cada 12-24 meses",
      bestTime: "primavera",
      instructions: ["sube solo un tamaño de maceta", "revisa raíces negras o blandas antes de replantar"],
    },
    commonIssues: [
      { issue: "amarillamiento por exceso de riego", solution: "espacia riegos y mejora aireación del sustrato" },
      { issue: "bordes marrones por aire seco o sales", solution: "ajusta humedad y evita fertilizar en exceso" },
    ],
    seasonalCare: [
      { season: "Verano", recommendations: ["vigila deshidratación por calor", "protege de sol directo fuerte"] },
      { season: "Invierno", recommendations: ["reduce frecuencia de riego", "aleja de corrientes frías"] },
    ],
    preventionTips: ["rota la maceta para crecimiento equilibrado", "limpia hojas para mejorar fotosíntesis"],
    toxicityWarning: "Puede ser irritante o tóxica para mascotas y niños si mastican hojas o tallos.",
    sources: ["perfil interno planta-ai: monstera-deliciosa v1"],
  },
  {
    slug: "pothos",
    commonNames: ["Pothos", "Potus", "Epipremnum"],
    scientificName: "Epipremnum aureum",
    category: "tropical",
    aliases: ["pothos", "potus", "epipremnum"],
    idealLight: "luz indirecta media a brillante",
    watering: {
      spring: "cada 7-10 días",
      summer: "cada 5-8 días",
      fall: "cada 8-12 días",
      winter: "cada 12-16 días",
      baselineMlPerLiter: 160,
      signalsExcess: ["amarillamiento", "tallos blandos", "sustrato constantemente húmedo"],
      signalsDefect: ["hojas enrolladas", "decaimiento con sustrato seco", "puntas crujientes"],
      tips: ["prefiere secado parcial entre riegos", "mejor riego profundo que riegos pequeños frecuentes"],
    },
    substrate: "universal aireado con perlita",
    humidity: "40-65%",
    temperature: "18-29°C",
    fertilization: {
      frequency: "cada 4-6 semanas en crecimiento",
      type: "fertilizante líquido balanceado",
      applicationMethod: "media dosis en riego",
      seasonalAdjustments: ["baja frecuencia en otoño", "casi suspende en invierno"],
    },
    pruning: {
      frequency: "mensual si se quiere densidad",
      bestTime: "primavera y verano",
      techniques: ["corta sobre un nudo", "usa esquejes sanos para propagación"],
    },
    repotting: {
      frequency: "cada 12-18 meses",
      bestTime: "primavera",
      instructions: ["reemplaza sustrato agotado", "asegura drenaje real"],
    },
    commonIssues: [
      { issue: "crecimiento largo y débil", solution: "más luz indirecta y poda de estímulo" },
      { issue: "hojas amarillas", solution: "revisa riego y drenaje antes de fertilizar" },
    ],
    seasonalCare: [
      { season: "Verano", recommendations: ["vigila evaporación", "evita sol directo intenso"] },
      { season: "Invierno", recommendations: ["no sobre-riegues", "mantén lejos de aire acondicionado frío"] },
    ],
    preventionTips: ["revisa nudos y envés de hojas cada semana", "no la dejes semanas con agua en cubremaceta"],
    toxicityWarning: "Tóxica para mascotas si la mastican.",
    sources: ["perfil interno planta-ai: pothos v1"],
  },
  {
    slug: "sansevieria",
    commonNames: ["Sansevieria", "Lengua de suegra", "Dracaena trifasciata"],
    scientificName: "Dracaena trifasciata",
    category: "suculenta",
    aliases: ["sansevieria", "lengua de suegra", "snake plant", "dracaena trifasciata"],
    idealLight: "luz indirecta media a brillante; tolera menos luz",
    watering: {
      spring: "cada 12-18 días",
      summer: "cada 10-14 días",
      fall: "cada 14-20 días",
      winter: "cada 20-30 días",
      baselineMlPerLiter: 90,
      signalsExcess: ["base blanda", "hojas colapsadas", "olor a pudrición"],
      signalsDefect: ["arrugas en hojas", "puntas secas", "sustrato totalmente seco por semanas"],
      tips: ["deja secar bien el sustrato", "en macetas grandes el exceso de agua es más riesgoso"],
    },
    substrate: "muy drenante, tipo cactus/suculenta",
    humidity: "baja a media",
    temperature: "16-30°C",
    fertilization: {
      frequency: "cada 6-8 semanas en crecimiento",
      type: "fertilizante suave para suculentas o balanceado",
      applicationMethod: "dosis baja",
      seasonalAdjustments: ["evita fertilizar en invierno", "no fertilices plantas con raíces comprometidas"],
    },
    pruning: {
      frequency: "solo hojas dañadas",
      bestTime: "todo el año si es sanitario",
      techniques: ["corta hojas blandas desde la base", "desinfecta la herramienta"],
    },
    repotting: {
      frequency: "cada 2-3 años",
      bestTime: "primavera",
      instructions: ["usa maceta con drenaje", "no aumentes demasiado el tamaño"],
    },
    commonIssues: [
      { issue: "pudrición por exceso de agua", solution: "seca, poda tejido afectado y cambia a sustrato drenante" },
      { issue: "etiolación", solution: "mueve a luz más brillante gradualmente" },
    ],
    seasonalCare: [
      { season: "Lluvias", recommendations: ["vigila humedad retenida", "reduce riegos si el secado es lento"] },
      { season: "Invierno", recommendations: ["minimiza el riego", "evita temperaturas muy bajas"] },
    ],
    preventionTips: ["elige maceta con orificios", "no riegues por calendario fijo si el sustrato sigue húmedo"],
    toxicityWarning: "Levemente tóxica para mascotas si se ingiere.",
    sources: ["perfil interno planta-ai: sansevieria v1"],
  },
  {
    slug: "cactus-succulent-generic",
    commonNames: ["Cactus o suculenta", "Suculenta"],
    scientificName: "Succulent group",
    category: "suculenta",
    aliases: ["cactus", "suculenta", "succulent"],
    idealLight: "mucha luz y varias horas de claridad; algunas especies toleran sol directo gradual",
    watering: {
      spring: "cada 10-16 días",
      summer: "cada 7-12 días",
      fall: "cada 12-18 días",
      winter: "cada 20-35 días",
      baselineMlPerLiter: 80,
      signalsExcess: ["hojas translúcidas", "tejido blando", "base oscura o con olor"],
      signalsDefect: ["hojas arrugadas", "pérdida de turgencia", "sustrato seco por tiempo prolongado"],
      tips: ["riega solo cuando el sustrato esté completamente seco", "no pulverices si hay poca ventilación"],
    },
    substrate: "mezcla muy drenante para cactus y suculentas",
    humidity: "baja a media",
    temperature: "15-32°C",
    fertilization: {
      frequency: "cada 6-8 semanas en crecimiento",
      type: "fertilizante bajo en nitrógeno",
      applicationMethod: "dosis baja en temporada activa",
      seasonalAdjustments: ["suspende en reposo", "no fertilices plantas blandas o estresadas"],
    },
    pruning: {
      frequency: "mínima, solo tejido dañado",
      bestTime: "primavera",
      techniques: ["retira partes podridas con herramienta esterilizada"],
    },
    repotting: {
      frequency: "cada 2-3 años",
      bestTime: "primavera",
      instructions: ["espera unos días antes del primer riego tras trasplante", "usa recipiente apenas mayor"],
    },
    commonIssues: [
      { issue: "pudrición", solution: "corta tejido afectado y seca antes de replantar" },
      { issue: "falta de luz", solution: "más luz gradual para evitar quemaduras" },
    ],
    seasonalCare: [
      { season: "Verano", recommendations: ["protege de calor extremo si la maceta se recalienta", "mejora ventilación"] },
      { season: "Invierno", recommendations: ["baja mucho la frecuencia de riego", "evita heladas"] },
    ],
    preventionTips: ["prioriza drenaje antes que fertilización", "corrige luz de manera gradual"],
    sources: ["perfil interno planta-ai: cactus-succulent-generic v1"],
  },
  {
    slug: "orchid-phalaenopsis",
    commonNames: ["Orquídea Phalaenopsis", "Orquídea"],
    scientificName: "Phalaenopsis spp.",
    category: "orquídea",
    aliases: ["orquidea", "orquídea", "phalaenopsis"],
    idealLight: "luz brillante filtrada",
    watering: {
      spring: "cada 6-9 días",
      summer: "cada 4-7 días",
      fall: "cada 7-10 días",
      winter: "cada 8-12 días",
      baselineMlPerLiter: 140,
      signalsExcess: ["raíces marrones blandas", "corona húmeda", "hojas flácidas sin secado"],
      signalsDefect: ["raíces plateadas por largo tiempo", "hojas arrugadas", "sustrato seco muy rápido"],
      tips: ["evita dejar agua en la corona", "revisa raíces visibles como indicador"],
    },
    substrate: "corteza para orquídeas con excelente aireación",
    humidity: "50-70%",
    temperature: "18-28°C",
    fertilization: {
      frequency: "cada 2-4 semanas en crecimiento",
      type: "fertilizante para orquídeas",
      applicationMethod: "débilmente y con regularidad",
      seasonalAdjustments: ["reduce dosis si hay menos crecimiento", "lava sales cada varias semanas"],
    },
    pruning: {
      frequency: "después de floración o por tejido muerto",
      bestTime: "tras floración",
      techniques: ["corta vara seca", "no retires raíces sanas"],
    },
    repotting: {
      frequency: "cada 12-24 meses",
      bestTime: "cuando termina floración",
      instructions: ["cambia corteza degradada", "no entierres la corona"],
    },
    commonIssues: [
      { issue: "pudrición de raíces", solution: "retira raíces blandas y mejora secado" },
      { issue: "falta de floración", solution: "más luz filtrada y diferencia térmica suave" },
    ],
    seasonalCare: [
      { season: "Verano", recommendations: ["vigila calor y ventilación", "ajusta riego según secado del sustrato"] },
      { season: "Invierno", recommendations: ["evita corrientes frías", "mantén buena luz"] },
    ],
    preventionTips: ["no dejes agua acumulada en la corona", "revisa raíces transparentes del tiesto cuando existan"],
    toxicityWarning: "Generalmente no se considera tóxica, pero evita ingestión.",
    sources: ["perfil interno planta-ai: orchid-phalaenopsis v1"],
  },
  {
    slug: "generic-houseplant",
    commonNames: ["Planta de interior", "Planta no identificada"],
    scientificName: "Unknown houseplant",
    category: "general",
    aliases: ["planta", "interior"],
    idealLight: "luz indirecta brillante mientras se confirma la especie",
    watering: {
      spring: "cada 7-12 días según secado",
      summer: "cada 5-10 días según calor",
      fall: "cada 8-14 días",
      winter: "cada 10-18 días",
      baselineMlPerLiter: 150,
      signalsExcess: ["amarillamiento uniforme", "tallos blandos", "sustrato encharcado"],
      signalsDefect: ["hojas secas o crujientes", "decaimiento con sustrato seco"],
      tips: ["verifica secado real antes de repetir riego", "ajusta por especie cuando se confirme"],
    },
    substrate: "mezcla universal con drenaje razonable",
    humidity: "40-65%",
    temperature: "18-28°C",
    fertilization: {
      frequency: "cada 4-6 semanas en crecimiento si la planta está estable",
      type: "fertilizante balanceado suave",
      applicationMethod: "media dosis",
      seasonalAdjustments: ["no fertilizar si la planta está en crisis", "reducir en invierno"],
    },
    pruning: {
      frequency: "sanitaria o de forma",
      bestTime: "primavera",
      techniques: ["retira hojas dañadas", "evita podas drásticas si está débil"],
    },
    repotting: {
      frequency: "según raíces y compactación",
      bestTime: "primavera",
      instructions: ["confirma salud radicular antes", "usa maceta con drenaje"],
    },
    commonIssues: [
      { issue: "exceso de riego", solution: "espaciar riegos y confirmar drenaje" },
      { issue: "falta de luz", solution: "acercar a fuente de luz filtrada" },
    ],
    seasonalCare: [
      { season: "Todo el año", recommendations: ["observa velocidad de secado", "no apliques cambios bruscos"] },
    ],
    preventionTips: ["documenta síntomas con fecha", "confirma especie antes de tratamientos intensos"],
    sources: ["perfil interno planta-ai: generic-houseplant v1"],
  },
];

export const supplementalPlantCareProfiles: PlantCareProfile[] = [
  {
    slug: "aloe-vera",
    commonNames: ["Aloe Vera", "Sabila"],
    scientificName: "Aloe vera",
    category: "suculenta",
    aliases: ["aloe vera", "aloe", "sabila"],
    idealLight: "mucha luz brillante, con adaptacion gradual al sol directo",
    watering: {
      spring: "cada 10-15 dias",
      summer: "cada 7-12 dias",
      fall: "cada 12-18 dias",
      winter: "cada 18-28 dias",
      baselineMlPerLiter: 85,
      signalsExcess: ["hojas blandas", "base translúcida", "olor a pudricion"],
      signalsDefect: ["hojas delgadas o arrugadas", "puntas secas", "sustrato completamente seco por semanas"],
      tips: ["deja secar bien el sustrato entre riegos", "evita cubremacetas sin drenaje"],
    },
    substrate: "mezcla muy drenante tipo cactus",
    humidity: "baja a media",
    temperature: "16-32C",
    fertilization: {
      frequency: "cada 6-8 semanas en crecimiento",
      type: "fertilizante suave para suculentas",
      applicationMethod: "dosis baja sobre sustrato ligeramente humedo",
      seasonalAdjustments: ["suspende en invierno", "no fertilices si hay pudricion o estres severo"],
    },
    pruning: {
      frequency: "retiro de hojas danadas segun necesidad",
      bestTime: "primavera",
      techniques: ["retira hojas muy blandas desde la base", "desinfecta herramientas"],
    },
    repotting: {
      frequency: "cada 2-3 anos",
      bestTime: "primavera",
      instructions: ["elige recipiente apenas mayor", "espera unos dias antes del primer riego tras trasplantar"],
    },
    commonIssues: [
      { issue: "pudricion por exceso de agua", solution: "seca raices, cambia sustrato y espacia riegos" },
      { issue: "etiolacion", solution: "sube la luz gradualmente" },
    ],
    seasonalCare: [
      { season: "Verano", recommendations: ["vigila calor extremo en ventanas muy calientes", "mejora ventilacion"] },
      { season: "Invierno", recommendations: ["reduce mucho el riego", "evita frio intenso"] },
    ],
    preventionTips: ["no riegues si el centro sigue turgente y el sustrato no seco", "usa macetas con drenaje real"],
    sources: ["perfil interno planta-ai: aloe-vera v1"],
  },
  {
    slug: "ficus-elastica",
    commonNames: ["Ficus elastica", "Arbol del caucho", "Rubber Plant"],
    scientificName: "Ficus elastica",
    category: "tropical",
    aliases: ["ficus elastica", "rubber plant", "caucho"],
    idealLight: "luz brillante indirecta",
    watering: {
      spring: "cada 7-10 dias",
      summer: "cada 5-8 dias",
      fall: "cada 8-12 dias",
      winter: "cada 12-16 dias",
      baselineMlPerLiter: 170,
      signalsExcess: ["hojas amarillas", "caida de hojas inferiores", "sustrato pesado"],
      signalsDefect: ["hojas decaidas", "bordes secos", "caida por sequedad prolongada"],
      tips: ["prefiere secado parcial entre riegos", "evita moverlo constantemente"],
    },
    substrate: "universal aireado con buen drenaje",
    humidity: "40-65%",
    temperature: "18-30C",
    fertilization: {
      frequency: "cada 4-6 semanas en crecimiento",
      type: "fertilizante balanceado para follaje",
      applicationMethod: "media dosis",
      seasonalAdjustments: ["reduce en invierno", "evita fertilizar plantas muy estresadas"],
    },
    pruning: {
      frequency: "segun altura o forma",
      bestTime: "primavera",
      techniques: ["poda sobre un nudo", "usa guantes por la savia"],
    },
    repotting: {
      frequency: "cada 1-2 anos",
      bestTime: "primavera",
      instructions: ["sube un tamano de maceta", "revisa compactacion del sustrato"],
    },
    commonIssues: [
      { issue: "caida de hojas por cambios bruscos", solution: "estabiliza luz, temperatura y riego" },
      { issue: "manchas por exceso de agua", solution: "mejora secado y aireacion" },
    ],
    seasonalCare: [{ season: "Todo el ano", recommendations: ["evita corrientes", "limpia hojas grandes con pano suave"] }],
    preventionTips: ["no sobrecargues de agua", "manten luz estable"],
    sources: ["perfil interno planta-ai: ficus-elastica v1"],
  },
  {
    slug: "peace-lily",
    commonNames: ["Peace Lily", "Lirio de paz", "Spathiphyllum"],
    scientificName: "Spathiphyllum wallisii",
    category: "tropical",
    aliases: ["peace lily", "lirio de paz", "spathiphyllum"],
    idealLight: "luz indirecta media a brillante",
    watering: {
      spring: "cada 5-8 dias",
      summer: "cada 4-7 dias",
      fall: "cada 7-10 dias",
      winter: "cada 8-12 dias",
      baselineMlPerLiter: 175,
      signalsExcess: ["amarillamiento", "hojas blandas", "sustrato constantemente humedo"],
      signalsDefect: ["hojas caidas dramaticamente", "bordes secos", "recupera tras riego profundo"],
      tips: ["manten humedad homogenea sin encharcar", "senala rapido la sed con hojas caidas"],
    },
    substrate: "universal rico y drenante",
    humidity: "50-75%",
    temperature: "18-29C",
    fertilization: {
      frequency: "cada 4-6 semanas en crecimiento",
      type: "fertilizante balanceado suave",
      applicationMethod: "media dosis",
      seasonalAdjustments: ["reduce en frio", "no fertilices si la planta esta decaida por raiz"],
    },
    pruning: {
      frequency: "sanitaria o despues de floracion",
      bestTime: "primavera",
      techniques: ["retira flores secas y hojas amarillas desde la base"],
    },
    repotting: {
      frequency: "cada 1-2 anos",
      bestTime: "primavera",
      instructions: ["divide solo si esta muy apretado", "manten sustrato aireado"],
    },
    commonIssues: [
      { issue: "hojas caidas por sed", solution: "riego profundo y rutina mas consistente" },
      { issue: "amarillamiento por exceso", solution: "mejora drenaje y reduce frecuencia" },
    ],
    seasonalCare: [
      { season: "Verano", recommendations: ["vigila secado acelerado", "evita sol directo"] },
      { season: "Invierno", recommendations: ["reduce riego", "protege del frio"] },
    ],
    preventionTips: ["revisa humedad antes de regar", "evita sol directo fuerte"],
    toxicityWarning: "Toxica para mascotas si se mastica.",
    sources: ["perfil interno planta-ai: peace-lily v1"],
  },
  {
    slug: "zz-plant",
    commonNames: ["ZZ Plant", "Zamioculca", "Zamioculcas"],
    scientificName: "Zamioculcas zamiifolia",
    category: "tropical",
    aliases: ["zz", "zz plant", "zamioculca", "zamioculcas"],
    idealLight: "luz indirecta media a brillante",
    watering: {
      spring: "cada 12-18 dias",
      summer: "cada 10-14 dias",
      fall: "cada 14-20 dias",
      winter: "cada 18-28 dias",
      baselineMlPerLiter: 95,
      signalsExcess: ["tallos amarillos", "rizomas blandos", "sustrato pesado"],
      signalsDefect: ["peciolos algo arrugados", "sustrato seco por semanas"],
      tips: ["prefiere quedarse corta de agua antes que excederte", "revisa peso de maceta antes de repetir riego"],
    },
    substrate: "universal muy drenante",
    humidity: "40-65%",
    temperature: "18-30C",
    fertilization: {
      frequency: "cada 6-8 semanas",
      type: "fertilizante suave balanceado",
      applicationMethod: "baja dosis",
      seasonalAdjustments: ["casi suspende en invierno", "evita si hay pudricion"],
    },
    pruning: {
      frequency: "sanitaria",
      bestTime: "todo el ano",
      techniques: ["retira tallos amarillos desde la base"],
    },
    repotting: {
      frequency: "cada 2-3 anos",
      bestTime: "primavera",
      instructions: ["no sobredimensiones la maceta", "vigila rizomas sanos"],
    },
    commonIssues: [
      { issue: "pudricion por exceso", solution: "seca y revisa rizomas" },
      { issue: "crecimiento muy lento por poca luz", solution: "sube la luz indirecta gradualmente" },
    ],
    seasonalCare: [{ season: "Todo el ano", recommendations: ["evita exceso de riego", "tolera menos luz pero crecera mas lento"] }],
    preventionTips: ["riegos espaciados", "maceta con drenaje"],
    toxicityWarning: "Toxica para mascotas si se ingiere.",
    sources: ["perfil interno planta-ai: zz-plant v1"],
  },
  {
    slug: "calathea",
    commonNames: ["Calathea", "Calatea"],
    scientificName: "Calathea / Goeppertia spp.",
    category: "tropical",
    aliases: ["calathea", "calatea", "goeppertia"],
    idealLight: "luz indirecta media, sin sol directo",
    watering: {
      spring: "cada 5-8 dias",
      summer: "cada 4-7 dias",
      fall: "cada 7-10 dias",
      winter: "cada 8-12 dias",
      baselineMlPerLiter: 165,
      signalsExcess: ["amarillamiento", "base muy humeda", "hongos por exceso de humedad"],
      signalsDefect: ["bordes secos", "hojas enrolladas", "perdida de turgencia"],
      tips: ["prefiere humedad ambiental estable", "sufre con aguas muy duras y aire seco"],
    },
    substrate: "rico pero aireado",
    humidity: "60-80%",
    temperature: "18-28C",
    fertilization: {
      frequency: "cada 4-6 semanas suave",
      type: "fertilizante balanceado diluido",
      applicationMethod: "baja dosis",
      seasonalAdjustments: ["reduce en invierno", "no sobrecargues sales"],
    },
    pruning: {
      frequency: "sanitaria",
      bestTime: "todo el ano",
      techniques: ["retira hojas muy secas desde la base"],
    },
    repotting: {
      frequency: "cada 1-2 anos",
      bestTime: "primavera",
      instructions: ["evita danar raices finas", "manten humedad estable tras trasplante"],
    },
    commonIssues: [
      { issue: "bordes marrones", solution: "sube humedad y revisa calidad del agua" },
      { issue: "hojas enrolladas", solution: "evalua sequedad, calor y aire seco" },
    ],
    seasonalCare: [{ season: "Todo el ano", recommendations: ["protege de corrientes", "no la expongas a sol duro"] }],
    preventionTips: ["manten humedad y estabilidad", "usa agua suave cuando sea posible"],
    sources: ["perfil interno planta-ai: calathea v1"],
  },
];

export const allPlantCareProfiles = [...plantCareProfiles, ...supplementalPlantCareProfiles];

export const symptomRules: SymptomRule[] = [
  {
    slug: "overwatering",
    label: "Exceso de riego",
    category: "watering",
    symptomKeywords: ["amarilla", "amarillas", "amarill", "blanda", "blandas", "podr", "caída", "caidas", "marchita", "sustrato húmedo", "encharc"],
    contextKeywords: ["sin drenaje", "plato con agua", "riego frecuente", "mucho riego"],
    contradictoryKeywords: ["seco", "crujiente"],
    description: "La combinación de amarillamiento, tejido blando y humedad sostenida suele apuntar a exceso de agua o mala aireación radicular.",
    causes: ["frecuencia de riego alta para el ritmo de secado", "sustrato compacto", "falta de drenaje"],
    safeActions: ["revisar humedad real antes de volver a regar", "mejorar aireación y drenaje", "retirar partes blandas si hay pudrición evidente"],
    escalationSigns: ["olor a pudrición", "base negra o muy blanda", "colapso rápido del follaje"],
    contagious: false,
    severityBias: "Moderada",
    evidenceHints: ["amarillamiento uniforme", "tejido blando", "sustrato húmedo por demasiado tiempo"],
    sources: ["regla interna planta-ai: overwatering v1"],
  },
  {
    slug: "underwatering",
    label: "Falta de agua",
    category: "watering",
    symptomKeywords: ["seca", "seco", "crujiente", "arrugada", "arrugadas", "caída", "caidas", "marchita", "dobladas"],
    contextKeywords: ["olvidé regar", "mucho calor", "sustrato seco"],
    contradictoryKeywords: ["blanda", "encharc", "olor"],
    description: "La pérdida de turgencia con tejido seco o crujiente suele ser compatible con deshidratación.",
    causes: ["riegos insuficientes", "maceta pequeña para la demanda actual", "calor o viento elevados"],
    safeActions: ["hacer un riego profundo y luego reevaluar", "ajustar la frecuencia según secado real", "revisar si el sustrato se volvió hidrofóbico"],
    escalationSigns: ["hojas muy arrugadas", "secado masivo", "raíces totalmente deshidratadas"],
    contagious: false,
    severityBias: "Leve",
    evidenceHints: ["bordes secos", "pérdida de firmeza", "sustrato seco"],
    sources: ["regla interna planta-ai: underwatering v1"],
  },
  {
    slug: "too-much-light",
    label: "Exceso de sol o luz agresiva",
    category: "light",
    symptomKeywords: ["quemada", "quemadas", "quemadura", "manchas marrones", "bordes marrones", "blanqueadas"],
    contextKeywords: ["sol directo", "ventana fuerte", "balcón", "mediodía"],
    description: "Manchas secas o áreas blanqueadas, especialmente tras cambios de exposición, suelen encajar con fotodaño.",
    causes: ["sol directo intenso", "cambio brusco de ubicación", "maceta recalentada"],
    safeActions: ["mover a luz filtrada", "evitar cambios bruscos", "vigilar nuevas hojas en vez de esperar recuperación total de las quemadas"],
    escalationSigns: ["necrosis extensa", "hojas colapsadas tras ola de calor"],
    contagious: false,
    severityBias: "Moderada",
    evidenceHints: ["manchas secas", "bordes quemados", "exposición fuerte reciente"],
    sources: ["regla interna planta-ai: too-much-light v1"],
  },
  {
    slug: "too-little-light",
    label: "Luz insuficiente",
    category: "light",
    symptomKeywords: ["etiol", "pálida", "palida", "crece lento", "crecimiento lento", "espigada", "larguirucha"],
    contextKeywords: ["lejos de ventana", "sombra", "interior oscuro"],
    description: "Crecimiento débil, espaciado o con hojas pálidas suele indicar que la planta recibe menos luz de la necesaria.",
    causes: ["ubicación muy alejada de ventana", "sombra constante", "días muy cortos sin ajuste"],
    safeActions: ["acercar gradualmente a mejor luz", "rotar la maceta", "considerar luz artificial si el espacio es oscuro"],
    escalationSigns: ["caída continua de hojas", "deformación marcada", "pérdida de variegación o de vigor"],
    contagious: false,
    severityBias: "Leve",
    evidenceHints: ["entrenudos largos", "color pálido", "crecimiento lento"],
    sources: ["regla interna planta-ai: too-little-light v1"],
  },
  {
    slug: "nutrient-deficiency",
    label: "Posible deficiencia nutricional",
    category: "nutrition",
    symptomKeywords: ["clorosis", "amarillas entre venas", "pálidas", "palidas", "crecimiento lento", "hojas pequeñas"],
    contextKeywords: ["no fertilizo", "mismo sustrato", "muchos meses"],
    description: "Cuando el crecimiento es lento y el color pierde intensidad sin señales claras de exceso de agua, puede haber agotamiento nutricional.",
    causes: ["sustrato agotado", "fertilización insuficiente", "bloqueo por pH o raíces comprometidas"],
    safeActions: ["confirmar primero raíces y riego", "aplicar fertilización suave solo si la planta está estable", "renovar sustrato si está agotado"],
    escalationSigns: ["clorosis general progresiva", "deformación fuerte en brotes nuevos"],
    contagious: false,
    severityBias: "Leve",
    evidenceHints: ["clorosis", "brotes débiles", "sustrato viejo"],
    sources: ["regla interna planta-ai: nutrient-deficiency v1"],
  },
  {
    slug: "pests",
    label: "Plagas",
    category: "pest",
    symptomKeywords: ["bichos", "insectos", "cochinilla", "ácaros", "acaros", "arañita", "telaraña", "sticky", "pegajosa", "puntos"],
    contextKeywords: ["envés", "enves", "brotes nuevos"],
    description: "La presencia de insectos, telarañas finas o residuos pegajosos sugiere plagas activas.",
    causes: ["plaga establecida", "estrés de la planta", "baja revisión preventiva"],
    safeActions: ["aislar la planta si convive con otras", "lavar hojas y revisar envés", "repetir manejo según ciclo de la plaga"],
    escalationSigns: ["brotes deformados", "plaga visible en varias zonas", "avance rápido a otras plantas"],
    contagious: true,
    severityBias: "Moderada",
    evidenceHints: ["plaga visible", "residuo pegajoso", "telarañas finas"],
    sources: ["regla interna planta-ai: pests v1"],
  },
  {
    slug: "fungal-leaf-spot",
    label: "Posible enfermedad foliar",
    category: "disease",
    symptomKeywords: ["manchas", "hongo", "círculos", "circulos", "lesiones", "polvo blanco", "moho"],
    contextKeywords: ["mucha humedad", "poca ventilación", "salpicaduras"],
    description: "Las manchas con patrón repetido y condiciones húmedas pueden sugerir una enfermedad foliar, aunque hace falta validación visual.",
    causes: ["humedad alta sin ventilación", "hojas mojadas frecuentes", "estrés previo de la planta"],
    safeActions: ["aislar si las manchas avanzan", "evitar mojar follaje", "retirar tejido muy afectado si la especie lo tolera"],
    escalationSigns: ["avance rápido", "tejido con halo o pudrición", "múltiples plantas afectadas"],
    contagious: true,
    severityBias: "Moderada",
    evidenceHints: ["manchas recurrentes", "humedad alta", "poca ventilación"],
    sources: ["regla interna planta-ai: fungal-leaf-spot v1"],
  },
];

export function getPlantProfileByName(input?: string | null): PlantCareProfile {
  const normalized = normalizeText(input ?? "");
  if (!normalized) {
    return allPlantCareProfiles.find((profile) => profile.slug === "generic-houseplant")!;
  }

  const match = allPlantCareProfiles.find((profile) =>
    [...profile.commonNames, ...profile.aliases, profile.scientificName]
      .map((value) => normalizeText(value))
      .some((alias) => normalized.includes(alias) || alias.includes(normalized)),
  );

  return match ?? allPlantCareProfiles.find((profile) => profile.slug === "generic-houseplant")!;
}

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
