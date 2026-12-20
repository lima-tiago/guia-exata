import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthController } from "@/controllers/AuthController";
import { GuideController } from "@/controllers/GuideController";
import { GuideEditorWorkspace } from "@/components/organisms/GuideEditorWorkspace";
import { AppShellTemplate } from "@/components/templates/AppShellTemplate";
import {
  createEmptyProcedure,
  suggestedLote,
  type DentalGuide,
} from "@/domain/entities/DentalGuide";
import { getCurrentSession } from "@/infrastructure/auth/SessionService";
import { getRepositories } from "@/infrastructure/database/DatabaseFactory";

export const metadata: Metadata = {
  title: "Importar e Revisar Guia",
  description:
    "Envie a foto da guia odontológica, revise os campos extraídos e gere o XML ANS TISS 4.x validado com hash MD5.",
  robots: { index: false, follow: false },
};

export default async function ImportarPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  const repos = await getRepositories();
  const auth = new AuthController(repos.users);
  const user = await auth.getMe(session.userId);
  if (!user) redirect("/login");

  const { id } = await searchParams;
  const guideController = new GuideController(repos.guides);
  const existing = id ? await guideController.getGuide(id, user.id) : null;

  const now = new Date().toISOString();
  const initialGuide: DentalGuide = existing ?? {
    id: `guide-${Date.now().toString(36)}`,
    userId: user.id,
    padraoTiss: "4.02.00",
    numeroLote: suggestedLote(),
    sequencialTransacao: "1",
    registroANS: "312924",
    numeroGuiaPrestador: "",
    guiaAutoSugerida: false,
    numeroGuiaOperadora: "",
    numeroGuiaPrincipal: "",
    dataAutorizacao: "",
    senhaAutorizacao: "",
    validadeSenha: "",
    numeroCarteira: "",
    atendimentoRN: "N",
    planoBeneficiario: "Saúde CAIXA",
    nomeEmpresa: "",
    validadeCarteira: "",
    nomeBeneficiario: "",
    nomeTitular: "",
    nomeProfSolic: user.name,
    croSolic: user.cro,
    ufSolic: user.ufIbge,
    cbosSolic: user.cbos,
    tipoIdentOrigem: "codigoPrestadorNaOperadora",
    codigoProfExec: user.clinicCode,
    nomeContratado: user.clinicName,
    croExec: user.clinicCro,
    ufExec: user.ufIbge,
    cnesExec: user.clinicCnes,
    nomeProfExec2: user.name,
    croExec2: user.cro,
    ufExec2: user.ufIbge,
    cbosExec2: user.cbos,
    dataTerminoTrat: "",
    tipoAtendimento: "1",
    tipoFaturamento: "4",
    observacao: "",
    status: "rascunho",
    totalUS: 0,
    totalValor: 0,
    totalFranquia: 0,
    xmlHash: "",
    alertas: [],
    procedimentos: [createEmptyProcedure("proc-1")],
    createdAt: now,
    updatedAt: now,
  };

  return (
    <AppShellTemplate user={user}>
      <GuideEditorWorkspace initialGuide={initialGuide} />
    </AppShellTemplate>
  );
}
