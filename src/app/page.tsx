import Script from "next/script";
import InstagramEmbed from "@/components/InstagramEmbed";
import { instagramPosts, profile } from "@/data/posts";

export default function Home() {
  return (
    <>
      <Script src="https://www.instagram.com/embed.js" strategy="lazyOnload" />

      <div className="min-h-screen bg-white text-black font-sans">

        {/* 상단 공지 바 */}
        <div className="border-b border-gray-200 flex justify-between items-center px-6 py-2 text-xs text-gray-500 uppercase tracking-widest">
          <span>Photography · Visual Stories</span>
          <span>Instagram Portfolio</span>
        </div>

        {/* 네비게이션 */}
        <nav className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex gap-6 text-xs uppercase tracking-widest text-gray-500">
            <a href="#" className="hover:text-black transition-colors">Home</a>
            <a href="#" className="hover:text-black transition-colors">Portfolio</a>
          </div>

          <a
            href={profile.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xl font-semibold tracking-tight hover:opacity-60 transition-opacity"
          >
            {profile.username}
          </a>

          <a
            href={profile.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs uppercase tracking-widest text-gray-500 hover:text-black transition-colors"
          >
            Instagram ↗
          </a>
        </nav>

        {/* 히어로 — 첫 번째 게시물 강조 */}
        {instagramPosts.length > 0 && (
          <section className="border-b border-gray-200 grid grid-cols-1 md:grid-cols-2">
            <div className="p-10 md:p-16 flex flex-col justify-center border-b md:border-b-0 md:border-r border-gray-200">
              <p className="text-xs uppercase tracking-widest text-gray-400 mb-4">Featured</p>
              <h2 className="text-4xl md:text-5xl font-semibold leading-tight mb-6">
                Explore the<br />visual world of<br />
                <span className="italic font-normal">@{profile.username}</span>
              </h2>
              <a
                href={profile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm border border-black px-5 py-3 w-fit hover:bg-black hover:text-white transition-colors uppercase tracking-widest"
              >
                View on Instagram ↗
              </a>
            </div>
            <div className="p-6 flex items-center justify-center bg-gray-50">
              <InstagramEmbed url={instagramPosts[0]} />
            </div>
          </section>
        )}

        {/* 마키 텍스트 배너 */}
        <div className="border-b border-gray-200 overflow-hidden py-4 bg-white">
          <div className="flex whitespace-nowrap animate-marquee gap-12 text-2xl font-semibold uppercase tracking-widest text-gray-200 select-none">
            {Array(8).fill(`@${profile.username} · Photography · Visual Stories · `).map((t, i) => (
              <span key={i}>{t}</span>
            ))}
          </div>
        </div>

        {/* 게시물 그리드 */}
        <section className="border-b border-gray-200">
          <div className="px-6 py-8 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-xs uppercase tracking-widest text-gray-500">All Posts</h3>
            <span className="text-xs text-gray-400">{instagramPosts.length} posts</span>
          </div>

          {instagramPosts.length === 0 ? (
            <div className="py-32 text-center text-gray-400 text-sm">
              <p>게시물이 없습니다.</p>
              <p className="mt-2 text-xs"><code className="bg-gray-100 px-1 py-0.5 rounded">src/data/posts.ts</code>에 URL을 추가해주세요.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {instagramPosts.map((url, index) => (
                <div
                  key={index}
                  className="border-b border-r border-gray-200 p-6 flex flex-col gap-3 hover:bg-gray-50 transition-colors"
                >
                  <InstagramEmbed url={url} />
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-xs text-gray-400 uppercase tracking-widest">
                      Post {String(index + 1).padStart(2, "0")}
                    </span>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-gray-400 hover:text-black transition-colors"
                    >
                      View ↗
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 푸터 */}
        <footer className="px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-gray-200">
          <div>
            <p className="text-lg font-semibold mb-2">{profile.username}</p>
            <p className="text-xs text-gray-400 leading-relaxed">
              Visual stories through photography.<br />
              Follow on Instagram for more.
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-3">Links</p>
            <ul className="space-y-2 text-sm">
              <li>
                <a href={profile.url} target="_blank" rel="noopener noreferrer" className="hover:text-gray-500 transition-colors">
                  Instagram ↗
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-3">Portfolio</p>
            <p className="text-xs text-gray-400">© {new Date().getFullYear()} @{profile.username}</p>
          </div>
        </footer>
      </div>
    </>
  );
}
