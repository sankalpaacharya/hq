import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
    const { id } = await context.params;

    const { data, error } = await supabase
        .from("components")
        .select("id, source, created_at, updated_at")
        .eq("id", id)
        .single();

    if (error || !data) {
        return NextResponse.json(
            { error: "Component not found" },
            { status: 404 },
        );
    }

    return NextResponse.json(data);
}

export async function PUT(request: Request, context: RouteContext) {
    const { id } = await context.params;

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
            .update({ source, updated_at: new Date().toISOString() })
            .eq("id", id)
            .select("id, source, created_at, updated_at")
            .single();

        if (error || !data) {
            return NextResponse.json(
                { error: "Component not found" },
                { status: 404 },
            );
        }

        return NextResponse.json(data);
    } catch {
        return NextResponse.json(
            { error: "Invalid request body" },
            { status: 400 },
        );
    }
}
