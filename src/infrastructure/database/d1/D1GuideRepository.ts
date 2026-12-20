import type { DentalGuide, ProcedureItem } from "@/domain/entities/DentalGuide";
import type { IGuideRepository } from "@/domain/repositories/IGuideRepository";
import type { D1DatabaseLike } from "@/infrastructure/database/d1/D1Client";

interface GuideRow {
  id: string;
  user_id: string;
  padrao_tiss: DentalGuide["padraoTiss"];
  numero_lote: string;
  sequencial_transacao: string;
  registro_ans: string;
  numero_guia_prestador: string;
  guia_auto_sugerida: number;
  numero_guia_operadora: string;
  numero_guia_principal: string;
  data_autorizacao: string;
  senha_autorizacao: string;
  validade_senha: string;
  numero_carteira: string;
  atendimento_rn: "S" | "N";
  plano_beneficiario: string;
  nome_empresa: string;
  validade_carteira: string;
  nome_beneficiario: string;
  nome_titular: string;
  nome_prof_solic: string;
  cro_solic: string;
  uf_solic: string;
  cbos_solic: string;
  tipo_ident_origem: DentalGuide["tipoIdentOrigem"];
  codigo_prof_exec: string;
  nome_contratado: string;
  cro_exec: string;
  uf_exec: string;
  cnes_exec: string;
  nome_prof_exec2: string;
  cro_exec2: string;
  uf_exec2: string;
  cbos_exec2: string;
  data_termino_trat: string;
  tipo_atendimento: DentalGuide["tipoAtendimento"];
  tipo_faturamento: DentalGuide["tipoFaturamento"];
  observacao: string;
  status: DentalGuide["status"];
  total_us: number;
  total_valor: number;
  total_franquia: number;
  xml_hash: string;
  alertas_json: string;
  created_at: string;
  updated_at: string;
}

interface ProcedureRow {
  id: string;
  guide_id: string;
  sort_order: number;
  incluir: number;
  codigo_tabela: string;
  codigo_procedimento: string;
  descricao_procedimento: string;
  dente_regiao: string;
  dente_face: string;
  qtd_proc: number;
  qtd_us: number;
  valor_proc: number;
  valor_franquia: number;
  autorizado: number;
  data_realizacao: string;
  nota: string;
}

function mapProc(row: ProcedureRow): ProcedureItem {
  return {
    id: row.id,
    incluir: Boolean(row.incluir),
    codigoTabela: row.codigo_tabela,
    codigoProcedimento: row.codigo_procedimento,
    descricaoProcedimento: row.descricao_procedimento,
    denteRegiao: row.dente_regiao,
    denteFace: row.dente_face,
    qtdProc: String(row.qtd_proc),
    qtdUS: row.qtd_us > 0 ? row.qtd_us.toFixed(2) : "",
    valorProc: row.valor_proc.toFixed(2),
    valorFranquia: row.valor_franquia > 0 ? row.valor_franquia.toFixed(2) : "",
    autorizado: row.autorizado ? "true" : "false",
    dataRealizacao: row.data_realizacao,
    nota: row.nota,
  };
}

