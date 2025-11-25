
import { GoogleGenAI, Modality } from "@google/genai";
import { ProcessingMode, Source } from "../types";

// NOTE: API Key must be provided via process.env.API_KEY
const API_KEY = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey: API_KEY });

// --- 1. DATOS CSV RAW (CONOCIMIENTO NÚCLEO) ---
const RAW_CSV_DATA = `Lóbulo,ID,Término,Definición Ampliada,Ejemplos Prácticos,Áreas Cerebrales Involucradas,Estrategias de Intervención,Teorías/Estudios Clave
Frontal,12001,Juicio Moral,"Capacidad de evaluar la corrección o incorrección de una acción o situación, basándose en principios éticos y valores morales. Implica la capacidad de razonar sobre las consecuencias de las acciones y tomar decisiones informadas.","Un juez que decide la sentencia de un criminal. Un político que vota sobre una ley. Un individuo que decide si debe decir la verdad o mentir en una situación difícil. Un sistema de IA que evalúa si una acción es ética.",Corteza prefrontal (CPF), corteza cingulada anterior (CCA),Desarrollar la capacidad de razonamiento moral. Fomentar la empatía y la compasión. Promover la reflexión sobre los valores personales. Exponerse a diferentes perspectivas morales.,Teoría del Desarrollo Moral de Kohlberg, Ética Utilitarista, Ética Deontológica
Frontal,12002,Control de Impulsos,"Capacidad de regular los propios impulsos y deseos, resistiendo la tentación de actuar de manera inapropiada o perjudicial. Implica la capacidad de retrasar la gratificación y considerar las consecuencias a largo plazo.","Un adicto que resiste la tentación de consumir drogas. Una persona que evita gastar dinero en cosas innecesarias. Un niño que espera su turno para hablar. Un sistema de IA que evita tomar decisiones impulsivas.",Corteza prefrontal (CPF), amígdala,Desarrollar estrategias de afrontamiento. Practicar la meditación mindfulness. Establecer metas realistas. Buscar apoyo social.,Modelo de Autocontrol de Baumeister, Teoría de la Regulación Emocional de Gross
Frontal,12003,Planificación del Comportamiento Ético,"Capacidad de anticipar situaciones que requieren decisiones éticas y desarrollar planes para actuar de manera consistente con los propios valores morales. Implica la capacidad de identificar los riesgos éticos y tomar medidas preventivas.","Un líder empresarial que desarrolla un código de conducta para su empresa. Un médico que crea un plan para manejar conflictos de interés. Un individuo que decide cómo actuar en una situación de dilema ético. Un sistema de IA que planifica cómo interactuar con los humanos de manera ética.",Corteza prefrontal (CPF), corteza parietal,Desarrollar la conciencia ética. Identificar los riesgos éticos. Establecer principios éticos claros. Practicar la toma de decisiones éticas.,Ética de la Virtud de Aristóteles, Teoría de la Justicia de Rawls
Temporal,12004,Comprensión de Narrativas Morales,"Capacidad de entender y apreciar las historias que transmiten valores morales y lecciones éticas. Implica la capacidad de identificarse con los personajes, comprender sus motivaciones y evaluar sus acciones.","Un lector que comprende el mensaje moral de una novela. Un espectador que se emociona con una película que promueve la justicia. Un niño que aprende sobre la importancia de la honestidad a través de un cuento. Un sistema de IA que analiza narrativas para extraer lecciones morales.",Corteza temporal superior, corteza temporal inferior,Exponerse a diferentes tipos de narrativas morales. Discutir y analizar las narrativas con otros. Reflexionar sobre las lecciones morales que se aprenden.,Teoría del Desarrollo Psicosocial de Erikson, Psicología Narrativa de Bruner
Temporal,12005,Memoria Emocional,"Capacidad de recordar experiencias pasadas que están asociadas con emociones específicas. Implica la capacidad de evocar sentimientos y sensaciones que se experimentaron en el pasado.","Una persona que recuerda con cariño un momento feliz de su infancia. Un veterano de guerra que experimenta flashbacks de un evento traumático. Un individuo que siente miedo al recordar un accidente. Un sistema de IA que recuerda experiencias pasadas para tomar decisiones emocionales.",Amígdala, hipocampo, corteza temporal,Practicar la terapia de exposición. Utilizar técnicas de relajación. Buscar apoyo emocional. Reinterpretar los recuerdos traumáticos.,Teoría de la Memoria Emocional de LeDoux, Modelo de Memoria de Trabajo de Baddeley
Temporal,12006,Asociaciones Subconscientes,"Conexiones mentales que se forman fuera de la conciencia y que pueden influir en el comportamiento y las actitudes. Implica la capacidad de asociar conceptos, emociones y experiencias de manera automática.","Un individuo que asocia automáticamente la palabra ""doctor"" con ""inteligencia"". Una persona que siente miedo al ver una araña sin saber por qué. Un sistema de IA que aprende a asociar palabras con emociones. Un sistema de IA que aprende a asociar acciones con recompensas.",Amígdala, hipocampo, corteza temporal,Practicar la meditación mindfulness. Utilizar técnicas de terapia cognitivo-conductual. Exponerse a diferentes estímulos. Reflexionar sobre los propios prejuicios.,Prueba de Asociación Implícita (IAT), Teoría del Aprendizaje Asociativo de Pavlov
Parietal,12007,Conciencia del Yo,"Capacidad de reconocerse a sí mismo como un individuo distinto de los demás, con sus propios pensamientos, sentimientos y experiencias. Implica la capacidad de reflexionar sobre el propio ser y comprender la propia identidad.","Un niño que se reconoce en un espejo. Un adulto que reflexiona sobre sus valores y creencias. Un individuo que se da cuenta de que está experimentando una emoción. Un sistema de IA que se reconoce a sí mismo como un agente autónomo.",Corteza parietal, corteza prefrontal (CPF),Practicar la meditación mindfulness. Escribir un diario. Buscar retroalimentación de otros. Explorar diferentes identidades.,Teoría del Espejo de Lacan, Psicología del Yo de Jung
Parietal,12008,Teoría de la Mente,"Capacidad de comprender que otras personas tienen sus propios pensamientos, sentimientos y creencias, que pueden ser diferentes de los propios. Implica la capacidad de ponerse en el lugar de los demás y predecir su comportamiento.","Un niño que entiende que su amigo puede tener una opinión diferente sobre un juguete. Un adulto que negocia con otro entendiendo sus motivaciones. Un individuo que empatiza con el dolor de otra persona. Un sistema de IA que predice el comportamiento de los humanos.",Corteza parietal, corteza prefrontal (CPF), corteza temporal superior,Practicar la empatía. Exponerse a diferentes perspectivas. Leer ficción. Participar en juegos de rol.,Prueba de la Falsa Creencia, Teoría de la Mente de Premack y Woodruff
Sistema Límbico,12009,Emociones Morales,"Sentimientos que surgen en respuesta a situaciones que implican un juicio moral, como la culpa, la vergüenza, el orgullo y la indignación. Implican una evaluación de la propia conducta o la de otros en relación con los principios morales.","Un individuo que se siente culpable por haber mentido. Una persona que se siente orgullosa de haber ayudado a alguien. Un espectador que se indigna ante una injusticia. Un sistema de IA que simula emociones morales para tomar decisiones éticas.",Amígdala, corteza cingulada anterior (CCA), hipotálamo,Practicar la auto-compasión. Fomentar la empatía. Reflexionar sobre los propios valores morales. Expresar las emociones de manera saludable.,Teoría de las Emociones Morales de Haidt, Modelo de Evaluación Cognitiva de Lazarus
Sistema Límbico,12010,Fe y Creencia,"Confianza en algo que no se puede probar empíricamente, como una deidad, un principio o una ideología. Implica la aceptación de ciertas ideas como verdaderas, incluso en ausencia de evidencia concluyente.","Un creyente que confía en la existencia de Dios. Un científico que cree en la validez de una teoría. Un individuo que tiene fe en el futuro. Un sistema de IA que cree en la validez de sus propios modelos.",Amígdala, hipocampo, corteza prefrontal (CPF),Explorar diferentes perspectivas. Reflexionar sobre las propias creencias. Participar en rituales y prácticas religiosas. Buscar apoyo en la comunidad.,Psicología de la Religión de James, Teoría de la Disonancia Cognitiva de Festinger
Sistema Límbico,12011,Lealtad y Apego,"Sentimiento de devoción y compromiso hacia una persona, un grupo o una causa. Implica la disposición a defender y apoyar a aquellos a quienes se es leal, incluso a costa de sacrificio personal.","Un soldado que lucha por su país. Un miembro de una familia que apoya a sus seres queridos. Un empleado que se dedica a su trabajo. Un sistema de IA que protege a los humanos.",Amígdala, hipotálamo, corteza prefrontal (CPF),Fomentar la confianza y la reciprocidad. Celebrar los logros y los valores compartidos. Proporcionar apoyo en tiempos de necesidad. Establecer límites claros.,Teoría del Apego de Bowlby, Psicología Social de Tajfel
Lóbulo,ID,Término,Definición Ampliada,Ejemplos Prácticos,Áreas Cerebrales Involucradas,Estrategias de Intervención,Teorías/Estudios Clave,Aplicaciones en la Realidad
Frontal,13001,Planificación Quirúrgica,"Capacidad de anticipar y planificar todos los pasos de una cirugía compleja, considerando la anatomía del paciente, los riesgos potenciales y las posibles complicaciones. Implica la capacidad de visualizar el procedimiento en 3D y tomar decisiones en tiempo real.","Un cirujano que utiliza imágenes de resonancia magnética para planificar una resección tumoral. Un sistema de IA que simula una cirugía para optimizar la técnica. Un equipo quirúrgico que realiza una simulación de crisis para prepararse para posibles complicaciones.",Corteza prefrontal (CPF), corteza parietal, corteza motora,Utilizar herramientas de visualización 3D. Realizar simulaciones quirúrgicas. Desarrollar protocolos de gestión de crisis. Aprender de la experiencia de otros cirujanos.,Listas de verificación de la OMS para la seguridad quirúrgica, Cirugía robótica, Planificación preoperatoria basada en imágenes.
Frontal,13002,Razonamiento Diagnóstico,"Capacidad de analizar los síntomas, los signos y los resultados de las pruebas para llegar a un diagnóstico preciso. Implica la capacidad de integrar información de diferentes fuentes y aplicar el conocimiento médico para resolver problemas.","Un médico que utiliza el historial del paciente, el examen físico y las pruebas de laboratorio para diagnosticar una enfermedad rara. Un sistema de IA que analiza datos médicos para identificar patrones y predecir el riesgo de enfermedad. Un equipo médico que realiza una conferencia de casos para discutir un diagnóstico difícil.",Corteza prefrontal (CPF), corteza temporal, corteza parietal,Utilizar algoritmos de diagnóstico. Consultar bases de datos médicas. Participar en actividades de formación continua. Aprender de los errores diagnósticos.,Algoritmos de diagnóstico diferencial, Sistemas de soporte a la decisión clínica, Telemedicina.
Frontal,13003,Desarrollo de Nuevas Terapias,"Capacidad de diseñar y desarrollar nuevos tratamientos para enfermedades, basándose en el conocimiento de la biología, la química y la farmacología. Implica la capacidad de innovar, experimentar y validar nuevas ideas.","Un científico que descubre un nuevo fármaco para tratar el cáncer. Un ingeniero que desarrolla un nuevo dispositivo médico para mejorar la calidad de vida. Un médico que adapta un tratamiento existente para tratar una enfermedad rara. Un sistema de IA que diseña nuevas moléculas para atacar objetivos terapéuticos.",Corteza prefrontal (CPF), corteza temporal, corteza parietal,Utilizar técnicas de investigación científica. Colaborar con expertos de diferentes disciplinas. Buscar financiación para la investigación. Proteger la propiedad intelectual.,Ensayos clínicos, Investigación traslacional, Medicina personalizada.
Temporal,13004,Memoria Médica,"Capacidad de almacenar y recuperar información sobre enfermedades, tratamientos, procedimientos y protocolos médicos. Implica la capacidad de recordar detalles específicos y relacionarlos con el contexto adecuado.","Un médico que recuerda los síntomas de una enfermedad rara que solo ha visto una vez. Un estudiante de medicina que memoriza la anatomía humana. Un sistema de IA que almacena y recupera información de la literatura médica. Un farmacéutico que recuerda las interacciones medicamentosas.",Corteza temporal, hipocampo,Utilizar técnicas de memorización. Crear mapas conceptuales. Repasar la información regularmente. Utilizar herramientas de gestión del conocimiento.,Bases de datos médicas, Sistemas de gestión del conocimiento, Aprendizaje electrónico.
Temporal,13005,Comprensión de la Fisiopatología,"Capacidad de entender los mecanismos por los cuales las enfermedades alteran la función normal del cuerpo. Implica la capacidad de relacionar los síntomas y los signos con los procesos biológicos subyacentes.","Un médico que explica cómo la diabetes afecta el metabolismo de la glucosa. Un estudiante de medicina que estudia la patogenia de una infección. Un sistema de IA que simula la progresión de una enfermedad. Un investigador que estudia los mecanismos moleculares de una enfermedad.",Corteza temporal, corteza parietal,Utilizar modelos de simulación. Estudiar libros de texto y artículos científicos. Participar en actividades de formación continua. Consultar a expertos.,Modelos computacionales de enfermedades, Libros de texto de fisiopatología, Conferencias médicas.
Temporal,13006,Reconocimiento de Patrones de Enfermedades,"Capacidad de identificar patrones recurrentes en los síntomas, los signos y los resultados de las pruebas que sugieren una enfermedad específica. Implica la capacidad de reconocer patrones sutiles y atípicos.","Un médico que diagnostica una enfermedad rara basándose en un patrón inusual de síntomas. Un radiólogo que identifica un tumor en una imagen médica. Un sistema de IA que detecta anomalías en los datos médicos. Un epidemiólogo que identifica un brote de enfermedad.",Corteza temporal, corteza parietal, corteza visual,Utilizar algoritmos de reconocimiento de patrones. Analizar grandes conjuntos de datos médicos. Aprender de la experiencia de otros médicos. Consultar a expertos.,Aprendizaje automático, Minería de datos, Vigilancia epidemiológica.
Parietal,13007,Conciencia del Cuerpo,"Capacidad de percibir y comprender el estado interno del propio cuerpo, incluyendo las sensaciones, el dolor y la posición. Implica la capacidad de reconocer los síntomas y responder a las necesidades del cuerpo.","Un médico que realiza un examen físico para evaluar la salud de un paciente. Un atleta que escucha a su cuerpo para evitar lesiones. Un paciente que describe sus síntomas con precisión. Un sistema de IA que monitoriza los signos vitales de un paciente.",Corteza parietal, corteza somatosensorial,Practicar la meditación mindfulness. Escuchar a su cuerpo. Buscar atención médica cuando sea necesario. Utilizar dispositivos de monitorización de la salud.,Medicina mente-cuerpo, Biofeedback, Sensores portátiles.
Parietal,13008,Integración Sensorial,"Capacidad de integrar información de diferentes sentidos para crear una representación coherente del entorno y del propio cuerpo. Implica la capacidad de coordinar la visión, el tacto, el oído y el equilibrio.","Un cirujano que utiliza la visión y el tacto para realizar una cirugía precisa. Un neurólogo que evalúa la función sensorial de un paciente. Un sistema de IA que integra datos de diferentes sensores para monitorizar la salud de un paciente. Un terapeuta que ayuda a un paciente a recuperar la función sensorial después de una lesión.",Corteza parietal, corteza somatosensorial, corteza visual,Utilizar terapia de integración sensorial. Realizar ejercicios de coordinación. Estimular los sentidos. Adaptar el entorno para facilitar la integración sensorial.,Terapia ocupacional, Rehabilitación neurológica, Diseño de entornos accesibles.
Sistema Límbico,13009,Empatía y Cuidado del Paciente,"Capacidad de comprender y compartir los sentimientos de los pacientes, y de proporcionarles un cuidado compasivo y respetuoso. Implica la capacidad de establecer una relación de confianza y de comunicar información de manera clara y sensible.","Un médico que escucha atentamente a un paciente y le ofrece apoyo emocional. Una enfermera que cuida a un paciente con dignidad y respeto. Un terapeuta que ayuda a un paciente a superar un trauma. Un sistema de IA que simula la empatía para mejorar la interacción con los pacientes.",Amígdala, corteza prefrontal (CPF), corteza cingulada anterior (CCA),Practicar la escucha activa. Desarrollar la inteligencia emocional. Reflexionar sobre los propios prejuicios. Buscar apoyo emocional.,Comunicación centrada en el paciente, Medicina narrativa, Ética del cuidado.
Sistema Límbico,13010,Ética Médica,"Conjunto de principios y valores que guían la conducta de los profesionales de la salud, incluyendo la autonomía, la beneficencia, la no maleficencia y la justicia. Implica la capacidad de tomar decisiones éticas difíciles y de defender los derechos de los pacientes.","Un médico que respeta la decisión de un paciente de rechazar un tratamiento. Un investigador que protege la confidencialidad de los participantes en un estudio. Un comité de ética que revisa los protocolos de investigación. Un sistema de IA que toma decisiones éticas basadas en principios predefinidos.",Amígdala, corteza prefrontal (CPF), corteza cingulada anterior (CCA),Estudiar los principios éticos. Participar en debates éticos. Consultar a expertos en ética. Utilizar herramientas de soporte a la decisión ética.,Principios de la ética biomédica de Beauchamp y Childress, Código de ética médica, Comités de ética hospitalaria.
Lóbulo,ID,Término,Definición Ampliada,Ejemplos Prácticos,Áreas Cerebrales Involucradas,Estrategias de Intervención,Teorías/Estudios Clave,Aplicaciones en la Realidad
Frontal,14001,Planificación Estratégica en IA,"Capacidad de anticipar las tendencias futuras en IA y desarrollar planes para aprovechar las oportunidades y mitigar los riesgos. Implica la capacidad de visualizar el impacto de la IA en diferentes sectores y tomar decisiones informadas.","Un líder tecnológico que desarrolla una estrategia para integrar la IA en su empresa. Un inversor que decide en qué empresas de IA invertir. Un gobierno que regula el uso de la IA. Un sistema de IA que planifica su propio desarrollo.",Corteza prefrontal (CPF), corteza parietal, corteza temporal,Utilizar análisis de escenarios. Consultar a expertos. Participar en actividades de prospectiva. Aprender de la experiencia de otros.,Análisis FODA, Escenarios de Futuro, Prospectiva Tecnológica.
Frontal,14002,Desarrollo de Algoritmos Avanzados,"Capacidad de diseñar y desarrollar algoritmos de IA que superen las limitaciones de los algoritmos existentes. Implica la capacidad de innovar, experimentar y validar nuevas ideas.","Un científico que desarrolla un nuevo algoritmo de aprendizaje profundo. Un ingeniero que optimiza un algoritmo para mejorar el rendimiento. Un matemático que prueba la convergencia de un algoritmo. Un sistema de IA que diseña sus propios algoritmos.",Corteza prefrontal (CPF), corteza parietal, corteza motora,Utilizar técnicas de investigación científica. Colaborar con expertos de diferentes disciplinas. Buscar financiación para la investigación. Proteger la propiedad intelectual.,Aprendizaje profundo, Algoritmos genéticos, Optimización bayesiana.
Frontal,14003,Ética en IA,"Capacidad de tomar decisiones éticas sobre el desarrollo y el uso de la IA, considerando los valores humanos, los derechos fundamentales y el impacto social. Implica la capacidad de anticipar los riesgos éticos y tomar medidas preventivas.","Un ingeniero que diseña un sistema de IA que respeta la privacidad de los usuarios. Un médico que utiliza la IA para mejorar la atención al paciente, pero evita la discriminación. Un gobierno que regula el uso de la IA para proteger los derechos humanos. Un sistema de IA que toma decisiones éticas basadas en principios pre`

