import { EXAMPLE_SAUDE_CAIXA_GUIDE } from "@/domain/entities/DentalGuide";
import type { IOcrProvider, OcrExtractedPayload } from "@/domain/services/IOcrProvider";

const OCR_PROMPT = `Você é um especialista em faturamento odontológico Saúde CAIXA e padrão TISS ANS 4.x.
Analise a foto da "Guia de Tratamento Odontológico" do Saúde CAIXA e extraia TODOS os campos legíveis (manuscritos ou impressos).
Retorne EXCLUSIVAMENTE um objeto JSON válido com:
registroANS, numeroGuiaPrestador, numeroGuiaOperadora, numeroGuiaPrincipal, dataAutorizacao, senhaAutorizacao, validadeSenha,
numeroCarteira, atendimentoRN, planoBeneficiario, nomeEmpresa, validadeCarteira, nomeBeneficiario, nomeTitular,
nomeProfSolic, croSolic, ufSolic (IBGE 2 digitos ex PI=22), cbosSolic (6 digitos),
codigoProfExec, nomeContratado, croExec, ufExec, cnesExec (7 digitos),
nomeProfExec2, croExec2, ufExec2, cbosExec2, dataTerminoTrat, tipoAtendimento ("1"-"5"), tipoFaturamento ("4" ou "1"),
observacao, procedimentos (array com incluir, codigoTabela, codigoProcedimento, descricaoProcedimento, denteRegiao, denteFace, qtdProc, qtdUS, valorProc, valorFranquia, autorizado, dataRealizacao, nota),
alertas (array de avisos curtos para a dentista revisar).
Mapeie abreviações TUSS Tabela 22: Consulta -> 81000030, RC/Resina -> 85100196, Profilaxia -> 84000198, Raspagem -> 85300047.
Datas em YYYY-MM-DD. Linhas sem data/assinatura devem ter incluir: false.`;

export class GeminiOcrService implements IOcrProvider {
  readonly providerName = "gemini";

  constructor(
    private readonly apiKey: string,
    private readonly model = "gemini-3.5-flash-lite"
  ) {}

  async extract(imageBase64: string, mimeType: string): Promise<OcrExtractedPayload> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      this.model
    )}:generateContent?key=${encodeURIComponent(this.apiKey)}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: OCR_PROMPT },
              { inlineData: { mimeType, data: imageBase64 } },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1,
        },
      }),
    });

    if (!res.ok) {
      const details = await res.text();
      throw new Error(`Gemini API (${res.status}): ${details.slice(0, 260)}`);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJson) {
      throw new Error("Resposta vazia da API Gemini.");
    }
    return JSON.parse(rawJson) as OcrExtractedPayload;
  }
}

export class DemoOcrProvider implements IOcrProvider {
  readonly providerName = "demo";

  async extract(): Promise<OcrExtractedPayload> {
    return {
      ...EXAMPLE_SAUDE_CAIXA_GUIDE,
      alertas: [
        "Modo demonstração ativo (defina GEMINI_API_KEY no servidor para leitura real por IA).",
        ...EXAMPLE_SAUDE_CAIXA_GUIDE.alertas,
      ],
    };
  }
}
