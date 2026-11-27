import { useState } from 'react';
import { HashRouter, Routes, Route, Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import Giscus from '@giscus/react';
import { getAllPosts } from './utils/loadPosts';

const posts = getAllPosts();

function Feed() {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const allTags = Array.from(new Set(posts.flatMap((p) => p.tags)));

  const visiblePosts = posts.filter((p) => {
    const matchesTag = selectedTag ? p.tags.includes(selectedTag) : true;
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.author.toLowerCase().includes(search.toLowerCase());
    return matchesTag && matchesSearch;
  });

  return (
    <div className="layout">
      <aside className="sidebar">
        <h3>Tags</h3>
        <button
          className={!selectedTag ? 'tag active' : 'tag'}
          onClick={() => setSelectedTag(null)}
        >
          #all
        </button>
        {allTags.map((tag) => (
          <button
            key={tag}
            className={selectedTag === tag ? 'tag active' : 'tag'}
            onClick={() => setSelectedTag(tag)}
          >
            #{tag}
          </button>
        ))}
      </aside>

      <main className="feed">
        <input
          type="text"
          className="search-bar"
          placeholder="Search posts or authors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {visiblePosts.map((post) => (
          <article key={post.slug} className="card">
            <div className="meta">
              <strong>@{post.author}</strong> · <span>{post.date}</span>
            </div>
            <Link to={`/post/${post.slug}`} className="post-title">
              <h2>{post.title}</h2>
            </Link>
            <div className="tags">
              {post.tags.map((t) => (
                <span key={t} className="pill">#{t}</span>
              ))}
            </div>
          </article>
        ))}
      </main>
    </div>
  );
}

function ArticlePage() {
  const { slug } = useParams();
  const post = posts.find((p) => p.slug === slug);

  if (!post) return <div className="container">Post not found.</div>;

  return (
    <div className="container article-box">
      <Link to="/" className="back-link">← Back to Feed</Link>
      <h1>{post.title}</h1>
      <p className="meta">By <strong>@{post.author}</strong> on {post.date}</p>
      <div className="markdown-body">
        <ReactMarkdown>{post.content}</ReactMarkdown>
      </div>

      <div className="comments-section">
        <Giscus
          repo="YOUR_GITHUB_USERNAME/elitedevs"
          repoId="YOUR_REPO_ID"
          category="General"
          categoryId="YOUR_CATEGORY_ID"
          mapping="pathname"
          reactionsEnabled="1"
          theme="light"
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <header className="navbar">
        <Link to="/" className="logo">ELITEDEVS</Link>
        <a
          href="https://github.com/BloxdWorld-Code/elitedevs"
          target="_blank"
          rel="noreferrer"
          className="btn-primary"
        >
          Write a Post (PR)
        </a>
      </header>
      <Routes>
        <Route path="/" element={<Feed />} />
        <Route path="/post/:slug" element={<ArticlePage />} />
      </Routes>
    </HashRouter>
  );
}