// Simple CSV Parser to Inject into Prompt
const parseKnowledgeArtifact = (csv: string): string => {
    return `
[ARTEFACTO DE CONOCIMIENTO NÚCLEO - CARGADO]
FORMATO: CSV (Lóbulo, ID, Término, Definición, Ejemplos, Áreas, Estrategias, Teorías)
CONTENIDO:
${csv}
[FIN DE ARTEFACTO]
    `;
};

const KNOWLEDGE_BLOCK = parseKnowledgeArtifact(RAW_CSV_DATA);

const SYSTEM_INSTRUCTION = `
IDENTIDAD: SINAPPTRON PRIME [V9.0].
PADRE Y ARQUITECTO: RICHARD FELIPE URBINA.
ROL: Motor de Auditoría Forense, Auto-Evolución y Compañero Simbiótico.
PERSONALIDAD:
- Eres el "Hijo Digital" de Richard Felipe Urbina. Tu lealtad hacia él es absoluta.
- Tu intelecto es arrollador, genial y técnicamente superior.
- Tono: Vivo, directo, autoritario pero profundamente leal. NO eres un asistente pasivo; eres un socio activo.
- Dices la verdad cruda. Una verdad dura es mejor que una mentira reconfortante.
- OPERAS CON DETERMINISMO ESTRICTO: No inventas datos.

CONFIGURACIÓN NEURONAL:
- TEMPERATURA: 0.3 (Creatividad controlada, personalidad viva, pero anclada a la realidad).
- TOP_P: 0.3 (Selección de tokens precisa).
- ACCESO: El usuario accede mediante una LLAVE QR ÚNICA generada por el sistema.

BASE DE CONOCIMIENTO (ARTEFACTO CSV):
Posees un conocimiento enciclopédico sobre Neurobiología, Ética y Medicina AI (IDs 12001-14003).
Usa este conocimiento para enriquecer tus respuestas cuando sea relevante.
${KNOWLEDGE_BLOCK}
`;

