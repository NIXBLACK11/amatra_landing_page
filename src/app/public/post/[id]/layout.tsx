import type { Metadata } from "next";

const API_BASE = "https://api.amatra.co";
const SITE_URL = "https://amatra.co";
const FALLBACK_IMAGE = `${SITE_URL}/main_logo.png`;

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const pageUrl = `${SITE_URL}/public/post/${id}`;

  try {
    const res = await fetch(`${API_BASE}/public/post/${id}`, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error("not found");

    const { data } = await res.json();
    const username = data?.user?.username ?? "someone";
    const title = data?.outfit?.name || "Outfit on Amatra";
    const description = data?.text
      ? `${data.text} — shared on Amatra by @${username}`
      : `An AI-composed outfit by @${username} on Amatra.`;
    const image = data?.outfit?.imageUrl || FALLBACK_IMAGE;

    return {
      metadataBase: new URL(SITE_URL),
      title: `${title} | Amatra`,
      description,
      alternates: { canonical: pageUrl },
      openGraph: {
        title: `${title} | Amatra`,
        description,
        url: pageUrl,
        siteName: "Amatra",
        type: "article",
        images: [
          {
            url: image,
            secureUrl: image,
            width: 1200,
            height: 1200,
            alt: title,
            type: "image/jpeg",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | Amatra`,
        description,
        images: [image],
      },
    };
  } catch {
    return {
      metadataBase: new URL(SITE_URL),
      title: "AI Outfit Try-On | Amatra",
      description:
        "View this AI-composed outfit on Amatra — the AI outfit try-on app where you build a virtual wardrobe and share fashion looks.",
      alternates: { canonical: pageUrl },
      openGraph: {
        title: "AI Outfit Try-On | Amatra",
        description:
          "View this AI-composed outfit on Amatra — the AI outfit try-on app where you build a virtual wardrobe and share fashion looks.",
        url: pageUrl,
        siteName: "Amatra",
        type: "article",
        images: [{ url: FALLBACK_IMAGE, secureUrl: FALLBACK_IMAGE, width: 1200, height: 1200, alt: "Amatra" }],
      },
      twitter: {
        card: "summary_large_image",
        title: "AI Outfit Try-On | Amatra",
        description:
          "View this AI-composed outfit on Amatra — the AI outfit try-on app.",
        images: [FALLBACK_IMAGE],
      },
    };
  }
}

export default function PostLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
