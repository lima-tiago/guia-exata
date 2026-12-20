import {
  DM_DENTE,
  DM_REGIAO,
  type DentalGuide,
  type TissXmlResult,
  type ValidationIssue,
} from "@/domain/entities/DentalGuide";

const onlyDigits = (val: string | undefined): string =>
  String(val ?? "").replace(/\D+/g, "");

export const parseDecimal = (val: string | number | undefined): number => {
  if (val === null || val === undefined) return 0;
  const cleaned = String(val).trim().replace(/\s+/g, "").replace(",", ".");
  if (!cleaned) return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : Number.NaN;
};

export const formatDecimal = (num: number): string =>
  (Number.isFinite(num) ? num : 0).toFixed(2);

const todayIso = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
};

const nowTimeIso = (): string => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
};

const escapeXmlLatin1 = (value: string): string => {
  let out = "";
  for (const ch of String(value ?? "")) {
    const cp = ch.codePointAt(0) ?? 32;
    if (ch === "&") out += "&amp;";
    else if (ch === "<") out += "&lt;";
    else if (ch === ">") out += "&gt;";
    else if (ch === '"') out += "&quot;";
    else if (ch === "'") out += "&apos;";
    else if (cp > 255) out += `&#${cp};`;
    else out += ch;
  }
  return out;
};

const xmlTag = (indent: string, name: string, value: string): string =>
  `${indent}<ans:${name}>${escapeXmlLatin1(value)}</ans:${name}>`;

export function md5Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  const len = bytes.length;
  const wordCount = (((len + 8) >>> 6) + 1) * 16;
  const words = new Uint32Array(wordCount);

  for (let i = 0; i < len; i += 1) {
    words[i >>> 2] |= bytes[i] << ((i % 4) * 8);
  }
  words[len >>> 2] |= 0x80 << ((len % 4) * 8);
  const bitLen = len * 8;
  words[wordCount - 2] = bitLen >>> 0;
  words[wordCount - 1] = Math.floor(bitLen / 0x100000000) >>> 0;

  const add = (a: number, b: number) => (a + b) >>> 0;
  const rotl = (x: number, n: number) => ((x << n) | (x >>> (32 - n))) >>> 0;

  const S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i += 1) {
    K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
  }

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  for (let i = 0; i < wordCount; i += 16) {
    let a = a0;
    let b = b0;
    let c = c0;
    let d = d0;

    for (let j = 0; j < 64; j += 1) {
      let f: number;
      let g: number;
      if (j < 16) {
        f = (b & c) | (~b & d);
        g = j;
      } else if (j < 32) {
        f = (d & b) | (~d & c);
        g = (5 * j + 1) % 16;
      } else if (j < 48) {
        f = b ^ c ^ d;
        g = (3 * j + 5) % 16;
      } else {
        f = c ^ (b | ~d);
        g = (7 * j) % 16;
      }
      f = add(add(add(f >>> 0, a), K[j]), words[i + g]);
      a = d;
      d = c;
      c = b;
      b = add(b, rotl(f, S[j]));
    }

    a0 = add(a0, a);
    b0 = add(b0, b);
    c0 = add(c0, c);
    d0 = add(d0, d);
  }

  const toHexLE = (n: number): string => {
    let out = "";
    for (let i = 0; i < 4; i += 1) {
      out += ((n >>> (i * 8)) & 0xff).toString(16).padStart(2, "0");
    }
    return out;
  };

  return toHexLE(a0) + toHexLE(b0) + toHexLE(c0) + toHexLE(d0);
}

export function toLatin1Bytes(xmlStr: string): Uint8Array {
  const bytes = new Uint8Array(xmlStr.length);
  for (let i = 0; i < xmlStr.length; i += 1) {
    const code = xmlStr.charCodeAt(i);
    bytes[i] = code <= 255 ? code : 0x3f;
  }
  return bytes;
}

function computeCanonicalLeafMd5(xmlWithoutHash: string): string {
  const leafRe = /<ans:([A-Za-z0-9_-]+)(?:\s[^>]*)?>([^<]*)<\/ans:\1>/g;
  let concat = "";
  let match: RegExpExecArray | null;
  while ((match = leafRe.exec(xmlWithoutHash)) !== null) {
    if (match[1] === "hash") continue;
    const decoded = match[2]
      .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
      .replace(/&apos;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&gt;/g, ">")
      .replace(/&lt;/g, "<")
      .replace(/&amp;/g, "&");
    concat += decoded;
  }
  return md5Utf8(concat);
}

