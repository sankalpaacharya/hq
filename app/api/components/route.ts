import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const source = body.source;

        if (!source || typeof source !== "string") {
            return NextResponse.json(
                { error: "source is required and must be a string" },
                { status: 400 },
            );
        }

        const { data, error } = await supabase
            .from("components")
            .insert({ source })
            .select("id, source, created_at, updated_at")
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data, { status: 201 });
    } catch {
        return NextResponse.json(
            { error: "Invalid request body" },
            { status: 400 },
        );
    }
}
