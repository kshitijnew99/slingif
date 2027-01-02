import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { deletePublishedDemo } from "@/lib/demos-db";
import { isValidDemoSlug } from "@/lib/demoTypes";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const { slug } = await context.params;
  if (!isValidDemoSlug(slug)) {
    return NextResponse.json({ error: "Invalid demo slug" }, { status: 400 });
  }

  try {
    const deleted = await deletePublishedDemo(userId, slug);
    if (!deleted) {
      return NextResponse.json({ error: "Demo not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, slug });
  } catch {
    return NextResponse.json({ error: "Could not unpublish demo" }, { status: 500 });
  }
}