export class TissXmlService {
  computeTotals(guide: Pick<DentalGuide, "procedimentos">): {
    totalUS: number;
    totalValor: number;
    totalFranquia: number;
    includedCount: number;
    hasZeroValue: boolean;
  } {
    const included = guide.procedimentos.filter((p) => p.incluir);
    let totalUS = 0;
    let totalValor = 0;
    let totalFranquia = 0;
    let hasZeroValue = false;

    for (const p of included) {
      const us = parseDecimal(p.qtdUS);
      const val = parseDecimal(p.valorProc);
      const franq = parseDecimal(p.valorFranquia);
      if (Number.isFinite(us)) totalUS += us;
      if (Number.isFinite(val)) {
        totalValor += val;
        if (val <= 0) hasZeroValue = true;
      }
      if (Number.isFinite(franq)) totalFranquia += franq;
    }

    return {
      totalUS,
      totalValor,
      totalFranquia,
      includedCount: included.length,
      hasZeroValue,
    };
  }

  validate(guide: DentalGuide): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (!guide.numeroLote.trim() || guide.numeroLote.trim().length > 12) {
      issues.push({ field: "numeroLote", message: "Número do lote obrigatório (até 12 caracteres)." });
    }
    if (!/^\d{6}$/.test(onlyDigits(guide.registroANS))) {
      issues.push({ field: "registroANS", message: "Registro ANS deve ter exatamente 6 dígitos." });
    }
    if (!guide.numeroGuiaPrestador.trim()) {
      issues.push({ field: "numeroGuiaPrestador", message: "Informe o Nº Guia no Prestador." });
    }
    if (!onlyDigits(guide.numeroCarteira)) {
      issues.push({ field: "numeroCarteira", message: "Informe o número da carteira do beneficiário." });
    }
    if (!guide.planoBeneficiario.trim()) {
      issues.push({ field: "planoBeneficiario", message: "Informe o nome do plano." });
    }
    if (!/^\d{1,14}$/.test(onlyDigits(guide.codigoProfExec))) {
      issues.push({ field: "codigoProfExec", message: "Código na operadora/CNPJ/CPF inválido (1–14 dígitos)." });
    }
    if (!guide.croExec.trim()) {
      issues.push({ field: "croExec", message: "Informe o CRO do contratado executante." });
    }
    if (!guide.ufExec.trim()) {
      issues.push({ field: "ufExec", message: "Selecione a UF (IBGE) do contratado executante." });
    }
    if (!/^\d{7}$/.test(onlyDigits(guide.cnesExec))) {
      issues.push({ field: "cnesExec", message: "CNES deve ter exatamente 7 dígitos numéricos." });
    }
    if (!/^\d{6}$/.test(onlyDigits(guide.cbosExec2))) {
      issues.push({ field: "cbosExec2", message: "CBO-S do executante deve ter 6 dígitos." });
    }

    const included = guide.procedimentos.filter((p) => p.incluir);
    if (included.length === 0) {
      issues.push({ field: "procedimentos", message: "Inclua ao menos 1 procedimento para gerar o XML." });
    }

    included.forEach((p, idx) => {
      const n = idx + 1;
      if (!p.codigoProcedimento.trim()) {
        issues.push({ field: `proc-${p.id}-codigo`, message: `Procedimento ${n}: informe o código TUSS.` });
      }
      if (!p.descricaoProcedimento.trim()) {
        issues.push({ field: `proc-${p.id}-descricao`, message: `Procedimento ${n}: informe a descrição.` });
      }
      const dr = p.denteRegiao.trim().toUpperCase();
      if (dr && !DM_DENTE.has(dr) && !DM_REGIAO.has(dr)) {
        issues.push({ field: `proc-${p.id}-dente`, message: `Procedimento ${n}: dente/região inválido (${dr}).` });
      }
      if (p.denteFace.trim() && !/^[OLMVDIP]{1,5}$/i.test(p.denteFace.trim())) {
        issues.push({ field: `proc-${p.id}-face`, message: `Procedimento ${n}: face inválida (use O, L, M, V, D, I, P).` });
      }
      if (!/^[1-9][0-9]?$/.test(p.qtdProc.trim())) {
        issues.push({ field: `proc-${p.id}-qtd`, message: `Procedimento ${n}: quantidade deve estar entre 1 e 99.` });
      }
      const val = parseDecimal(p.valorProc);
      if (!Number.isFinite(val) || val < 0) {
        issues.push({ field: `proc-${p.id}-valor`, message: `Procedimento ${n}: valor R$ inválido.` });
      }
      if (!p.dataRealizacao) {
        issues.push({ field: `proc-${p.id}-data`, message: `Procedimento ${n}: informe a data de realização.` });
      }
    });

