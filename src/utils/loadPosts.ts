export interface Post {
  slug: string;
  title: string;
  author: string;
  date: string;
  tags: string[];
  content: string;
}

const markdownFiles = import.meta.glob('../posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export function getAllPosts(): Post[] {
  return Object.entries(markdownFiles)
    .map(([path, raw]) => {
      const slug = path.split('/').pop()?.replace('.md', '') || '';
      const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);

      const meta: Record<string, string> = {};
      let content = raw;

      if (match) {
        const frontmatter = match[1];
        content = match[2];

        frontmatter.split(/\r?\n/).forEach((line: string) => {
          const [key, ...rest] = line.split(':');
          if (key && rest.length) {
            meta[key.trim()] = rest.join(':').trim();
          }
        });
      }

      return {
        slug,
        title: meta.title || 'Untitled Post',
        author: meta.author || 'EliteDev',
        date: meta.date || '2026-11-26',
        tags: meta.tags ? meta.tags.split(',').map((t) => t.trim()) : [],
        content,
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
