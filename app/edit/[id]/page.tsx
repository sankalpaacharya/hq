import { supabase } from "@/lib/supabase";
import { notFound } from "next/navigation";
import { EditPageClient } from "./edit-page-client";

type EditPageProps = {
    params: Promise<{ id: string }>;
};

export default async function EditPage({ params }: EditPageProps) {
    const { id } = await params;

    const { data, error } = await supabase
        .from("components")
        .select("id, source, created_at, updated_at")
        .eq("id", id)
        .single();

    if (error || !data) {
        notFound();
    }

    return <EditPageClient id={data.id} initialSource={data.source} />;
}