    return issues;
  }

  buildXml(guide: DentalGuide): TissXmlResult {
    const version = guide.padraoTiss || "4.02.00";
    const schemaFile = `tissV${version.replace(/\./g, "_")}.xsd`;
    const origemTipo = guide.tipoIdentOrigem || "codigoPrestadorNaOperadora";
    const origemValor = onlyDigits(guide.codigoProfExec);
    const included = guide.procedimentos.filter((p) => p.incluir);
    const totals = this.computeTotals(guide);

    const lines: string[] = [
      '<?xml version="1.0" encoding="ISO-8859-1"?>',
      `<ans:mensagemTISS xmlns:ans="http://www.ans.gov.br/padroes/tiss/schemas" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.ans.gov.br/padroes/tiss/schemas ${schemaFile}">`,
      "  <ans:cabecalho>",
      "    <ans:identificacaoTransacao>",
      xmlTag("      ", "tipoTransacao", "ENVIO_LOTE_GUIAS"),
      xmlTag("      ", "sequencialTransacao", guide.sequencialTransacao || "1"),
      xmlTag("      ", "dataRegistroTransacao", todayIso()),
      xmlTag("      ", "horaRegistroTransacao", nowTimeIso()),
      "    </ans:identificacaoTransacao>",
      "    <ans:origem>",
      "      <ans:identificacaoPrestador>",
      xmlTag("        ", origemTipo, origemValor),
      "      </ans:identificacaoPrestador>",
      "    </ans:origem>",
      "    <ans:destino>",
      xmlTag("      ", "registroANS", onlyDigits(guide.registroANS)),
      "    </ans:destino>",
      xmlTag("    ", "Padrao", version),
      "  </ans:cabecalho>",
      "  <ans:prestadorParaOperadora>",
      "    <ans:loteGuias>",
      xmlTag("      ", "numeroLote", guide.numeroLote.trim()),
      "      <ans:guiasTISS>",
      "        <ans:guiaOdonto>",
      xmlTag("          ", "registroANS", onlyDigits(guide.registroANS)),
      xmlTag("          ", "numeroGuiaPrestador", guide.numeroGuiaPrestador.trim()),
    ];

    if (guide.numeroGuiaPrincipal.trim()) {
      lines.push(xmlTag("          ", "numeroGuiaPrincipal", guide.numeroGuiaPrincipal.trim()));
    }
    if (guide.dataAutorizacao) lines.push(xmlTag("          ", "dataAutorizacao", guide.dataAutorizacao));
    if (guide.senhaAutorizacao.trim()) {
      lines.push(xmlTag("          ", "senhaAutorizacao", guide.senhaAutorizacao.trim()));
    }
    if (guide.validadeSenha) lines.push(xmlTag("          ", "validadeSenha", guide.validadeSenha));
    if (guide.numeroGuiaOperadora.trim()) {
      lines.push(xmlTag("          ", "numeroGuiaOperadora", guide.numeroGuiaOperadora.trim()));
    }

    lines.push("          <ans:dadosBeneficiario>");
    lines.push(xmlTag("            ", "numeroCarteira", onlyDigits(guide.numeroCarteira)));
    lines.push(xmlTag("            ", "atendimentoRN", guide.atendimentoRN || "N"));
    lines.push("          </ans:dadosBeneficiario>");
    lines.push(xmlTag("          ", "planoBeneficiario", guide.planoBeneficiario.trim()));
    if (guide.nomeEmpresa.trim()) lines.push(xmlTag("          ", "nomeEmpresa", guide.nomeEmpresa.trim()));

    lines.push("          <ans:dadosProfissionaisResponsaveis>");
    if (guide.nomeProfSolic.trim()) lines.push(xmlTag("            ", "nomeProfSolic", guide.nomeProfSolic.trim()));
    if (guide.croSolic.trim()) lines.push(xmlTag("            ", "croSolic", guide.croSolic.trim()));
    if (guide.ufSolic) lines.push(xmlTag("            ", "ufSolic", guide.ufSolic));
    if (onlyDigits(guide.cbosSolic)) lines.push(xmlTag("            ", "cbosSolic", onlyDigits(guide.cbosSolic)));
    lines.push(xmlTag("            ", "codigoProfExec", origemValor));
    lines.push(xmlTag("            ", "croExec", guide.croExec.trim()));
    lines.push(xmlTag("            ", "ufExec", guide.ufExec));
    lines.push(xmlTag("            ", "cnesExec", onlyDigits(guide.cnesExec)));
    if (guide.nomeProfExec2.trim()) lines.push(xmlTag("            ", "nomeProfExec2", guide.nomeProfExec2.trim()));
    if (guide.croExec2.trim()) lines.push(xmlTag("            ", "croExec2", guide.croExec2.trim()));
    if (guide.ufExec2) lines.push(xmlTag("            ", "ufExec2", guide.ufExec2));
    lines.push(xmlTag("            ", "cbosExec2", onlyDigits(guide.cbosExec2)));
    lines.push("          </ans:dadosProfissionaisResponsaveis>");

    included.forEach((p, idx) => {
      const denteReg = p.denteRegiao.trim().toUpperCase();
      const face = p.denteFace.trim().toUpperCase();
      const us = parseDecimal(p.qtdUS);
      const val = parseDecimal(p.valorProc);
      const franq = parseDecimal(p.valorFranquia);

      lines.push("          <ans:procedimentosExecutados>");
      lines.push(xmlTag("            ", "sequencialItem", String(idx + 1)));
      lines.push("            <ans:procSolic>");
      lines.push(xmlTag("              ", "codigoTabela", p.codigoTabela || "22"));
      lines.push(xmlTag("              ", "codigoProcedimento", p.codigoProcedimento.trim()));
      lines.push(xmlTag("              ", "descricaoProcedimento", p.descricaoProcedimento.trim()));
      lines.push("            </ans:procSolic>");

      if (denteReg && (DM_DENTE.has(denteReg) || DM_REGIAO.has(denteReg))) {
        lines.push("            <ans:denteRegiao>");
        lines.push(
          xmlTag(
            "              ",
            DM_DENTE.has(denteReg) ? "codDente" : "codRegiao",
            denteReg
          )
        );
        lines.push("            </ans:denteRegiao>");
      }
      if (face) lines.push(xmlTag("            ", "denteFace", face));
      lines.push(xmlTag("            ", "qtdProc", onlyDigits(p.qtdProc) || "1"));
      if (us > 0) lines.push(xmlTag("            ", "qtdUS", formatDecimal(us)));
      lines.push(xmlTag("            ", "valorProc", formatDecimal(val)));
      if (franq > 0) lines.push(xmlTag("            ", "valorFranquia", formatDecimal(franq)));
      lines.push(xmlTag("            ", "autorizado", p.autorizado === "false" ? "false" : "true"));
      lines.push(xmlTag("            ", "dataRealizacao", p.dataRealizacao));
      lines.push("          </ans:procedimentosExecutados>");
    });

    if (guide.dataTerminoTrat) lines.push(xmlTag("          ", "dataTerminoTrat", guide.dataTerminoTrat));
    lines.push(xmlTag("          ", "tipoAtendimento", guide.tipoAtendimento || "1"));
    lines.push(xmlTag("          ", "tipoFaturamento", guide.tipoFaturamento || "4"));
    if (totals.totalUS > 0) lines.push(xmlTag("          ", "qtdTotalUS", formatDecimal(totals.totalUS)));
    lines.push(xmlTag("          ", "valorTotalProc", formatDecimal(totals.totalValor)));
    if (totals.totalFranquia > 0) {
      lines.push(xmlTag("          ", "valorTotalFranquia", formatDecimal(totals.totalFranquia)));
    }
    if (guide.observacao.trim()) lines.push(xmlTag("          ", "observacao", guide.observacao.trim()));

    lines.push("        </ans:guiaOdonto>");
    lines.push("      </ans:guiasTISS>");
    lines.push("    </ans:loteGuias>");
    lines.push("  </ans:prestadorParaOperadora>");
    lines.push("  <ans:epilogo>");
    lines.push("    <ans:hash></ans:hash>");
    lines.push("  </ans:epilogo>");
    lines.push("</ans:mensagemTISS>");

    const draftXml = lines.join("\n");
    const hash = computeCanonicalLeafMd5(draftXml);
    const xml = draftXml.replace("<ans:hash></ans:hash>", `<ans:hash>${hash}</ans:hash>`);
    const warnings: string[] = [];
    if (totals.hasZeroValue) {
      warnings.push("Há procedimentos incluídos com Valor R$ 0,00 — confirme antes de enviar à operadora.");
    }
    if (guide.guiaAutoSugerida) {
      warnings.push("Nº Guia no Prestador foi auto-sugerido — confirme o controle interno.");
    }

    const filename = `tiss_odonto_${onlyDigits(guide.numeroLote) || "lote"}_${version.replace(/\./g, "")}.xml`;
    return {
      xml,
      hash,
      filename,
      totalUS: totals.totalUS,
      totalValor: totals.totalValor,
      totalFranquia: totals.totalFranquia,
      includedCount: totals.includedCount,
      warnings,
    };
  }
}
