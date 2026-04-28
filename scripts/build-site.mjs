import fs from 'node:fs/promises';
import path from 'node:path';
import { marked } from 'marked';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const siteDir = path.join(rootDir, 'site');
const presentationDir = path.join(rootDir, 'presentation');

const roleOrder = [
  'product-owner',
  'backend-developer',
  'frontend-developer',
  'qa-engineer',
  'devops-engineer',
  'business-analyst'
];

const roleLabels = {
  'product-owner': 'Product Owner',
  'backend-developer': 'Backend Developer',
  'frontend-developer': 'Frontend Developer',
  'qa-engineer': 'QA Engineer',
  'devops-engineer': 'DevOps Engineer',
  'business-analyst': 'Business Analyst'
};

const phaseDefinitions = [
  {
    slug: 'phase-1-discovery-planning',
    path: 'phases/phase-1-discovery-planning.md',
    number: 1,
    title: 'Discovery and Planning',
    duration: '1.5 hours',
    accent: 'Map the sprint, lock scope, and establish the repo handover.'
  },
  {
    slug: 'phase-2-sprint-1-build',
    path: 'phases/phase-2-sprint-1-build.md',
    number: 2,
    title: 'Sprint 1 Build',
    duration: '3 hours',
    accent: 'Ship the core reporting and events flows in parallel.'
  },
  {
    slug: 'phase-3-sprint-2-integration',
    path: 'phases/phase-3-sprint-2-integration.md',
    number: 3,
    title: 'Sprint 2 Integration',
    duration: '2 hours',
    accent: 'Connect the pieces, close bugs, and push toward deployable quality.'
  },
  {
    slug: 'phase-4-deploy-demo',
    path: 'phases/phase-4-deploy-demo.md',
    number: 4,
    title: 'Ship and Demo',
    duration: '1.5 hours',
    accent: 'Deploy, smoke test, rehearse, and show the result.'
  },
  {
    slug: 'phase-5-agentic-workflows',
    path: 'phases/phase-5-agentic-workflows.md',
    number: 5,
    title: 'Agentic Workflows',
    duration: '1.5 hours',
    accent: 'Turn the repo into an AI-assisted system that keeps itself healthy.'
  }
];

const staticDocuments = [
  {
    slug: 'challenge-overview',
    path: 'README.md',
    title: 'Challenge Overview',
    category: 'guide',
    order: 0,
    audience: ['All Teams'],
    summary: 'The full challenge brief, role map, and sprint structure.'
  },
  {
    slug: 'getting-started',
    path: 'getting-started.md',
    title: 'Getting Started',
    category: 'guide',
    order: 1,
    audience: ['All Teams'],
    summary: 'Environment setup, clean-start scripts, and shared instruction guidance.'
  },
  {
    slug: 'stakeholder-brief',
    path: 'challenge/docs/stakeholder-brief.md',
    title: 'Stakeholder Brief',
    category: 'guide',
    order: 2,
    audience: ['Product', 'Engineering', 'QA'],
    summary: 'The client mandate, constraints, and success criteria for CityPulse.'
  },
  {
    slug: 'user-story-template',
    path: 'challenge/templates/user-story-issue.md',
    title: 'User Story Issue Template',
    category: 'template',
    order: 3,
    audience: ['Product Owner', 'Business Analyst'],
    summary: 'The issue template for turning backlog items into GitHub Issues.'
  },
  {
    slug: 'bug-report-template',
    path: 'challenge/templates/bug-report-issue.md',
    title: 'Bug Report Template',
    category: 'template',
    order: 4,
    audience: ['QA Engineer', 'Product Owner'],
    summary: 'The bug-report template used during the integration and demo phases.'
  }
];

