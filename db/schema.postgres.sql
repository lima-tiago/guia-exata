-- Guia Exata — Schema PostgreSQL (Vercel / Neon / Cloudflare Hyperdrive)
-- Equivalente direto de db/migrations/0001_initial.sql

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  cro TEXT NOT NULL,
  uf_ibge VARCHAR(2) NOT NULL DEFAULT '35',
  cbos VARCHAR(6) NOT NULL DEFAULT '223208',
  clinic_name TEXT NOT NULL,
  clinic_code TEXT NOT NULL,
  clinic_cro TEXT NOT NULL,
  clinic_cnes VARCHAR(7) NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'dentist',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  role VARCHAR(40) NOT NULL,
  monthly_volume VARCHAR(32) NOT NULL,
  insurers TEXT NOT NULL,
  current_workflow VARCHAR(40) NOT NULL,
  biggest_pain TEXT NOT NULL DEFAULT '',
  score INTEGER NOT NULL DEFAULT 0,
  priority VARCHAR(16) NOT NULL DEFAULT 'media',
  reasons_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS guides (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  padrao_tiss VARCHAR(10) NOT NULL DEFAULT '4.02.00',
  numero_lote VARCHAR(12) NOT NULL,
  sequencial_transacao VARCHAR(12) NOT NULL DEFAULT '1',
  registro_ans VARCHAR(6) NOT NULL DEFAULT '312924',
  numero_guia_prestador VARCHAR(20) NOT NULL,
  guia_auto_sugerida BOOLEAN NOT NULL DEFAULT FALSE,
  numero_guia_operadora VARCHAR(20) NOT NULL DEFAULT '',
  numero_guia_principal VARCHAR(20) NOT NULL DEFAULT '',
  data_autorizacao VARCHAR(10) NOT NULL DEFAULT '',
  senha_autorizacao VARCHAR(20) NOT NULL DEFAULT '',
  validade_senha VARCHAR(10) NOT NULL DEFAULT '',
  numero_carteira VARCHAR(20) NOT NULL,
  atendimento_rn CHAR(1) NOT NULL DEFAULT 'N',
  plano_beneficiario VARCHAR(40) NOT NULL DEFAULT 'Saúde CAIXA',
  nome_empresa VARCHAR(40) NOT NULL DEFAULT '',
  validade_carteira VARCHAR(10) NOT NULL DEFAULT '',
  nome_beneficiario VARCHAR(70) NOT NULL DEFAULT '',
  nome_titular VARCHAR(70) NOT NULL DEFAULT '',
  nome_prof_solic VARCHAR(70) NOT NULL DEFAULT '',
  cro_solic VARCHAR(15) NOT NULL DEFAULT '',
  uf_solic VARCHAR(2) NOT NULL DEFAULT '',
  cbos_solic VARCHAR(6) NOT NULL DEFAULT '',
  tipo_ident_origem VARCHAR(32) NOT NULL DEFAULT 'codigoPrestadorNaOperadora',
  codigo_prof_exec VARCHAR(14) NOT NULL,
  nome_contratado VARCHAR(70) NOT NULL DEFAULT '',
  cro_exec VARCHAR(15) NOT NULL,
  uf_exec VARCHAR(2) NOT NULL,
  cnes_exec VARCHAR(7) NOT NULL,
  nome_prof_exec2 VARCHAR(70) NOT NULL DEFAULT '',
  cro_exec2 VARCHAR(15) NOT NULL DEFAULT '',
  uf_exec2 VARCHAR(2) NOT NULL DEFAULT '',
  cbos_exec2 VARCHAR(6) NOT NULL,
  data_termino_trat VARCHAR(10) NOT NULL DEFAULT '',
  tipo_atendimento CHAR(1) NOT NULL DEFAULT '1',
  tipo_faturamento CHAR(1) NOT NULL DEFAULT '4',
  observacao VARCHAR(500) NOT NULL DEFAULT '',
  status VARCHAR(24) NOT NULL DEFAULT 'revisar_ocr',
  total_us NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_valor NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_franquia NUMERIC(10,2) NOT NULL DEFAULT 0,
  xml_hash VARCHAR(32) NOT NULL DEFAULT '',
  alertas_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS guide_procedures (
  id TEXT PRIMARY KEY,
  guide_id TEXT NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  incluir BOOLEAN NOT NULL DEFAULT TRUE,
  codigo_tabela VARCHAR(2) NOT NULL DEFAULT '22',
  codigo_procedimento VARCHAR(10) NOT NULL,
  descricao_procedimento VARCHAR(150) NOT NULL,
  dente_regiao VARCHAR(4) NOT NULL DEFAULT '',
  dente_face VARCHAR(5) NOT NULL DEFAULT '',
  qtd_proc INTEGER NOT NULL DEFAULT 1,
  qtd_us NUMERIC(7,2) NOT NULL DEFAULT 0,
  valor_proc NUMERIC(10,2) NOT NULL DEFAULT 0,
  valor_franquia NUMERIC(10,2) NOT NULL DEFAULT 0,
  autorizado BOOLEAN NOT NULL DEFAULT TRUE,
  data_realizacao VARCHAR(10) NOT NULL DEFAULT '',
  nota TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_guides_user_id ON guides(user_id);
CREATE INDEX IF NOT EXISTS idx_guides_status ON guides(status);
CREATE INDEX IF NOT EXISTS idx_procedures_guide_id ON guide_procedures(guide_id);
CREATE INDEX IF NOT EXISTS idx_leads_priority ON leads(priority, score DESC);
