import {
  suggestedLote,
  type DashboardSummary,
  type DentalGuide,
  type TissXmlResult,
  type ValidationIssue,
} from "@/domain/entities/DentalGuide";
import type { IGuideRepository } from "@/domain/repositories/IGuideRepository";
import { GeminiOcrService } from "@/domain/services/GeminiOcrService";
import type { IOcrProvider, OcrExtractedPayload } from "@/domain/services/IOcrProvider";
import { TissXmlService } from "@/domain/services/TissXmlService";

export class GuideController {
  private readonly xmlService = new TissXmlService();

  constructor(
    private readonly guideRepo: IGuideRepository,
    private readonly ocrProvider?: IOcrProvider
  ) {}

  async getDashboardSummary(userId: string): Promise<DashboardSummary> {
    const guides = await this.guideRepo.findByUserId(userId);
    const validatedCount = guides.filter((g) => g.status === "xml_validado").length;
    const reviewCount = guides.filter((g) => g.status === "revisar_ocr").length;
    const totalValue = guides.reduce((sum, g) => sum + (Number(g.totalValor) || 0), 0);
    const currentLote = guides[0]?.numeroLote || suggestedLote();

    return {
      totalMonth: guides.length,
      validatedCount,
      reviewCount,
      totalValue,
      currentLote,
      guides,
    };
  }

  async getGuide(id: string, userId: string): Promise<DentalGuide | null> {
    return this.guideRepo.findById(id, userId);
  }

  async saveGuide(userId: string, guideInput: DentalGuide): Promise<DentalGuide> {
    const now = new Date().toISOString();
    const totals = this.xmlService.computeTotals(guideInput);
    const guide: DentalGuide = {
      ...guideInput,
      id: guideInput.id || `guide-${crypto.randomUUID().slice(0, 8)}`,
      userId,
      totalUS: totals.totalUS,
      totalValor: totals.totalValor,
      totalFranquia: totals.totalFranquia,
      createdAt: guideInput.createdAt || now,
      updatedAt: now,
    };
    return this.guideRepo.save(guide);
  }

  async deleteGuide(id: string, userId: string): Promise<boolean> {
    return this.guideRepo.delete(id, userId);
  }

  async generateXml(
    userId: string,
    guideInput: DentalGuide
  ): Promise<
    | { ok: true; result: TissXmlResult; guide: DentalGuide }
    | { ok: false; issues: ValidationIssue[] }
  > {
    const issues = this.xmlService.validate(guideInput);
    if (issues.length > 0) {
      return { ok: false, issues };
    }
    const result = this.xmlService.buildXml(guideInput);
    const saved = await this.saveGuide(userId, {
      ...guideInput,
      status: "xml_validado",
      xmlHash: result.hash,
    });
    return { ok: true, result, guide: saved };
  }

  async runOcr(
    imageBase64: string,
    mimeType: string
  ): Promise<{ provider: string; data: OcrExtractedPayload }> {
    let provider = this.ocrProvider;
    if (!provider) {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY não configurada no servidor para leitura OCR.");
      }
      provider = new GeminiOcrService(
        process.env.GEMINI_API_KEY,
        process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"
      );
    }

    const data = await provider.extract(imageBase64, mimeType || "image/jpeg");
    return { provider: provider.providerName, data };
  }
}