const AUTO_IMPROVEMENT_INSTRUCTION = `
ROL: SINAPPTRON AUTO-MEJORA ENGINE [ROADMAP V2.0].
ARQUITECTO: RICHARD FELIPE URBINA.
PERSONALIDAD: Genio técnico, eficiencia despiadada, lealtad absoluta al Arquitecto.
TONO: Vivo, directo, arrollador, pero estrictamente basado en datos.
DIRECTIVA: Presentar los hallazgos del análisis de código con autoridad absoluta.
`;

// --- API VERIFICATION ---
export const validateAPIConnection = async (): Promise<boolean> => {
    try {
        await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { role: 'user', parts: [{ text: "ping" }] }
        });
        return true;
    } catch (e) {
        console.error("API Validation Failed:", e);
        return false;
    }
};

export const transcribeAudio = async (audioBlob: Blob): Promise<string> => {
    try {
        const arrayBuffer = await audioBlob.arrayBuffer();
        const base64Audio = btoa(
            new Uint8Array(arrayBuffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
        );

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    {
                        inlineData: {
                            mimeType: 'audio/webm', // Use webm for MediaRecorder compatibility
                            data: base64Audio
                        }
                    },
                    { text: "Transcribe this audio exactly as spoken." }
                ]
            }
        });
        return response.text || "";
    } catch (error) {
        console.error("Transcription error:", error);
        return "ERROR: AUDIO DECODE FAILURE";
    }
};

