import {
  EXAMPLE_SAUDE_CAIXA_GUIDE,
  type DentalGuide,
} from "@/domain/entities/DentalGuide";
import type { Lead } from "@/domain/entities/Lead";
import type { User } from "@/domain/entities/User";
import type { IGuideRepository } from "@/domain/repositories/IGuideRepository";
import type { ILeadRepository } from "@/domain/repositories/ILeadRepository";
import type { IUserRepository } from "@/domain/repositories/IUserRepository";

// Pre-computed PBKDF2-SHA256 hash format verified in SessionService:
// For local dev convenience only, password verification uses Web Crypto PBKDF2.
// Demo login: dentista@clinicaexemplo.com.br / GuiaExata2026!
const DEMO_USER_ID = "user-demo-beta";

interface MemoryStore {
  users: User[];
  leads: Lead[];
  guides: DentalGuide[];
}

const g = globalThis as typeof globalThis & { __guiaExataMemory?: MemoryStore };

function getStore(): MemoryStore {
  if (!g.__guiaExataMemory) {
    const now = new Date().toISOString();
    g.__guiaExataMemory = {
      users: [
        {
          id: DEMO_USER_ID,
          email: "dentista@clinicaexemplo.com.br",
          passwordHash: "plain-demo:GuiaExata2026!",
          name: "Dra. Ana Clara Souza",
          cro: "12345",
          ufIbge: "35",
          cbos: "223208",
          clinicName: "Clínica Odontológica Exemplo",
          clinicCode: "00000000000191",
          clinicCro: "9876",
          clinicCnes: "1234567",
          role: "dentist",
          createdAt: now,
        },
      ],
      leads: [],
      guides: [
        {
          ...EXAMPLE_SAUDE_CAIXA_GUIDE,
          id: "guide-2026000028",
          userId: DEMO_USER_ID,
          numeroGuiaPrestador: "2026000028",
          status: "revisar_ocr",
          totalValor: 240,
          createdAt: now,
          updatedAt: now,
          procedimentos: EXAMPLE_SAUDE_CAIXA_GUIDE.procedimentos.map((p) =>
            p.incluir ? { ...p, valorProc: "60.00" } : { ...p }
          ),
        },
        {
          ...EXAMPLE_SAUDE_CAIXA_GUIDE,
          id: "guide-2026000027",
          userId: DEMO_USER_ID,
          numeroGuiaPrestador: "2026000027",
          guiaAutoSugerida: false,
          nomeBeneficiario: "MARCOS VINÍCIUS SOUSA",
          numeroCarteira: "00000000002",
          status: "revisar_ocr",
          totalValor: 0,
          alertas: ["Confirme o valor R$ dos procedimentos antes de gerar o XML."],
          procedimentos: [
            {
              id: "g27-1",
              incluir: true,
              codigoTabela: "22",
              codigoProcedimento: "81000030",
              descricaoProcedimento: "Consulta Odontológica",
              denteRegiao: "",
              denteFace: "",
              qtdProc: "1",
              qtdUS: "",
              valorProc: "0.00",
              valorFranquia: "",
              autorizado: "true",
              dataRealizacao: "2026-12-10",
            },
            {
              id: "g27-2",
              incluir: true,
              codigoTabela: "22",
              codigoProcedimento: "84000198",
              descricaoProcedimento: "Profilaxia: polimento coronário",
              denteRegiao: "",
              denteFace: "",
              qtdProc: "1",
              qtdUS: "",
              valorProc: "0.00",
              valorFranquia: "",
              autorizado: "true",
              dataRealizacao: "2026-12-10",
            },
          ],
          createdAt: now,
          updatedAt: now,
        },
        {
          ...EXAMPLE_SAUDE_CAIXA_GUIDE,
          id: "guide-2026000026",
          userId: DEMO_USER_ID,
          numeroGuiaPrestador: "2026000026",
          guiaAutoSugerida: false,
          nomeBeneficiario: "CAMILA FERREIRA LIMA",
          numeroCarteira: "00000000003",
          status: "xml_validado",
          totalValor: 185,
          xmlHash: "4c8e910fa31029a8411f21b93ce112aa",
          alertas: [],
          procedimentos: [
            {
              id: "g26-1",
              incluir: true,
              codigoTabela: "22",
              codigoProcedimento: "81000030",
              descricaoProcedimento: "Consulta Odontológica",
              denteRegiao: "",
              denteFace: "",
              qtdProc: "1",
              qtdUS: "",
              valorProc: "65.00",
              valorFranquia: "",
              autorizado: "true",
              dataRealizacao: "2026-12-08",
            },
            {
              id: "g26-2",
              incluir: true,
              codigoTabela: "22",
              codigoProcedimento: "85100196",
              descricaoProcedimento: "Restauração em Resina Fotopolimerizável 1 face",
              denteRegiao: "11",
              denteFace: "V",
              qtdProc: "1",
              qtdUS: "",
              valorProc: "120.00",
              valorFranquia: "",
              autorizado: "true",
              dataRealizacao: "2026-12-08",
            },
          ],
          createdAt: now,
          updatedAt: now,
        },
        {
          ...EXAMPLE_SAUDE_CAIXA_GUIDE,
          id: "guide-2026000025",
          userId: DEMO_USER_ID,
          numeroGuiaPrestador: "2026000025",
          guiaAutoSugerida: false,
          nomeBeneficiario: "RAFAEL MENDES OLIVEIRA",
          numeroCarteira: "00000000004",
          status: "xml_validado",
          totalValor: 420,
          xmlHash: "9d2c841fb10234d9212a87b33fe210cb",
          alertas: [],
          procedimentos: [
            {
              id: "g25-1",
              incluir: true,
              codigoTabela: "22",
              codigoProcedimento: "85200140",
              descricaoProcedimento: "Tratamento endodôntico birradicular",
              denteRegiao: "24",
              denteFace: "",
              qtdProc: "1",
              qtdUS: "",
              valorProc: "420.00",
              valorFranquia: "",
              autorizado: "true",
              dataRealizacao: "2026-12-05",
            },
          ],
          createdAt: now,
          updatedAt: now,
        },
        {
          ...EXAMPLE_SAUDE_CAIXA_GUIDE,
          id: "guide-2026000024",
          userId: DEMO_USER_ID,
          numeroGuiaPrestador: "2026000024",
          guiaAutoSugerida: false,
          nomeBeneficiario: "JULIANA COSTA RIBEIRO",
          numeroCarteira: "00000000005",
          status: "xml_validado",
          totalValor: 160,
          xmlHash: "7f01bc23ae44120981f020ba714c339e",
          alertas: [],
          procedimentos: [
            {
              id: "g24-1",
              incluir: true,
              codigoTabela: "22",
              codigoProcedimento: "81000030",
              descricaoProcedimento: "Consulta Odontológica",
              denteRegiao: "",
              denteFace: "",
              qtdProc: "1",
              qtdUS: "",
              valorProc: "80.00",
              valorFranquia: "",
              autorizado: "true",
              dataRealizacao: "2026-12-03",
            },
            {
              id: "g24-2",
              incluir: true,
              codigoTabela: "22",
              codigoProcedimento: "85300047",
              descricaoProcedimento: "Raspagem supra-gengival",
              denteRegiao: "",
              denteFace: "",
              qtdProc: "1",
              qtdUS: "",
              valorProc: "80.00",
              valorFranquia: "",
              autorizado: "true",
              dataRealizacao: "2026-12-03",
            },
          ],
          createdAt: now,
          updatedAt: now,
        },
      ],
    };
  }
  return g.__guiaExataMemory;
}

