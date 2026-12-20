import type { DentalGuide, ProcedureItem } from "@/domain/entities/DentalGuide";
import type { IGuideRepository } from "@/domain/repositories/IGuideRepository";
import type { IPostgresExecutor } from "@/infrastructure/database/postgres/PostgresClient";

interface PgGuideRow {
  id: string;
  user_id: string;
  padrao_tiss: DentalGuide["padraoTiss"];
  numero_lote: string;
  sequencial_transacao: string;
  registro_ans: string;
  numero_guia_prestador: string;
  guia_auto_sugerida: boolean;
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
  total_us: string | number;
  total_valor: string | number;
  total_franquia: string | number;
  xml_hash: string;
  alertas_json: string[] | string;
  created_at: Date | string;
  updated_at: Date | string;
}

interface PgProcedureRow {
  id: string;
  guide_id: string;
  sort_order: number;
  incluir: boolean;
  codigo_tabela: string;
  codigo_procedimento: string;
  descricao_procedimento: string;
  dente_regiao: string;
  dente_face: string;
  qtd_proc: number;
  qtd_us: string | number;
  valor_proc: string | number;
  valor_franquia: string | number;
  autorizado: boolean;
  data_realizacao: string;
  nota: string;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : String(value);
}

function mapPgProc(row: PgProcedureRow): ProcedureItem {
  const qtdUS = Number(row.qtd_us);
  const valorProc = Number(row.valor_proc);
  const valorFranquia = Number(row.valor_franquia);

  return {
    id: row.id,
    incluir: Boolean(row.incluir),
    codigoTabela: row.codigo_tabela,
    codigoProcedimento: row.codigo_procedimento,
    descricaoProcedimento: row.descricao_procedimento,
    denteRegiao: row.dente_regiao,
    denteFace: row.dente_face,
    qtdProc: String(row.qtd_proc),
    qtdUS: qtdUS > 0 ? qtdUS.toFixed(2) : "",
    valorProc: valorProc.toFixed(2),
    valorFranquia: valorFranquia > 0 ? valorFranquia.toFixed(2) : "",
    autorizado: row.autorizado ? "true" : "false",
    dataRealizacao: row.data_realizacao,
    nota: row.nota,
  };
}