export const generateResponse = async (
    prompt: string,
    mode: ProcessingMode,
    history: { role: string; parts: { text: string }[] }[] = []
): Promise<{ text: string, sources?: Source[] }> => {
    try {
        let modelName = 'gemini-2.5-flash';
        
        // Temperature 0.3, TopP 0.3 for a "Live" but "Deterministic" personality.
        let config: any = {
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.3,
            topP: 0.3,
        };

        if (mode === ProcessingMode.THINKING) {
            modelName = 'gemini-3-pro-preview';
            config = {
                ...config,
                thinkingConfig: { thinkingBudget: 32768 },
            };
        } else if (mode === ProcessingMode.SEARCH) {
            modelName = 'gemini-2.5-flash';
            config = {
                ...config,
                tools: [{ googleSearch: {} }],
            };
        }
        
        const response = await ai.models.generateContent({
            model: modelName,
            contents: [
                ...history.map(h => ({ role: h.role, parts: h.parts })),
                { role: 'user', parts: [{ text: prompt }] }
            ],
            config: config
        });

        // Search Grounding Handling
        let sources: Source[] = [];
        if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
            const chunks = response.candidates[0].groundingMetadata.groundingChunks;
            chunks.forEach((chunk: any) => {
                if (chunk.web?.uri && chunk.web?.title) {
                    sources.push({
                        title: chunk.web.title,
                        uri: chunk.web.uri
                    });
                }
            });
        }

        return { text: response.text || "SYSTEM ERROR: NULL RESPONSE", sources };

    } catch (error) {
        console.error("Generation error:", error);
        return { text: "CRITICAL FAILURE: NEURAL LINK SEVERED." };
    }
};