function mapGuide(row: GuideRow, procedimentos: ProcedureItem[]): DentalGuide {
  let alertas: string[] = [];
  try {
    const parsed = JSON.parse(row.alertas_json);
    alertas = Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    alertas = [];
  }

  return {
    id: row.id,
    userId: row.user_id,
    padraoTiss: row.padrao_tiss,
    numeroLote: row.numero_lote,
    sequencialTransacao: row.sequencial_transacao,
    registroANS: row.registro_ans,
    numeroGuiaPrestador: row.numero_guia_prestador,
    guiaAutoSugerida: Boolean(row.guia_auto_sugerida),
    numeroGuiaOperadora: row.numero_guia_operadora,
    numeroGuiaPrincipal: row.numero_guia_principal,
    dataAutorizacao: row.data_autorizacao,
    senhaAutorizacao: row.senha_autorizacao,
    validadeSenha: row.validade_senha,
    numeroCarteira: row.numero_carteira,
    atendimentoRN: row.atendimento_rn,
    planoBeneficiario: row.plano_beneficiario,
    nomeEmpresa: row.nome_empresa,
    validadeCarteira: row.validade_carteira,
    nomeBeneficiario: row.nome_beneficiario,
    nomeTitular: row.nome_titular,
    nomeProfSolic: row.nome_prof_solic,
    croSolic: row.cro_solic,
    ufSolic: row.uf_solic,
    cbosSolic: row.cbos_solic,
    tipoIdentOrigem: row.tipo_ident_origem,
    codigoProfExec: row.codigo_prof_exec,
    nomeContratado: row.nome_contratado,
    croExec: row.cro_exec,
    ufExec: row.uf_exec,
    cnesExec: row.cnes_exec,
    nomeProfExec2: row.nome_prof_exec2,
    croExec2: row.cro_exec2,
    ufExec2: row.uf_exec2,
    cbosExec2: row.cbos_exec2,
    dataTerminoTrat: row.data_termino_trat,
    tipoAtendimento: row.tipo_atendimento,
    tipoFaturamento: row.tipo_faturamento,
    observacao: row.observacao,
    status: row.status,
    totalUS: Number(row.total_us),
    totalValor: Number(row.total_valor),
    totalFranquia: Number(row.total_franquia),
    xmlHash: row.xml_hash,
    alertas,
    procedimentos,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class D1GuideRepository implements IGuideRepository {
  constructor(private readonly db: D1DatabaseLike) {}

  async findByUserId(userId: string): Promise<DentalGuide[]> {
    const { results: guideRows } = await this.db
      .prepare("SELECT * FROM guides WHERE user_id = ? ORDER BY updated_at DESC")
      .bind(userId)
      .all<GuideRow>();

    if (guideRows.length === 0) return [];

    const { results: procRows } = await this.db
      .prepare(
        `SELECT gp.* FROM guide_procedures gp
         INNER JOIN guides g ON g.id = gp.guide_id
         WHERE g.user_id = ?
         ORDER BY gp.sort_order ASC`
      )
      .bind(userId)
      .all<ProcedureRow>();

    const byGuide = new Map<string, ProcedureItem[]>();
    for (const pr of procRows) {
      const list = byGuide.get(pr.guide_id) ?? [];
      list.push(mapProc(pr));
      byGuide.set(pr.guide_id, list);
    }

    return guideRows.map((row) => mapGuide(row, byGuide.get(row.id) ?? []));
  }

  async findById(id: string, userId: string): Promise<DentalGuide | null> {
    const row = await this.db
      .prepare("SELECT * FROM guides WHERE id = ? AND user_id = ? LIMIT 1")
      .bind(id, userId)
      .first<GuideRow>();
    if (!row) return null;

    const { results: procRows } = await this.db
      .prepare("SELECT * FROM guide_procedures WHERE guide_id = ? ORDER BY sort_order ASC")
      .bind(id)
      .all<ProcedureRow>();

    return mapGuide(row, procRows.map(mapProc));
  }

  async save(guide: DentalGuide): Promise<DentalGuide> {
    const upsertGuide = this.db
      .prepare(
        `INSERT INTO guides (
          id, user_id, padrao_tiss, numero_lote, sequencial_transacao, registro_ans,
          numero_guia_prestador, guia_auto_sugerida, numero_guia_operadora, numero_guia_principal,
          data_autorizacao, senha_autorizacao, validade_senha, numero_carteira, atendimento_rn,
          plano_beneficiario, nome_empresa, validade_carteira, nome_beneficiario, nome_titular,
          nome_prof_solic, cro_solic, uf_solic, cbos_solic, tipo_ident_origem, codigo_prof_exec,
          nome_contratado, cro_exec, uf_exec, cnes_exec, nome_prof_exec2, cro_exec2, uf_exec2,
          cbos_exec2, data_termino_trat, tipo_atendimento, tipo_faturamento, observacao,
          status, total_us, total_valor, total_franquia, xml_hash, alertas_json, created_at, updated_at
        ) VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        )
        ON CONFLICT(id) DO UPDATE SET
          padrao_tiss = excluded.padrao_tiss,
          numero_lote = excluded.numero_lote,
          sequencial_transacao = excluded.sequencial_transacao,
          registro_ans = excluded.registro_ans,
          numero_guia_prestador = excluded.numero_guia_prestador,
          guia_auto_sugerida = excluded.guia_auto_sugerida,
          numero_guia_operadora = excluded.numero_guia_operadora,
          numero_guia_principal = excluded.numero_guia_principal,
          data_autorizacao = excluded.data_autorizacao,
          senha_autorizacao = excluded.senha_autorizacao,
          validade_senha = excluded.validade_senha,
          numero_carteira = excluded.numero_carteira,
          atendimento_rn = excluded.atendimento_rn,
          plano_beneficiario = excluded.plano_beneficiario,
          nome_empresa = excluded.nome_empresa,
          validade_carteira = excluded.validade_carteira,
          nome_beneficiario = excluded.nome_beneficiario,
          nome_titular = excluded.nome_titular,
          nome_prof_solic = excluded.nome_prof_solic,
          cro_solic = excluded.cro_solic,
          uf_solic = excluded.uf_solic,
          cbos_solic = excluded.cbos_solic,
          tipo_ident_origem = excluded.tipo_ident_origem,
          codigo_prof_exec = excluded.codigo_prof_exec,
          nome_contratado = excluded.nome_contratado,
          cro_exec = excluded.cro_exec,
          uf_exec = excluded.uf_exec,
          cnes_exec = excluded.cnes_exec,
          nome_prof_exec2 = excluded.nome_prof_exec2,
          cro_exec2 = excluded.cro_exec2,
          uf_exec2 = excluded.uf_exec2,
          cbos_exec2 = excluded.cbos_exec2,
          data_termino_trat = excluded.data_termino_trat,
          tipo_atendimento = excluded.tipo_atendimento,
          tipo_faturamento = excluded.tipo_faturamento,
          observacao = excluded.observacao,
          status = excluded.status,
          total_us = excluded.total_us,
          total_valor = excluded.total_valor,
          total_franquia = excluded.total_franquia,
          xml_hash = excluded.xml_hash,
          alertas_json = excluded.alertas_json,
          updated_at = excluded.updated_at`
      )
      .bind(
        guide.id, guide.userId, guide.padraoTiss, guide.numeroLote, guide.sequencialTransacao,
        guide.registroANS, guide.numeroGuiaPrestador, guide.guiaAutoSugerida ? 1 : 0,
        guide.numeroGuiaOperadora, guide.numeroGuiaPrincipal, guide.dataAutorizacao,
        guide.senhaAutorizacao, guide.validadeSenha, guide.numeroCarteira, guide.atendimentoRN,
        guide.planoBeneficiario, guide.nomeEmpresa, guide.validadeCarteira, guide.nomeBeneficiario,
        guide.nomeTitular, guide.nomeProfSolic, guide.croSolic, guide.ufSolic, guide.cbosSolic,
        guide.tipoIdentOrigem, guide.codigoProfExec, guide.nomeContratado, guide.croExec,
        guide.ufExec, guide.cnesExec, guide.nomeProfExec2, guide.croExec2, guide.ufExec2,
        guide.cbosExec2, guide.dataTerminoTrat, guide.tipoAtendimento, guide.tipoFaturamento,
        guide.observacao, guide.status, guide.totalUS, guide.totalValor, guide.totalFranquia,
        guide.xmlHash, JSON.stringify(guide.alertas), guide.createdAt, guide.updatedAt
      );

    const deleteProcs = this.db
      .prepare("DELETE FROM guide_procedures WHERE guide_id = ?")
      .bind(guide.id);

    const insertProcs = guide.procedimentos.map((p, idx) =>
      this.db
        .prepare(
          `INSERT INTO guide_procedures (
            id, guide_id, sort_order, incluir, codigo_tabela, codigo_procedimento,
            descricao_procedimento, dente_regiao, dente_face, qtd_proc, qtd_us,
            valor_proc, valor_franquia, autorizado, data_realizacao, nota
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          p.id || crypto.randomUUID(),
          guide.id,
          idx,
          p.incluir ? 1 : 0,
          p.codigoTabela || "22",
          p.codigoProcedimento,
          p.descricaoProcedimento,
          p.denteRegiao,
          p.denteFace,
          Number(p.qtdProc) || 1,
          Number(String(p.qtdUS).replace(",", ".")) || 0,
          Number(String(p.valorProc).replace(",", ".")) || 0,
          Number(String(p.valorFranquia).replace(",", ".")) || 0,
          p.autorizado === "false" ? 0 : 1,
          p.dataRealizacao,
          p.nota ?? ""
        )
    );

    await this.db.batch([upsertGuide, deleteProcs, ...insertProcs]);
    return guide;
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const res = await this.db
      .prepare("DELETE FROM guides WHERE id = ? AND user_id = ?")
      .bind(id, userId)
      .run();
    return res.success;
  }
}
