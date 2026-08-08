import type { Metadata } from "next";
import { SITE_URL, SOCIAL_IMAGE_URL, socialImage } from "@/lib/metadata";

const API_BASE = "https://api.amatra.co";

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
    const image = data?.outfit?.imageUrl || SOCIAL_IMAGE_URL;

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
        images: [socialImage],
      },
      twitter: {
        card: "summary_large_image",
        title: "AI Outfit Try-On | Amatra",
        description:
          "View this AI-composed outfit on Amatra — the AI outfit try-on app.",
        images: [SOCIAL_IMAGE_URL],
      },
    };
  }
}

export default function PostLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
