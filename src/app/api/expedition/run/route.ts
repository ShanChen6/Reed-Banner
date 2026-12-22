// POST /api/expedition/run `{ map, tier, main: [2 id], second: [3 id] }`: xuất quân. Khách chơi được (chế độ offline,
// không có bảng xếp hạng); hết lượt trong ngày báo `dailyLimit`.
import { NextResponse, type NextRequest } from "next/server";
import { startExpedition } from "@/server/expedition";
import { guestOf, newGuestId, readJson, serverDeps, setGuestCookie } from "@/server/http";
import { expeditionStatus } from "../status";

export async function POST(request: NextRequest) {
  const existing = await guestOf(request);
  const owner = existing ?? newGuestId();
  const result = await startExpedition(owner, await readJson(request), serverDeps());
  const response = NextResponse.json(result, { status: expeditionStatus(result), headers: { "cache-control": "no-store" } });
  if (!existing && result.ok) setGuestCookie(response, owner);
  return response;
}
