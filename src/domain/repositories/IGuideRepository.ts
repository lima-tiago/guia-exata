import type { DentalGuide } from "@/domain/entities/DentalGuide";

export interface IGuideRepository {
  findByUserId(userId: string): Promise<DentalGuide[]>;
  findById(id: string, userId: string): Promise<DentalGuide | null>;
  save(guide: DentalGuide): Promise<DentalGuide>;
  delete(id: string, userId: string): Promise<boolean>;
}
