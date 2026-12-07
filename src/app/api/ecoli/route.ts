import { NextResponse } from "next/server";
import { dbGetEquations, dbGetVoyageWorlds } from "@/db/repository";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const subject = searchParams.get("subject") || undefined;
  const q = searchParams.get("q") || undefined;

  const [equations, voyageWorlds] = await Promise.all([
    dbGetEquations(subject, q),
    dbGetVoyageWorlds(),
  ]);

  return NextResponse.json({
    brand: "Ecoli",
    version: "2.0.0",
    storage: "libsql-sqlite",
    count: equations.length,
    equations,
    voyageWorlds,
  });
}