function mapPgGuide(row: PgGuideRow, procedimentos: ProcedureItem[]): DentalGuide {
  let alertas: string[] = [];
  if (Array.isArray(row.alertas_json)) {
    alertas = row.alertas_json.map(String);
  } else {
    try {
      const parsed = JSON.parse(row.alertas_json || "[]");
      alertas = Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      alertas = [];
    }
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
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

/**
 * Full PostgreSQL implementation of IGuideRepository (follows db/schema.postgres.sql).
 * Matches the exact same domain contract as D1GuideRepository (DIP / LSP).
 */
export class PostgresGuideRepository implements IGuideRepository {
  constructor(private readonly pg: IPostgresExecutor) {}

  async findByUserId(userId: string): Promise<DentalGuide[]> {
    const { rows: guideRows } = await this.pg.query<PgGuideRow>(
      "SELECT * FROM guides WHERE user_id = $1 ORDER BY updated_at DESC",
      [userId]
    );
    if (guideRows.length === 0) return [];

    const { rows: procRows } = await this.pg.query<PgProcedureRow>(
      `SELECT gp.* FROM guide_procedures gp
       INNER JOIN guides g ON g.id = gp.guide_id
       WHERE g.user_id = $1
       ORDER BY gp.sort_order ASC`,
      [userId]
    );

    const byGuide = new Map<string, ProcedureItem[]>();
    for (const pr of procRows) {
      const list = byGuide.get(pr.guide_id) ?? [];
      list.push(mapPgProc(pr));
      byGuide.set(pr.guide_id, list);
    }

    return guideRows.map((row) => mapPgGuide(row, byGuide.get(row.id) ?? []));
  }

  async findById(id: string, userId: string): Promise<DentalGuide | null> {
    const { rows } = await this.pg.query<PgGuideRow>(
      "SELECT * FROM guides WHERE id = $1 AND user_id = $2 LIMIT 1",
      [id, userId]
    );
    const row = rows[0];
    if (!row) return null;

    const { rows: procRows } = await this.pg.query<PgProcedureRow>(
      "SELECT * FROM guide_procedures WHERE guide_id = $1 ORDER BY sort_order ASC",
      [id]
    );

    return mapPgGuide(row, procRows.map(mapPgProc));
  }

  async save(guide: DentalGuide): Promise<DentalGuide> {
    const persist = async (tx: IPostgresExecutor) => {
      await tx.query(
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
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
          $21, $22, $23, $24, $25, $26, $27, $28, $29, $30,
          $31, $32, $33, $34, $35, $36, $37, $38, $39, $40,
          $41, $42, $43, $44::jsonb, $45, $46
        )
        ON CONFLICT (id) DO UPDATE SET
          padrao_tiss = EXCLUDED.padrao_tiss,
          numero_lote = EXCLUDED.numero_lote,
          sequencial_transacao = EXCLUDED.sequencial_transacao,
          registro_ans = EXCLUDED.registro_ans,
          numero_guia_prestador = EXCLUDED.numero_guia_prestador,
          guia_auto_sugerida = EXCLUDED.guia_auto_sugerida,
          numero_guia_operadora = EXCLUDED.numero_guia_operadora,
          numero_guia_principal = EXCLUDED.numero_guia_principal,
          data_autorizacao = EXCLUDED.data_autorizacao,
          senha_autorizacao = EXCLUDED.senha_autorizacao,
          validade_senha = EXCLUDED.validade_senha,
          numero_carteira = EXCLUDED.numero_carteira,
          atendimento_rn = EXCLUDED.atendimento_rn,
          plano_beneficiario = EXCLUDED.plano_beneficiario,
          nome_empresa = EXCLUDED.nome_empresa,
          validade_carteira = EXCLUDED.validade_carteira,
          nome_beneficiario = EXCLUDED.nome_beneficiario,
          nome_titular = EXCLUDED.nome_titular,
          nome_prof_solic = EXCLUDED.nome_prof_solic,
          cro_solic = EXCLUDED.cro_solic,
          uf_solic = EXCLUDED.uf_solic,
          cbos_solic = EXCLUDED.cbos_solic,
          tipo_ident_origem = EXCLUDED.tipo_ident_origem,
          codigo_prof_exec = EXCLUDED.codigo_prof_exec,
          nome_contratado = EXCLUDED.nome_contratado,
          cro_exec = EXCLUDED.cro_exec,
          uf_exec = EXCLUDED.uf_exec,
          cnes_exec = EXCLUDED.cnes_exec,
          nome_prof_exec2 = EXCLUDED.nome_prof_exec2,
          cro_exec2 = EXCLUDED.cro_exec2,
          uf_exec2 = EXCLUDED.uf_exec2,
          cbos_exec2 = EXCLUDED.cbos_exec2,
          data_termino_trat = EXCLUDED.data_termino_trat,
          tipo_atendimento = EXCLUDED.tipo_atendimento,
          tipo_faturamento = EXCLUDED.tipo_faturamento,
          observacao = EXCLUDED.observacao,
          status = EXCLUDED.status,
          total_us = EXCLUDED.total_us,
          total_valor = EXCLUDED.total_valor,
          total_franquia = EXCLUDED.total_franquia,
          xml_hash = EXCLUDED.xml_hash,
          alertas_json = EXCLUDED.alertas_json,
          updated_at = EXCLUDED.updated_at`,
        [
          guide.id, guide.userId, guide.padraoTiss, guide.numeroLote, guide.sequencialTransacao,
          guide.registroANS, guide.numeroGuiaPrestador, Boolean(guide.guiaAutoSugerida),
          guide.numeroGuiaOperadora, guide.numeroGuiaPrincipal, guide.dataAutorizacao,
          guide.senhaAutorizacao, guide.validadeSenha, guide.numeroCarteira, guide.atendimentoRN,
          guide.planoBeneficiario, guide.nomeEmpresa, guide.validadeCarteira, guide.nomeBeneficiario,
          guide.nomeTitular, guide.nomeProfSolic, guide.croSolic, guide.ufSolic, guide.cbosSolic,
          guide.tipoIdentOrigem, guide.codigoProfExec, guide.nomeContratado, guide.croExec,
          guide.ufExec, guide.cnesExec, guide.nomeProfExec2, guide.croExec2, guide.ufExec2,
          guide.cbosExec2, guide.dataTerminoTrat, guide.tipoAtendimento, guide.tipoFaturamento,
          guide.observacao, guide.status, guide.totalUS, guide.totalValor, guide.totalFranquia,
          guide.xmlHash, JSON.stringify(guide.alertas), guide.createdAt, guide.updatedAt,
        ]
      );

      await tx.query("DELETE FROM guide_procedures WHERE guide_id = $1", [guide.id]);

      for (let idx = 0; idx < guide.procedimentos.length; idx += 1) {
        const p = guide.procedimentos[idx];
        await tx.query(
          `INSERT INTO guide_procedures (
            id, guide_id, sort_order, incluir, codigo_tabela, codigo_procedimento,
            descricao_procedimento, dente_regiao, dente_face, qtd_proc, qtd_us,
            valor_proc, valor_franquia, autorizado, data_realizacao, nota
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8,
            $9, $10, $11, $12, $13, $14, $15, $16
          )`,
          [
            p.id || crypto.randomUUID(),
            guide.id,
            idx,
            Boolean(p.incluir),
            p.codigoTabela || "22",
            p.codigoProcedimento,
            p.descricaoProcedimento,
            p.denteRegiao,
            p.denteFace,
            Number(p.qtdProc) || 1,
            Number(String(p.qtdUS).replace(",", ".")) || 0,
            Number(String(p.valorProc).replace(",", ".")) || 0,
            Number(String(p.valorFranquia).replace(",", ".")) || 0,
            p.autorizado !== "false",
            p.dataRealizacao,
            p.nota ?? "",
          ]
        );
      }
    };

    if (this.pg.transaction) {
      await this.pg.transaction(persist);
    } else {
      await persist(this.pg);
    }
    return guide;
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const { rows } = await this.pg.query<{ id: string }>(
      "DELETE FROM guides WHERE id = $1 AND user_id = $2 RETURNING id",
      [id, userId]
    );
    return rows.length > 0;
  }
}
