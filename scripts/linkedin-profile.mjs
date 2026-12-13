// Writes linkedin-profile.md: every LinkedIn profile section, ready to paste,
// generated from career.yaml. LinkedIn's API can't edit profiles, so this is the
// "copy-paste in 5 minutes" step. Run: npm run linkedin
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';

const root = new URL('..', import.meta.url);
const c = parse(readFileSync(new URL('career.yaml', root), 'utf8'));
const p = c.profile;
const owner = p.links.github.split('/').pop();

// LinkedIn's limits (characters)
const LIMITS = { headline: 220, about: 2600, description: 2000, projectName: 100 };
const issues = [];
const check = (label, text, max) => {
  if (text.length > max) issues.push(`${label}: ${text.length}/${max} characters — shorten it`);
  return `<sub>${text.length}/${max} characters</sub>`;
};
const block = (text) => '```text\n' + text.trim() + '\n```';
const years = (e) => (e.start === e.end ? `${e.start}` : `${e.start} – ${e.end === 'present' ? 'Present' : e.end}`);

const headline = c.linkedin.headline.replace(/\s+/g, ' ').trim();
const about = c.linkedin.about.trim();
const projects = c.projects.filter((x) => x.public);
const featured = projects.filter((x) => x.featured);

const out = [];
out.push('# LinkedIn profile — ready to paste', '');
out.push(`Generated from \`career.yaml\` on ${new Date().toISOString().slice(0, 10)}. Don't edit this file: edit career.yaml and it regenerates.`, '');
out.push('Open your profile → click the ✏️ next to each section → replace the text with the block below.', '');

out.push('## 1. Headline', '*Profile → ✏️ under your photo → Headline*', '', block(headline), check('Headline', headline, LIMITS.headline), '');
out.push('## 2. About', '*Profile → About → ✏️*', '', block(about), check('About', about, LIMITS.about), '');

out.push('## 3. Contact info → Website', '*Profile → ✏️ under your photo → Contact info → Add website (type: Portfolio)*', '', block(p.site_url), '');

out.push('## 4. Featured', '*Profile → Add section → Recommended → Add featured → Add a link* (one per item)', '');
out.push(`- **Portfolio**: ${p.site_url}`);
for (const f of featured) {
  const url = f.demo || (f.repo ? `https://github.com/${owner}/${f.repo}` : null);
  if (url) out.push(`- **${f.name}**: ${url}`);
}
out.push('');

out.push('## 5. Experience', '*Profile → Experience → ✏️ on each role → Description*', '');
for (const e of c.experience) {
  const desc = (e.highlights ?? []).map((h) => `• ${h}`).join('\n');
  out.push(`### ${e.role} · ${e.company} (${years(e)})`, '', block(desc || '(add highlights in career.yaml)'), check(`${e.company} description`, desc, LIMITS.description), '');
}

out.push('## 6. Projects', '*Profile → Add section → Recommended → Add projects*. Fill in name, description, skills and the link (under "Add media → Add a link").', '');
for (const x of projects) {
  const url = x.demo || (x.repo ? `https://github.com/${owner}/${x.repo}` : '');
  const desc = [x.summary, x.detail].filter(Boolean).join(' ');
  out.push(`### ${x.name}`, '', block(desc), `**Skills:** ${(x.stack ?? []).join(', ')}${url ? `  \n**Link:** ${url}` : ''}`, '');
}

out.push('## 7. Skills', '*Profile → Skills → ＋*. LinkedIn lets you pin your top 3 (marked ★). Add the rest one by one.', '');
const all = [...new Set(Object.values(c.skills).flat())];
const top = ['React', 'Node.js', 'TypeScript'];
out.push(all.map((s) => (top.includes(s) ? `★ ${s}` : s)).join(' · '), '');

out.push('## 8. Open to work → Providing services', '*Profile → Open to → Providing services*', '');
out.push(c.services.map((s) => `- ${s.title}`).join('\n'), '');
out.push('Service description:', '', block(`I build ${c.services.map((s) => s.title.toLowerCase()).join(', ')}. See my work at ${p.site_url}`), '');

if (issues.length) out.splice(3, 0, `> ⚠️ **Over LinkedIn's limits:** ${issues.join('; ')}`, '');

writeFileSync(new URL('linkedin-profile.md', root), out.join('\n'));
console.log(`linkedin-profile.md written${issues.length ? ` with ${issues.length} limit warning(s)` : ''}`);
if (issues.length) process.exitCode = 1;
