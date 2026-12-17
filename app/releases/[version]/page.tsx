import Link from "next/link";
import { notFound } from "next/navigation";
import { getRelease, getReleases } from "@/lib/data";
import { ReleaseCard } from "@/components/ReleaseCard";

export async function generateStaticParams() {
  return (await getReleases()).map((r) => ({ version: r.version }));
}

export async function generateMetadata({ params }: PageProps<"/releases/[version]">) {
  const { version } = await params;
  return { title: `${version} · Claude Code release notes` };
}

export default async function ReleasePage({ params }: PageProps<"/releases/[version]">) {
  const { version } = await params;
  const release = await getRelease(version);
  if (!release) notFound();
  return (
    <main>
      <p className="back">
        <Link href="/">← All releases</Link>
      </p>
      <ReleaseCard release={release} heading="h1" />
    </main>
  );
}
