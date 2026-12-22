// POST /api/tam-tuong-ky/ranked/buy {requestId}: mua một bó nguyên tố (giá tăng dần theo ttkShopPrice, không giới hạn số bó).

import { NextResponse, type NextRequest } from "next/server";
import { buyTamTuongKyBundle } from "@/server/tamTuongKy";
import { guestOf, readJson, respondTamTuongKy, sameOrigin, tamTuongKyDeps } from "@/server/http";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "badRequest" }, { status: 400 });
  const body = (await readJson(request)) as { requestId?: unknown } | null;
  return respondTamTuongKy(await buyTamTuongKyBundle(tamTuongKyDeps(), await guestOf(request), body?.requestId));
}
