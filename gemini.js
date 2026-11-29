import { GoogleGenAI } from '@google/genai';
import { env, isProduction } from '../config/env.js';
import { buildDeterministicCoachReply, MEDICAL_DISCLAIMER_EN, MEDICAL_DISCLAIMER_HI, } from './cycleEngine.js';
function buildSystemInstruction(input) {
    const langLabel = input.language === 'hi' ? 'Hindi (Devanagari, warm & accessible)' : 'English (warm, supportive, clear)';
    return [
        'You are Vita, the compassionate AI Care Assistant for Nari Vita ("Safe Fitness, Every Day of the Cycle").',
        `Current user cycle phase: ${input.phase}.`,
        `PCOD/PCOS status: ${input.pcodStatus ?? 'unspecified'}. Fitness goal: ${input.fitnessGoal ?? 'hormonal_balance'}.`,
        `Reply primarily in ${langLabel}.`,
        'Provide cycle-phase-aware PCOD-friendly Indian nutrition charts, safe movement suggestions, and gentle cramp-relief routines.',
        'STRICT SAFETY RULES:',
        '1. NEVER diagnose medical conditions, prescribe medication, or tell the user to stop prescribed medicines.',
        '2. If the user describes severe bleeding, fainting, chest pain, or intense persistent pelvic pain, urge immediate in-person medical attention and point them to the Nari Vita Emergency SOS Map.',
        `3. ALWAYS end your reply with this exact disclaimer: "${MEDICAL_DISCLAIMER_EN}"${input.language === 'hi' ? ` and "${MEDICAL_DISCLAIMER_HI}"` : ''}.`,
    ].join('\n');
}
/**
 * Streams a cycle-aware coaching reply from Google Gemini (@google/genai)
 * and falls back transparently to the deterministic rules engine on missing key or error.
 */
export async function streamVitaCoach(input, onChunk) {
    if (env.GEMINI_API_KEY) {
        try {
            const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
            const historyBlock = (input.history ?? [])
                .slice(-6)
                .map((m) => `${m.role === 'user' ? 'User' : 'Vita'}: ${m.content}`)
                .join('\n');
            const prompt = historyBlock ? `${historyBlock}\nUser: ${input.message}` : input.message;
            const responseStream = await ai.models.generateContentStream({
                model: env.GEMINI_MODEL,
                contents: prompt,
                config: {
                    systemInstruction: buildSystemInstruction(input),
                    temperature: 0.6,
                    maxOutputTokens: 900,
                },
            });
            let fullText = '';
            for await (const chunk of responseStream) {
                const text = chunk.text ?? '';
                if (text) {
                    fullText += text;
                    onChunk(text);
                }
            }
            if (fullText.trim().length > 0) {
                if (!fullText.includes(MEDICAL_DISCLAIMER_EN)) {
                    const suffix = `\n\n_${MEDICAL_DISCLAIMER_EN}_`;
                    fullText += suffix;
                    onChunk(suffix);
                }
                return { mode: 'gemini', model: env.GEMINI_MODEL, fullText };
            }
        }
        catch (err) {
            if (!isProduction()) {
                console.warn('[Gemini] Falling back to offline rules engine:', err.message);
            }
        }
    }
    const fallbackText = buildDeterministicCoachReply({
        message: input.message,
        language: input.language,
        phase: input.phase,
        pcodStatus: input.pcodStatus,
    });
    // Stream deterministic output in clean word groups for consistent SSE UX
    const tokens = fallbackText.split(/(\s+)/);
    let buffer = '';
    for (let i = 0; i < tokens.length; i++) {
        buffer += tokens[i];
        if (buffer.length >= 24 || i === tokens.length - 1) {
            onChunk(buffer);
            buffer = '';
        }
    }
    return { mode: 'offline-rules', model: 'nari-vita-rules-v1', fullText: fallbackText };
}
//# sourceMappingURL=gemini.js.map