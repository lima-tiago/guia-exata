import { NextResponse } from "next/server";
import { GuideController } from "@/controllers/GuideController";
import { getCurrentSession } from "@/infrastructure/auth/SessionService";
import { getRepositories } from "@/infrastructure/database/DatabaseFactory";

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      imageBase64?: string;
      mimeType?: string;
    };
    if (!body.imageBase64) {
      return NextResponse.json({ error: "Envie a imagem em base64." }, { status: 400 });
    }
    const repos = await getRepositories();
    const controller = new GuideController(repos.guides);
    const result = await controller.runOcr(
      body.imageBase64,
      body.mimeType || "image/jpeg"
    );
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Falha na leitura OCR." },
      { status: 500 }
    );
  }
}
