import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { createClient } from "next-sanity";
import { connection } from "next/server";
import { apiVersion, dataset, projectId } from "@/sanity/env";

/** Presentation opens the site through this route; it checks Sanity's rotating secret, then turns on draft mode. */
export async function GET(request: Request) {
  await connection();
  if (!projectId) return new Response("Draft mode needs a Sanity project", { status: 404 });
  const client = createClient({ projectId, dataset, apiVersion, useCdn: false }).withConfig({
    token: process.env.SANITY_API_READ_TOKEN,
  });
  return defineEnableDraftMode({ client }).GET(request);
}
