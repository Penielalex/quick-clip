import { NextRequest, NextResponse } from "next/server";
import { getOrCreateRoom, updateRoom } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ room: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { room } = await context.params;

  if (!room?.trim()) {
    return NextResponse.json(
      { error: "Room name is required." },
      { status: 400 },
    );
  }

  const data = getOrCreateRoom(room);
  return NextResponse.json(data);
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { room } = await context.params;

  if (!room?.trim()) {
    return NextResponse.json(
      { error: "Room name is required." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 },
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    typeof (body as { text?: unknown }).text !== "string"
  ) {
    return NextResponse.json(
      { error: "Body must include a string `text` field." },
      { status: 400 },
    );
  }

  const data = updateRoom(room, (body as { text: string }).text);
  return NextResponse.json(data);
}
