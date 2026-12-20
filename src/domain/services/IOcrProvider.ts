import type { DentalGuide } from "@/domain/entities/DentalGuide";

export type OcrExtractedPayload = Partial<
  Omit<DentalGuide, "id" | "userId" | "createdAt" | "updatedAt">
>;

export interface IOcrProvider {
  readonly providerName: string;
  extract(imageBase64: string, mimeType: string): Promise<OcrExtractedPayload>;
}
