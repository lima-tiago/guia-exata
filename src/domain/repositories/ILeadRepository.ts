import type { Lead } from "@/domain/entities/Lead";

export interface ILeadRepository {
  create(lead: Lead): Promise<Lead>;
  findAll(): Promise<Lead[]>;
}