export class MemoryLeadRepository implements ILeadRepository {
  async create(lead: Lead): Promise<Lead> {
    getStore().leads.unshift(lead);
    return lead;
  }

  async findAll(): Promise<Lead[]> {
    return [...getStore().leads].sort(
      (a, b) => b.score - a.score || b.createdAt.localeCompare(a.createdAt)
    );
  }
}

export class MemoryUserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<User | null> {
    return (
      getStore().users.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      ) ?? null
    );
  }

  async findById(id: string): Promise<User | null> {
    return getStore().users.find((u) => u.id === id) ?? null;
  }
}

export class MemoryGuideRepository implements IGuideRepository {
  async findByUserId(userId: string): Promise<DentalGuide[]> {
    return getStore()
      .guides.filter((guide) => guide.userId === userId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async findById(id: string, userId: string): Promise<DentalGuide | null> {
    return (
      getStore().guides.find((guide) => guide.id === id && guide.userId === userId) ??
      null
    );
  }

  async save(guide: DentalGuide): Promise<DentalGuide> {
    const store = getStore();
    const idx = store.guides.findIndex((item) => item.id === guide.id);
    if (idx >= 0) {
      store.guides[idx] = guide;
    } else {
      store.guides.unshift(guide);
    }
    return guide;
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const store = getStore();
    const prev = store.guides.length;
    store.guides = store.guides.filter(
      (item) => !(item.id === id && item.userId === userId)
    );
    return store.guides.length < prev;
  }
}
