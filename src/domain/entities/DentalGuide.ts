export type TissVersion = "4.01.00" | "4.02.00" | "4.03.00";
export type GuideStatus = "revisar_ocr" | "rascunho" | "xml_validado";
export type OriginIdType = "codigoPrestadorNaOperadora" | "CNPJ" | "CPF";

export interface ProcedureItem {
  id: string;
  incluir: boolean;
  codigoTabela: string;
  codigoProcedimento: string;
  descricaoProcedimento: string;
  denteRegiao: string;
  denteFace: string;
  qtdProc: string;
  qtdUS: string;
  valorProc: string;
  valorFranquia: string;
  autorizado: "true" | "false";
  dataRealizacao: string;
  nota?: string;
}

export interface DentalGuide {
  id: string;
  userId: string;
  padraoTiss: TissVersion;
  numeroLote: string;
  sequencialTransacao: string;
  registroANS: string;
  numeroGuiaPrestador: string;
  guiaAutoSugerida: boolean;
  numeroGuiaOperadora: string;
  numeroGuiaPrincipal: string;
  dataAutorizacao: string;
  senhaAutorizacao: string;
  validadeSenha: string;
  numeroCarteira: string;
  atendimentoRN: "S" | "N";
  planoBeneficiario: string;
  nomeEmpresa: string;
  validadeCarteira: string;
  nomeBeneficiario: string;
  nomeTitular: string;
  nomeProfSolic: string;
  croSolic: string;
  ufSolic: string;
  cbosSolic: string;
  tipoIdentOrigem: OriginIdType;
  codigoProfExec: string;
  nomeContratado: string;
  croExec: string;
  ufExec: string;
  cnesExec: string;
  nomeProfExec2: string;
  croExec2: string;
  ufExec2: string;
  cbosExec2: string;
  dataTerminoTrat: string;
  tipoAtendimento: "1" | "2" | "3" | "4" | "5";
  tipoFaturamento: "1" | "4";
  observacao: string;
  status: GuideStatus;
  totalUS: number;
  totalValor: number;
  totalFranquia: number;
  xmlHash: string;
  alertas: string[];
  procedimentos: ProcedureItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ValidationIssue {
  field: string;
  message: string;
}

export interface TissXmlResult {
  xml: string;
  hash: string;
  filename: string;
  totalUS: number;
  totalValor: number;
  totalFranquia: number;
  includedCount: number;
  warnings: string[];
}

export interface DashboardSummary {
  totalMonth: number;
  validatedCount: number;
  reviewCount: number;
  totalValue: number;
  currentLote: string;
  guides: DentalGuide[];
}

export const UF_IBGE = [
  { code: "", sigla: "", nome: "Selecione..." },
  { code: "12", sigla: "AC", nome: "Acre" },
  { code: "27", sigla: "AL", nome: "Alagoas" },
  { code: "16", sigla: "AP", nome: "Amapá" },
  { code: "13", sigla: "AM", nome: "Amazonas" },
  { code: "29", sigla: "BA", nome: "Bahia" },
  { code: "23", sigla: "CE", nome: "Ceará" },
  { code: "53", sigla: "DF", nome: "Distrito Federal" },
  { code: "32", sigla: "ES", nome: "Espírito Santo" },
  { code: "52", sigla: "GO", nome: "Goiás" },
  { code: "21", sigla: "MA", nome: "Maranhão" },
  { code: "51", sigla: "MT", nome: "Mato Grosso" },
  { code: "50", sigla: "MS", nome: "Mato Grosso do Sul" },
  { code: "31", sigla: "MG", nome: "Minas Gerais" },
  { code: "15", sigla: "PA", nome: "Pará" },
  { code: "25", sigla: "PB", nome: "Paraíba" },
  { code: "41", sigla: "PR", nome: "Paraná" },
  { code: "26", sigla: "PE", nome: "Pernambuco" },
  { code: "22", sigla: "PI", nome: "Piauí" },
  { code: "33", sigla: "RJ", nome: "Rio de Janeiro" },
  { code: "24", sigla: "RN", nome: "Rio Grande do Norte" },
  { code: "43", sigla: "RS", nome: "Rio Grande do Sul" },
  { code: "11", sigla: "RO", nome: "Rondônia" },
  { code: "14", sigla: "RR", nome: "Roraima" },
  { code: "42", sigla: "SC", nome: "Santa Catarina" },
  { code: "35", sigla: "SP", nome: "São Paulo" },
  { code: "28", sigla: "SE", nome: "Sergipe" },
  { code: "17", sigla: "TO", nome: "Tocantins" },
  { code: "98", sigla: "EX", nome: "Exterior" },
] as const;

export const TUSS_ODONTO = [
  { code: "81000030", desc: "Consulta Odontológica" },
  { code: "81000065", desc: "Consulta odontológica de urgência" },
  { code: "81000421", desc: "Radiografia periapical" },
  { code: "82000875", desc: "Exodontia simples de permanente" },
  { code: "84000031", desc: "Aplicação tópica de flúor" },
  { code: "84000198", desc: "Profilaxia: polimento coronário" },
  { code: "85100196", desc: "Restauração em Resina Fotopolimerizável 1 face" },
  { code: "85100200", desc: "Restauração em Resina Fotopolimerizável 2 faces" },
  { code: "85100218", desc: "Restauração em Resina Fotopolimerizável 3 faces" },
  { code: "85100226", desc: "Restauração em Resina Fotopolimerizável 4 ou mais faces" },
  { code: "85200140", desc: "Tratamento endodôntico birradicular" },
  { code: "85300039", desc: "Raspagem sub-gengival" },
  { code: "85300047", desc: "Raspagem supra-gengival" },
] as const;

export const TUSS_DESC_MAP = new Map<string, string>(
  TUSS_ODONTO.map((item) => [item.code, item.desc])
);

export const DM_DENTE = new Set([
  "11", "12", "13", "14", "15", "16", "17", "18", "19",
  "21", "22", "23", "24", "25", "26", "27", "28", "29",
  "31", "32", "33", "34", "35", "36", "37", "38", "39",
  "41", "42", "43", "44", "45", "46", "47", "48", "49",
  "51", "52", "53", "54", "55",
  "61", "62", "63", "64", "65",
  "71", "72", "73", "74", "75",
  "81", "82", "83", "84", "85",
]);

export const DM_REGIAO = new Set([
  "AI", "AS", "HASD", "HASE", "HAID", "HAIE", "ASAI",
  "S1", "S2", "S3", "S4", "S5", "S6",
  "LG", "CL", "AB", "PA", "MJ", "PD", "PM", "RM", "MA", "GI", "PT", "TP",
  "RIS", "RCSD", "RPSD", "RCID", "RMSD", "RCSE", "RPSE", "RMSE", "RII", "RPID", "RMID",
]);

export const DM_TABELA = ["22", "00", "18", "19", "20", "90", "98"] as const;

export function suggestedLote(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}01`;
}

export function createEmptyProcedure(id = "proc-1"): ProcedureItem {
  return {
    id,
    incluir: true,
    codigoTabela: "22",
    codigoProcedimento: "",
    descricaoProcedimento: "",
    denteRegiao: "",
    denteFace: "",
    qtdProc: "1",
    qtdUS: "",
    valorProc: "0.00",
    valorFranquia: "",
    autorizado: "true",
    dataRealizacao: "",
    nota: "",
  };
}

export const EXAMPLE_SAUDE_CAIXA_GUIDE: Omit<DentalGuide, "id" | "userId" | "createdAt" | "updatedAt"> = {
  padraoTiss: "4.02.00",
  numeroLote: "2026121901",
  sequencialTransacao: "1",
  registroANS: "312924",
  numeroGuiaPrestador: "2026000028",
  guiaAutoSugerida: true,
  numeroGuiaOperadora: "",
  numeroGuiaPrincipal: "",
  dataAutorizacao: "",
  senhaAutorizacao: "",
  validadeSenha: "",
  numeroCarteira: "00000000001",
  atendimentoRN: "N",
  planoBeneficiario: "Saúde CAIXA",
  nomeEmpresa: "",
  validadeCarteira: "2038-10-02",
  nomeBeneficiario: "MARIA CLARA SILVA EXEMPLO",
  nomeTitular: "JOAO CARLOS SILVA EXEMPLO",
  nomeProfSolic: "Dra. Ana Clara Souza",
  croSolic: "12345",
  ufSolic: "35",
  cbosSolic: "223208",
  tipoIdentOrigem: "codigoPrestadorNaOperadora",
  codigoProfExec: "00000000000191",
  nomeContratado: "Clínica Odontológica Exemplo",
  croExec: "9876",
  ufExec: "35",
  cnesExec: "1234567",
  nomeProfExec2: "Dra. Ana Clara Souza",
  croExec2: "12345",
  ufExec2: "35",
  cbosExec2: "223208",
  dataTerminoTrat: "",
  tipoAtendimento: "1",
  tipoFaturamento: "4",
  observacao: "",
  status: "revisar_ocr",
  totalUS: 0,
  totalValor: 0,
  totalFranquia: 0,
  xmlHash: "",
  alertas: [
    "Campo 2 (Nº Guia no Prestador) está em branco na ficha física: valor 2026000028 foi auto-sugerido para revisão.",
    "Confirme o campo 20 (Código na Operadora / CNPJ): leitura manuscrita como 00000000000191.",
    "Preencha o campo 36 (Valor R$) de cada procedimento conforme a tabela contratual Saúde CAIXA.",
    "As linhas 1 a 3 (Consulta e RC nos dentes 11 e 25) estão sem data/assinatura na ficha e ficaram desmarcadas.",
  ],
  procedimentos: [
    {
      id: "ex-1",
      incluir: false,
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
      dataRealizacao: "",
      nota: "Sem data/assinatura",
    },
    {
      id: "ex-2",
      incluir: false,
      codigoTabela: "22",
      codigoProcedimento: "85100196",
      descricaoProcedimento: "Restauração em Resina Fotopolimerizável",
      denteRegiao: "11",
      denteFace: "VI",
      qtdProc: "1",
      qtdUS: "",
      valorProc: "0.00",
      valorFranquia: "",
      autorizado: "true",
      dataRealizacao: "",
      nota: "Sem data/assinatura (RC)",
    },
    {
      id: "ex-3",
      incluir: false,
      codigoTabela: "22",
      codigoProcedimento: "85100196",
      descricaoProcedimento: "Restauração em Resina Fotopolimerizável",
      denteRegiao: "25",
      denteFace: "V",
      qtdProc: "1",
      qtdUS: "",
      valorProc: "0.00",
      valorFranquia: "",
      autorizado: "true",
      dataRealizacao: "",
      nota: "Sem data/assinatura (RC)",
    },
    {
      id: "ex-4",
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
      dataRealizacao: "2026-05-30",
      nota: "",
    },
    {
      id: "ex-5",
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
      dataRealizacao: "2026-05-30",
      nota: "",
    },
    {
      id: "ex-6",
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
      dataRealizacao: "2026-12-12",
      nota: "",
    },
    {
      id: "ex-7",
      incluir: true,
      codigoTabela: "22",
      codigoProcedimento: "85300047",
      descricaoProcedimento: "Raspagem supra-gengival",
      denteRegiao: "",
      denteFace: "",
      qtdProc: "1",
      qtdUS: "",
      valorProc: "0.00",
      valorFranquia: "",
      autorizado: "true",
      dataRealizacao: "2026-12-12",
      nota: "",
    },
  ],
};
