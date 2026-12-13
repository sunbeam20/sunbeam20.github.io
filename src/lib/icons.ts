// Brand icons for the toolbox and the skills marquee, from the simple-icons package
// (bundled at build time, no external requests). Unknown skills fall back to a code glyph.
import * as si from 'simple-icons';

type Icon = { path: string; hex: string };
const pick = (slug: string): Icon | undefined => {
  const icon = (si as Record<string, any>)['si' + slug[0].toUpperCase() + slug.slice(1)];
  return icon ? { path: icon.path, hex: icon.hex } : undefined;
};

const slugs: Record<string, string> = {
  TypeScript: 'typescript', JavaScript: 'javascript', React: 'react', 'Next.js': 'nextdotjs', 'Vue 3': 'vuedotjs',
  'Tailwind CSS': 'tailwindcss', 'Redux Toolkit': 'redux', 'Node.js': 'nodedotjs', Express: 'express', Laravel: 'laravel',
  PHP: 'php', Prisma: 'prisma', 'REST APIs': 'openapiinitiative', 'JWT auth': 'jsonwebtokens', PostgreSQL: 'postgresql',
  MySQL: 'mysql', MongoDB: 'mongodb', Python: 'python', Selenium: 'selenium', 'Google Apps Script': 'googleappsscript',
  Zapier: 'zapier', Java: 'openjdk', 'C++': 'cplusplus', Git: 'git', Vercel: 'vercel', Vite: 'vite', Dialogflow: 'dialogflow',
};

// simple-icons has no Oracle mark: a plain rounded ring in Oracle red
const custom: Record<string, Icon> = {
  Oracle: { hex: 'F80000', path: 'M7.08 6.25A5.75 5.75 0 0 0 7.08 17.75h9.84a5.75 5.75 0 0 0 0-11.5Zm.2 2.2h9.44a3.55 3.55 0 0 1 0 7.1H7.28a3.55 3.55 0 0 1 0-7.1Z' },
};
const fallback: Icon = { hex: '94A3B8', path: 'M8.7 16.3 4.4 12l4.3-4.3L7.3 6.3 1.6 12l5.7 5.7Zm6.6 0 4.3-4.3-4.3-4.3 1.4-1.4 5.7 5.7-5.7 5.7Z' };

export function iconFor(name: string): Icon & { dark: boolean } {
  const icon = custom[name] ?? (slugs[name] ? pick(slugs[name]) : undefined) ?? fallback;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(icon.hex.slice(i, i + 2), 16));
  // near-black marks (Next.js, Express, Vercel…) would vanish on the dark theme: they use the text colour instead
  return { ...icon, dark: Math.max(r, g, b) < 80 };
}
