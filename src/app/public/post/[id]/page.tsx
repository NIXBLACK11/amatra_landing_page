"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useTheme } from "@/context/ThemeContext"
import PageLayout from "@/components/ui/PageLayout"
import PostCard from "@/components/App/PostCard"
import type { OutfitComponent } from "@/types/post"
import { ArrowLeft, ShoppingBag, User } from "lucide-react"

const API_BASE = 'https://api.amatra.co'
const SITE_URL = 'https://amatra.co'

// Mirrors the app's product slots (products.tsx)
const SLOT_LABELS: Record<string, string> = {
  model: 'Full Look',
  head: 'Headwear',
  chest1: 'Top',
  chest2: 'Outerwear',
  legs: 'Bottoms',
  foot: 'Footwear',
}
const SLOT_ORDER = ['model', 'head', 'chest1', 'chest2', 'legs', 'foot']

interface ApiOutfitComponent {
  id: string
  assetId: string
  url: string
  productName: string
  productURL: string
}

interface Outfit {
  id: string
  name: string
  assetId: string
  imageUrl: string
  createdAt: string
  usedInPost: boolean
  components: Record<string, ApiOutfitComponent>
}

interface PostUser {
  id: string
  username: string
  profilePictureUrl?: string
}

interface PublicPost {
  id: string
  userId: string
  outfitId: string
  text: string
  tags: string[] | null
  createdAt: string
  updatedAt: string
  outfit: Outfit
  user: PostUser
  liked: boolean
  likeCount: number
  commentCount: number
  bookmarked: boolean
  isCurrentUser: boolean
  isFollowing: boolean
  isFollowedBy: boolean
}

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 7) return `${d}d ago`
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function PublicPostPage() {
  const { colors } = useTheme()
  const params = useParams()
  const router = useRouter()
  const [post, setPost] = useState<PublicPost | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const postId = params.id as string
        const response = await fetch(`${API_BASE}/public/post/${postId}`)
        if (!response.ok) throw new Error('Post not found')
        const data = await response.json()
        setPost(data.data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load post')
      } finally {
        setLoading(false)
      }
    }
    if (params.id) fetchPost()
  }, [params.id])

  if (loading) {
    return (
      <PageLayout>
        <div className="mx-auto w-full max-w-[470px] px-4 py-8 animate-pulse">
          <div className="mb-6 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full" style={{ backgroundColor: colors.lightBackground }} />
            <div className="h-3 w-32 rounded" style={{ backgroundColor: colors.lightBackground }} />
          </div>
          <div className="mb-4 w-full rounded-2xl" style={{ aspectRatio: '3/4', backgroundColor: colors.lightBackground }} />
          <div className="mb-2 h-3 w-3/4 rounded" style={{ backgroundColor: colors.lightBackground }} />
          <div className="h-3 w-1/2 rounded" style={{ backgroundColor: colors.lightBackground }} />
        </div>
      </PageLayout>
    )
  }

  if (error || !post) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-24 text-center">
          <h1 className="mb-3 text-2xl font-bold" style={{ color: colors.text }}>
            Post Not Found
          </h1>
          <p className="mb-6" style={{ color: colors.hoverText }}>
            The post you&apos;re looking for doesn&apos;t exist or has been removed.
          </p>
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 font-semibold transition-transform hover:scale-105"
            style={{ backgroundColor: colors.brand, color: '#000000' }}
          >
            <ArrowLeft size={16} />
            Back to Amatra
          </button>
        </div>
      </PageLayout>
    )
  }

  const components: OutfitComponent[] = Object.entries(post.outfit.components ?? {}).map(
    ([category, c]) => ({
      imageUrl: c.url,
      productName: c.productName,
      category,
    }),
  )

  // Match the app: show every slot that has a product name, in slot order.
  const products = SLOT_ORDER
    .map((slot) => ({ slot, c: post.outfit.components?.[slot] }))
    .filter((x): x is { slot: string; c: ApiOutfitComponent } => !!x.c?.productName)

  const pageUrl = `${SITE_URL}/public/post/${post.id}`

  return (
    <PageLayout>
      <div className="mx-auto w-full max-w-[470px] px-0 sm:px-4 py-4 sm:py-8">
        {/* Back button */}
        <button
          onClick={() => router.push('/')}
          className="mx-3 mb-3 flex items-center gap-2 text-sm transition-opacity hover:opacity-70"
          style={{ color: colors.hoverText }}
        >
          <ArrowLeft size={18} />
          Amatra
        </button>

        {/* App-accurate post card */}
        <div
          className="overflow-hidden sm:rounded-2xl sm:border"
          style={{ borderColor: colors.lightBackground }}
        >
          <PostCard
            username={post.user.username}
            outfitName={post.outfit.name || 'Outfit'}
            userImage={post.user.profilePictureUrl || ''}
            postImage={post.outfit.imageUrl}
            caption={post.text || ''}
            initialLikes={post.likeCount}
            initialComments={post.commentCount}
            timeAgo={formatRelativeTime(post.createdAt)}
            components={components}
            isCurrentUser={post.isCurrentUser}
            shareUrl={pageUrl}
          />
        </div>

        {/* Products — mirrors the app's Products screen; supports multiple pieces */}
        {products.length > 0 && (
          <div className="mt-6 px-3">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: colors.hoverText }}>
                Products
              </h2>
              <span className="text-[11px]" style={{ color: colors.hoverText }}>
                {products.length} {products.length === 1 ? 'piece' : 'pieces'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {products.map(({ slot, c }) => (
                <div
                  key={c.id}
                  className="flex flex-col overflow-hidden rounded-2xl border"
                  style={{ borderColor: colors.lightBackground, backgroundColor: colors.background }}
                >
                  <div className="w-full overflow-hidden" style={{ aspectRatio: '1 / 1', backgroundColor: colors.lightBackground }}>
                    {c.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.url} alt={c.productName} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <User size={22} style={{ color: colors.icon }} />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-1 p-2.5">
                    <p className="text-[9px] font-bold uppercase tracking-wider" style={{ color: colors.hoverText }}>
                      {SLOT_LABELS[slot] ?? slot}
                    </p>
                    <p className="text-[13px] font-semibold leading-snug" style={{ color: colors.text }} title={c.productName}>
                      {c.productName || 'Unnamed piece'}
                    </p>
                    <div className="mt-auto pt-2">
                      {c.productURL ? (
                        <a
                          href={c.productURL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition-transform hover:scale-[1.03]"
                          style={{ backgroundColor: colors.text, color: colors.background }}
                        >
                          <ShoppingBag size={12} /> Shop
                        </a>
                      ) : (
                        <span className="text-[10px] italic" style={{ color: colors.hoverText }}>
                          No product link
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Download CTA */}
        <div className="mt-8 flex flex-col items-center gap-3 px-3 pb-4 text-center">
          <p className="text-sm" style={{ color: colors.hoverText }}>
            Create and share your own AI outfits on Amatra.
          </p>
          <a href="https://apps.apple.com/us/app/amatra-ai-outfit-tryon/id6775157871" target="_blank" rel="noopener noreferrer" className="transition-transform hover:scale-105">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/download/appStore.png" alt="Download on the App Store" className="h-12 w-auto" />
          </a>
        </div>
      </div>
    </PageLayout>
  )
}