function titleFromHeading(markdown, fallback) {
  const match = markdown.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function summaryFromMarkdown(markdown, fallback) {
  const lines = markdown
    .split('\n')
    .map((line) => line.trim())
    .filter(
      (line) =>
        line &&
        !line.startsWith('#') &&
        !line.startsWith('[') &&
        !line.startsWith('|') &&
        !line.startsWith('>') &&
        !/^\*\*(Time|Duration|Difficulty|Focus):/i.test(line)
    );

  return lines[0]
    ? lines[0]
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/\*\*/g, '')
        .replace(/`([^`]+)`/g, '$1')
    : fallback;
}

function extractFocus(markdown) {
  const match = markdown.match(/\*\*Focus:\*\*\s*(.+)/);
  return match ? match[1].trim() : '';
}

function buildRoleDocument(phase, roleSlug, markdown) {
  return {
    slug: `${phase.slug}-${roleSlug}`,
    path: `phases/${phase.slug}/${roleSlug}.md`,
    title: roleLabels[roleSlug],
    category: 'role',
    phase: phase.slug,
    phaseNumber: phase.number,
    phaseTitle: phase.title,
    role: roleSlug,
    audience: [roleLabels[roleSlug]],
    order: phase.number * 10 + roleOrder.indexOf(roleSlug),
    summary: summaryFromMarkdown(markdown, `${roleLabels[roleSlug]} deliverables for ${phase.title}.`)
  };
}

async function readMarkdown(relativePath) {
  const absolutePath = path.join(rootDir, relativePath);
  return fs.readFile(absolutePath, 'utf8');
}

async function collectDocuments() {
  const documents = [];

  for (const document of staticDocuments) {
    const markdown = await readMarkdown(document.path);
    documents.push({
      ...document,
      markdown,
      title: titleFromHeading(markdown, document.title)
    });
  }

  for (const phase of phaseDefinitions) {
    const phaseMarkdown = await readMarkdown(phase.path);
    documents.push({
      slug: phase.slug,
      path: phase.path,
      title: titleFromHeading(phaseMarkdown, `Phase ${phase.number}: ${phase.title}`),
      category: 'phase',
      phase: phase.slug,
      phaseNumber: phase.number,
      phaseTitle: phase.title,
      duration: phase.duration,
      accent: phase.accent,
      audience: ['All Roles'],
      order: 100 + phase.number,
      summary: extractFocus(phaseMarkdown) || summaryFromMarkdown(phaseMarkdown, phase.accent),
      markdown: phaseMarkdown
    });

    for (const roleSlug of roleOrder) {
      const rolePath = `phases/${phase.slug}/${roleSlug}.md`;
      const roleMarkdown = await readMarkdown(rolePath);
      const roleDocument = buildRoleDocument(phase, roleSlug, roleMarkdown);
      documents.push({
        ...roleDocument,
        title: titleFromHeading(roleMarkdown, `${phase.title} - ${roleLabels[roleSlug]}`),
        markdown: roleMarkdown
      });
    }
  }

  return documents.sort((left, right) => left.order - right.order || left.title.localeCompare(right.title));
}

function toAppHref(href, linkMap) {
  if (!href) {
    return href;
  }

  if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('#')) {
    return href;
  }

  const [rawPath] = href.split('#');
  const normalized = path.posix.normalize(rawPath.replace(/^\.\//, ''));
  const slug = linkMap.get(normalized);

  if (!slug) {
    return href;
  }

  return `#${slug}`;
}

function rewriteInternalLinks(markdown, sourcePath, linkMap) {
  const sourceDirectory = path.posix.dirname(sourcePath);

  return markdown.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, text, href) => {
    if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('#')) {
      return match;
    }

    const [rawPath] = href.split('#');
    const normalized = path.posix.normalize(path.posix.join(sourceDirectory, rawPath));
    const nextHref = toAppHref(normalized, linkMap);

    return nextHref === href ? match : `[${text}](${nextHref})`;
  });
}

function renderDocument(document, linkMap) {
  const preparedMarkdown = rewriteInternalLinks(document.markdown, document.path, linkMap);

  return marked.parse(preparedMarkdown, {
    gfm: true,
    breaks: false
  });
}

async function copyStaticAsset(fileName) {
  await fs.copyFile(path.join(siteDir, fileName), path.join(distDir, fileName));
}

async function copyDirectory(source, destination) {
  await fs.mkdir(destination, { recursive: true });
  const entries = await fs.readdir(source, { withFileTypes: true });

  await Promise.all(
    entries.map((entry) => {
      const sourcePath = path.join(source, entry.name);
      const destinationPath = path.join(destination, entry.name);

      return entry.isDirectory()
        ? copyDirectory(sourcePath, destinationPath)
        : fs.copyFile(sourcePath, destinationPath);
    })
  );
}

async function buildSite() {
  const documents = await collectDocuments();
  const linkMap = new Map(documents.map((document) => [document.path, document.slug]));
  const renderedDocuments = documents.map((document) => ({
    ...document,
    html: renderDocument(document, linkMap)
  }));

  const phaseCards = phaseDefinitions.map((phase) => {
    const overview = renderedDocuments.find((document) => document.slug === phase.slug);
    const roles = renderedDocuments
      .filter((document) => document.category === 'role' && document.phase === phase.slug)
      .map((document) => ({
        slug: document.slug,
        role: document.role,
        title: roleLabels[document.role],
        summary: document.summary
      }));

    return {
      ...phase,
      summary: overview?.summary || phase.accent,
      roles
    };
  });

  const payload = {
    meta: {
      title: 'Cross-Functional Team Sprint',
      subtitle: 'A GitHub Copilot challenge for teams building CityPulse end to end.',
      duration: '8-10 hours',
      teamSize: '4-6 roles',
      phases: phaseDefinitions.length,
      documents: renderedDocuments.length,
      optionalRole: 'Business Analyst',
      challenge: 'CityPulse'
    },
    roles: roleOrder.map((role) => ({ slug: role, title: roleLabels[role] })),
    phases: phaseCards,
    documents: renderedDocuments.map((document) => ({
      slug: document.slug,
      path: document.path,
      title: document.title,
      category: document.category,
      phase: document.phase || null,
      phaseNumber: document.phaseNumber || null,
      phaseTitle: document.phaseTitle || null,
      duration: document.duration || null,
      accent: document.accent || null,
      role: document.role || null,
      audience: document.audience,
      summary: document.summary,
      html: document.html
    }))
  };

  await fs.rm(distDir, { recursive: true, force: true });
  await fs.mkdir(distDir, { recursive: true });

  await Promise.all([
    copyStaticAsset('index.html'),
    copyStaticAsset('app.js'),
    copyStaticAsset('styles.css'),
    copyStaticAsset('favicon.svg')
  ]);

  await fs.writeFile(path.join(distDir, 'content.json'), JSON.stringify(payload, null, 2));
  await copyDirectory(presentationDir, path.join(distDir, 'presentation'));
}

await buildSite();