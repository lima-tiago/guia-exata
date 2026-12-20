import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function loadDotEnvIfNeeded() {
  if (process.env.DATABASE_URL || process.env.POSTGRES_URL) return;
  const envPath = path.join(rootDir, ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function hashPasswordPbkdf2(password, iterations = 100000) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.pbkdf2Sync(password, salt, iterations, 32, "sha256");
  const saltB64 = salt.toString("base64url");
  const hashB64 = hash.toString("base64url");
  return `pbkdf2$${iterations}$${saltB64}$${hashB64}`;
}

async function main() {
  loadDotEnvIfNeeded();
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL or POSTGRES_URL is required to run db:migrate:pg");
  }

  const isLocal =
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");

  const pool = new pg.Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

  try {
    const schemaPath = path.join(__dirname, "schema.postgres.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    await pool.query(schemaSql);
    console.log("Schema applied: db/schema.postgres.sql");

    const { rows: tables } = await pool.query(`
      SELECT tablename FROM pg_tables
      WHERE schemaname = 'public'
      ORDER BY tablename ASC
    `);
    console.log("Tables:", tables.map((r) => r.tablename).join(", "));

    const { rows: countRows } = await pool.query("SELECT COUNT(*)::int AS cnt FROM users");
    if (countRows[0].cnt === 0) {
      const demoUserId = "user-demo-beta";
      const demoEmail = "dentista@clinicaexemplo.com.br";
      const demoPass = process.env.INITIAL_DEMO_PASSWORD || "GuiaExata2026!";
      const passwordHash = hashPasswordPbkdf2(demoPass);
      const now = new Date().toISOString();

      await pool.query(
        `INSERT INTO users (
          id, email, password_hash, name, cro, uf_ibge, cbos,
          clinic_name, clinic_code, clinic_cro, clinic_cnes, role, created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
        [
          demoUserId,
          demoEmail,
          passwordHash,
          "Dra. Ana Clara Souza",
          "12345",
          "35",
          "223208",
          "Clínica Odontológica Exemplo",
          "00000000000191",
          "9876",
          "1234567",
          "dentist",
          now,
        ]
      );
      console.log(`Seeded initial user: ${demoEmail} (PBKDF2-SHA256)`);

      const guideId = "guide-2026000028";
      await pool.query(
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
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,
          $11,$12,$13,$14,$15,$16,$17,$18,$19,$20,
          $21,$22,$23,$24,$25,$26,$27,$28,$29,$30,
          $31,$32,$33,$34,$35,$36,$37,$38,$39,$40,
          $41,$42,$43,$44::jsonb,$45,$46
        ) ON CONFLICT (id) DO NOTHING`,
        [
          guideId,
          demoUserId,
          "4.02.00",
          "2026121901",
          "1",
          "312924",
          "2026000028",
          true,
          "",
          "",
          "",
          "",
          "",
          "00000000001",
          "N",
          "Saúde CAIXA",
          "",
          "2038-10-02",
          "MARIA CLARA SILVA EXEMPLO",
          "JOAO CARLOS SILVA EXEMPLO",
          "Dra. Ana Clara Souza",
          "12345",
          "35",
          "223208",
          "codigoPrestadorNaOperadora",
          "00000000000191",
          "Clínica Odontológica Exemplo",
          "9876",
          "35",
          "1234567",
          "Dra. Ana Clara Souza",
          "12345",
          "35",
          "223208",
          "",
          "1",
          "4",
          "",
          "revisar_ocr",
          0,
          120,
          0,
          "",
          JSON.stringify([
            "Guia de exemplo inicial: revise os valores contratuais antes de gerar o XML.",
          ]),
          now,
          now,
        ]
      );

      await pool.query(
        `INSERT INTO guide_procedures (
          id, guide_id, sort_order, incluir, codigo_tabela, codigo_procedimento,
          descricao_procedimento, dente_regiao, dente_face, qtd_proc, qtd_us,
          valor_proc, valor_franquia, autorizado, data_realizacao, nota
        ) VALUES
          ($1,$2,0,true,'22','81000030','Consulta Odontológica','','',1,0,60,0,true,'2026-12-10',''),
          ($3,$2,1,true,'22','84000198','Profilaxia: polimento coronário','','',1,0,60,0,true,'2026-12-10','')
        ON CONFLICT (id) DO NOTHING`,
        ["seed-proc-1", guideId, "seed-proc-2"]
      );
      console.log(`Seeded initial example guide: ${guideId}`);
    } else {
      console.log(`Users table already has ${countRows[0].cnt} row(s); skipping seed.`);
    }
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
