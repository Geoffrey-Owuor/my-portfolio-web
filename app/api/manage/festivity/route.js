import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import {
  invalidJson,
  readJson,
  requireOwner,
  serverError,
  unauthenticated,
} from "@/lib/manage/api";
import { FESTIVITY_CACHE_TAG, saveFestivity } from "@/lib/SiteSettings";
import { parseFestivity } from "@/utils/festivities";

// Body: { mode, until }, see utils/festivities.js.
export async function PUT(request) {
  const owner = await requireOwner();
  if (!owner) return unauthenticated();

  const body = await readJson(request);
  if (!body) return invalidJson();

  const setting = parseFestivity(body);
  if (!setting) {
    return NextResponse.json(
      { message: "Choose one of the listed effects and a valid end date." },
      { status: 400 },
    );
  }

  try {
    await saveFestivity(setting);
    revalidateTag(FESTIVITY_CACHE_TAG);
    return NextResponse.json({ setting });
  } catch (error) {
    console.error("Failed to save the festive effect:", error);
    return serverError("Couldn't save the festive effect. Please try again.");
  }
}
