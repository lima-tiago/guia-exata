-- Guia Exata — Schema D1 (SQLite)
-- Migration: 0001_initial.sql

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  cro TEXT NOT NULL,
  uf_ibge TEXT NOT NULL DEFAULT '22',
  cbos TEXT NOT NULL DEFAULT '223208',
  clinic_name TEXT NOT NULL,
  clinic_code TEXT NOT NULL,
  clinic_cro TEXT NOT NULL,
  clinic_cnes TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'dentist',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  role TEXT NOT NULL,
  monthly_volume TEXT NOT NULL,
  insurers TEXT NOT NULL,
  current_workflow TEXT NOT NULL,
  biggest_pain TEXT NOT NULL DEFAULT '',
  score INTEGER NOT NULL DEFAULT 0,
  priority TEXT NOT NULL DEFAULT 'media',
  reasons_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS guides (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  padrao_tiss TEXT NOT NULL DEFAULT '4.02.00',
  numero_lote TEXT NOT NULL,
  sequencial_transacao TEXT NOT NULL DEFAULT '1',
  registro_ans TEXT NOT NULL DEFAULT '312924',
  numero_guia_prestador TEXT NOT NULL,
  guia_auto_sugerida INTEGER NOT NULL DEFAULT 0,
  numero_guia_operadora TEXT NOT NULL DEFAULT '',
  numero_guia_principal TEXT NOT NULL DEFAULT '',
  data_autorizacao TEXT NOT NULL DEFAULT '',
  senha_autorizacao TEXT NOT NULL DEFAULT '',
  validade_senha TEXT NOT NULL DEFAULT '',
  numero_carteira TEXT NOT NULL,
  atendimento_rn TEXT NOT NULL DEFAULT 'N',
  plano_beneficiario TEXT NOT NULL DEFAULT 'Saúde CAIXA',
  nome_empresa TEXT NOT NULL DEFAULT '',
  validade_carteira TEXT NOT NULL DEFAULT '',
  nome_beneficiario TEXT NOT NULL DEFAULT '',
  nome_titular TEXT NOT NULL DEFAULT '',
  nome_prof_solic TEXT NOT NULL DEFAULT '',
  cro_solic TEXT NOT NULL DEFAULT '',
  uf_solic TEXT NOT NULL DEFAULT '',
  cbos_solic TEXT NOT NULL DEFAULT '',
  tipo_ident_origem TEXT NOT NULL DEFAULT 'codigoPrestadorNaOperadora',
  codigo_prof_exec TEXT NOT NULL,
  nome_contratado TEXT NOT NULL DEFAULT '',
  cro_exec TEXT NOT NULL,
  uf_exec TEXT NOT NULL,
  cnes_exec TEXT NOT NULL,
  nome_prof_exec2 TEXT NOT NULL DEFAULT '',
  cro_exec2 TEXT NOT NULL DEFAULT '',
  uf_exec2 TEXT NOT NULL DEFAULT '',
  cbos_exec2 TEXT NOT NULL,
  data_termino_trat TEXT NOT NULL DEFAULT '',
  tipo_atendimento TEXT NOT NULL DEFAULT '1',
  tipo_faturamento TEXT NOT NULL DEFAULT '4',
  observacao TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'revisar_ocr',
  total_us REAL NOT NULL DEFAULT 0,
  total_valor REAL NOT NULL DEFAULT 0,
  total_franquia REAL NOT NULL DEFAULT 0,
  xml_hash TEXT NOT NULL DEFAULT '',
  alertas_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS guide_procedures (
  id TEXT PRIMARY KEY,
  guide_id TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  incluir INTEGER NOT NULL DEFAULT 1,
  codigo_tabela TEXT NOT NULL DEFAULT '22',
  codigo_procedimento TEXT NOT NULL,
  descricao_procedimento TEXT NOT NULL,
  dente_regiao TEXT NOT NULL DEFAULT '',
  dente_face TEXT NOT NULL DEFAULT '',
  qtd_proc INTEGER NOT NULL DEFAULT 1,
  qtd_us REAL NOT NULL DEFAULT 0,
  valor_proc REAL NOT NULL DEFAULT 0,
  valor_franquia REAL NOT NULL DEFAULT 0,
  autorizado INTEGER NOT NULL DEFAULT 1,
  data_realizacao TEXT NOT NULL DEFAULT '',
  nota TEXT NOT NULL DEFAULT '',
  FOREIGN KEY (guide_id) REFERENCES guides(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_guides_user_id ON guides(user_id);
CREATE INDEX IF NOT EXISTS idx_guides_status ON guides(status);
CREATE INDEX IF NOT EXISTS idx_procedures_guide_id ON guide_procedures(guide_id);
CREATE INDEX IF NOT EXISTS idx_leads_priority ON leads(priority, score DESC);
