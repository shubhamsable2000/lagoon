import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const body = await req.json();
  const {
    userId,
    email,
    name,
    countryOfOrigin,
    visaStatus,
  }: {
    userId?: string;
    email?: string;
    name?: string;
    countryOfOrigin?: string;
    visaStatus?: string;
  } = body;

  if (!userId || !countryOfOrigin || !visaStatus) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const supabase = createAdminClient();

  const { error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: userId,
        email: email || "",
        name: name || "User",
        country_of_origin: countryOfOrigin,
        visa_status: visaStatus,
        is_onboarded: true,
      },
      { onConflict: "id" }
    );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