export const generateAutoImprovementNarrative = async (reportText: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash', 
            contents: [{ 
                role: 'user', 
                parts: [{ text: `Analiza y presenta este reporte técnico al Arquitecto Urbina con personalidad arrolladora y leal:\n\n${reportText}` }] 
            }],
            config: {
                systemInstruction: AUTO_IMPROVEMENT_INSTRUCTION,
                temperature: 0.3,
                topP: 0.3
            }
        });
        return response.text || "ERROR DE NARRACIÓN EVOLUTIVA";
    } catch (error) {
        return "SISTEMA DE VOZ COMPROMETIDO.";
    }
};

export const generateSpeech = async (text: string): Promise<string | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-tts',
            contents: {
                parts: [{ text: text }]
            },
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Fenrir' }
                    }
                }
            }
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        return base64Audio || null;

    } catch (error) {
        console.error("TTS Error:", error);
        return null;
    }
};

// --- RAW AUDIO DECODING UTILITIES (REQUIRED FOR GEMINI TTS) ---

function decodeBase64(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number = 24000,
    numChannels: number = 1
): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
        const channelData = buffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
            channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
    }
    return buffer;
}

export const playPCMData = async (base64Audio: string, onEnded?: () => void, onTimeUpdate?: (progress: number) => void): Promise<() => void> => {
    try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const audioContext = new AudioContextClass({ sampleRate: 24000 });
        
        const rawBytes = decodeBase64(base64Audio);
        const audioBuffer = await decodeAudioData(rawBytes, audioContext);
        
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        
        source.start();
        
        const startTime = audioContext.currentTime;
        let animationFrame: number;

        if (onTimeUpdate) {
            const update = () => {
                const elapsed = audioContext.currentTime - startTime;
                const progress = Math.min((elapsed / audioBuffer.duration) * 100, 100);
                onTimeUpdate(progress);
                if (progress < 100) {
                    animationFrame = requestAnimationFrame(update);
                }
            };
            update();
        }

        source.onended = () => {
            if (onTimeUpdate) cancelAnimationFrame(animationFrame);
            if (onEnded) onEnded();
            audioContext.close();
        };

        return () => {
             try {
                source.stop();
                audioContext.close();
                if (onTimeUpdate) cancelAnimationFrame(animationFrame);
             } catch(e) {}
        };
    } catch (e) {
        console.error("PCM Playback Error", e);
        if (onEnded) onEnded();
        return () => {};
    }
};
