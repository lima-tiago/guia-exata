import { NextResponse } from "next/server";
import { GuideController } from "@/controllers/GuideController";
import type { DentalGuide } from "@/domain/entities/DentalGuide";
import { toLatin1Bytes } from "@/domain/services/TissXmlService";
import { getCurrentSession } from "@/infrastructure/auth/SessionService";
import { getRepositories } from "@/infrastructure/database/DatabaseFactory";

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      guide?: DentalGuide;
      download?: boolean;
    };
    if (!body.guide) {
      return NextResponse.json({ error: "Dados da guia ausentes." }, { status: 400 });
    }

    const repos = await getRepositories();
    const controller = new GuideController(repos.guides);
    const out = await controller.generateXml(session.userId, body.guide);

    if (!out.ok) {
      return NextResponse.json({ issues: out.issues }, { status: 422 });
    }

    if (body.download) {
      const latin1 = toLatin1Bytes(out.result.xml);
      return new Response(latin1.buffer as ArrayBuffer, {
        status: 200,
        headers: {
          "Content-Type": "application/xml; charset=ISO-8859-1",
          "Content-Disposition": `attachment; filename="${out.result.filename}"`,
          "X-Tiss-Hash": out.result.hash,
        },
      });
    }

    return NextResponse.json({
      result: out.result,
      guide: out.guide,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao gerar XML TISS." },
      { status: 500 }
    );
  }
}
