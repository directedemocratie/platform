import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

interface CodeConfig {
  id: string; // Identifiant LEGITEXT utilisé dans le dépôt GitHub
  slug: string;
  name: string;
  description: string;
  icon: string;
}

const CODES_TO_SYNC: CodeConfig[] = [
  {
    id: 'LEGITEXT000006071194',
    slug: 'constitution',
    name: 'Constitution',
    description: 'Texte fondamental de la Ve République, base de toutes les lois françaises.',
    icon: '📜'
  },
  {
    id: 'LEGITEXT000006070721',
    slug: 'code-civil',
    name: 'Code Civil',
    description: 'Le code civil français régit le droit privé français.',
    icon: '⚖️'
  },
  {
    id: 'LEGITEXT000006070719',
    slug: 'code-penal',
    name: 'Code Pénal',
    description: 'Le code pénal français définit les infractions et les peines applicables.',
    icon: '🔒'
  },
  {
    id: 'LEGITEXT000006072050',
    slug: 'code-travail',
    name: 'Code du travail',
    description: 'Le Code du travail régit les relations de travail en France.',
    icon: '💼'
  }
];

function inferSectionType(name: string): string {
  const nameUpper = name.toUpperCase().trim();
  if (nameUpper.startsWith('LIVRE')) return 'LIVRE';
  if (nameUpper.startsWith('TITRE')) return 'TITRE';
  if (nameUpper.startsWith('CHAPITRE')) return 'CHAPITRE';
  if (nameUpper.startsWith('SECTION')) return 'SECTION';
  if (nameUpper.startsWith('SOUS-SECTION')) return 'SOUS-SECTION';
  if (nameUpper.startsWith('PARAGRAPHE')) return 'PARAGRAPHE';
  return 'SECTION';
}

function sectionKey(parentId: string | null, type: string, name: string): string {
  return `${parentId ?? ''}|${type}|${name}`;
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

interface ParsedArticle {
  number: string;
  content: string;
  sectionId: string | null;
  order: number;
}

interface SectionStackElement {
  id: string;
  level: number;
}

async function syncCode(config: CodeConfig, dryRun: boolean) {
  const startedAt = Date.now();
  console.log(`\n=== Début de la synchronisation : ${config.name} (${config.id}) ===`);

  // 1. Télécharger le fichier de loi depuis GitHub avant d'ouvrir des requêtes DB inutiles
  const url = `https://raw.githubusercontent.com/legalize-dev/legalize-fr/main/fr/${config.id}.md`;
  console.log(`Téléchargement de ${url}...`);

  let content: string;
  try {
    const response = await axios.get(url, { responseType: 'text', timeout: 60_000 });
    content = response.data;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Erreur lors du téléchargement de ${config.name} :`, message);
    return;
  }

  // 2. Créer ou récupérer le Code
  const code = dryRun
    ? await prisma.code.findUnique({ where: { slug: config.slug } })
    : await prisma.code.upsert({
        where: { slug: config.slug },
        update: {
          name: config.name,
          description: config.description,
          icon: config.icon,
        },
        create: {
          slug: config.slug,
          name: config.name,
          description: config.description,
          icon: config.icon,
        },
      });

  if (!code) {
    console.log(`[dry-run] Code ${config.slug} absent en base.`);
    return;
  }

  // 3. Précharger toutes les sections existantes en une seule requête
  const existingSections = await prisma.section.findMany({
    where: { codeId: code.id },
    select: { id: true, name: true, type: true, parentId: true },
  });
  const sectionCache = new Map<string, string>();
  for (const s of existingSections) {
    sectionCache.set(sectionKey(s.parentId, s.type, s.name), s.id);
  }

  let sectionsCreated = 0;

  async function resolveSectionId(
    name: string,
    type: string,
    parentId: string | null
  ): Promise<string | null> {
    const key = sectionKey(parentId, type, name);
    const cached = sectionCache.get(key);
    if (cached) return cached;

    if (dryRun) {
      const tempId = `dry-run-${sectionsCreated}`;
      sectionCache.set(key, tempId);
      sectionsCreated++;
      return tempId;
    }

    const created = await prisma.section.create({
      data: {
        codeId: code!.id,
        name,
        type,
        parentId,
      },
      select: { id: true },
    });
    sectionCache.set(key, created.id);
    sectionsCreated++;
    return created.id;
  }

  // 4. Retirer le frontmatter YAML et parser tout en mémoire
  let body = content;
  const frontmatterMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (frontmatterMatch) {
    body = content.substring(frontmatterMatch[0].length);
  }

  const lines = body.split('\n');
  const sectionStack: SectionStackElement[] = [];
  const sectionRegex = /^(#{2,4})\s+(.*)$/;
  const articleRegex = /^#####\s+Article\s+(.*)$/;

  const parsedMap = new Map<string, ParsedArticle>();
  let currentArticle: { number: string; lines: string[] } | null = null;
  let articleOrder = 0;

  const commitCurrentArticle = () => {
    if (!currentArticle) return;
    const number = currentArticle.number.trim();
    const contentText = currentArticle.lines.join('\n').trim();
    const activeSectionId =
      sectionStack.length > 0 ? sectionStack[sectionStack.length - 1].id : null;

    const existing = parsedMap.get(number);
    parsedMap.set(number, {
      number,
      content: contentText,
      sectionId: activeSectionId,
      order: existing ? existing.order : articleOrder++,
    });
    currentArticle = null;
  };

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (trimmedLine === '' && !currentArticle) continue;

    const articleMatch = line.match(articleRegex);
    if (articleMatch) {
      commitCurrentArticle();
      currentArticle = {
        number: `Article ${articleMatch[1].trim()}`,
        lines: [],
      };
      continue;
    }

    const sectionMatch = line.match(sectionRegex);
    if (sectionMatch) {
      commitCurrentArticle();
      const level = sectionMatch[1].length;
      const name = sectionMatch[2].trim();
      const type = inferSectionType(name);

      while (sectionStack.length > 0 && sectionStack[sectionStack.length - 1].level >= level) {
        sectionStack.pop();
      }

      const parentId = sectionStack.length > 0 ? sectionStack[sectionStack.length - 1].id : null;
      const sectionId = await resolveSectionId(name, type, parentId);
      if (sectionId) {
        sectionStack.push({ id: sectionId, level });
      }
      continue;
    }

    if (currentArticle) {
      currentArticle.lines.push(line);
    }
  }
  commitCurrentArticle();

  // 5. Précharger tous les articles existants en une seule requête
  const existingArticles = await prisma.article.findMany({
    where: { codeId: code.id },
    select: {
      id: true,
      number: true,
      title: true,
      content: true,
      sectionId: true,
      order: true,
    },
  });
  const existingMap = new Map(existingArticles.map((a) => [a.number, a]));

  // 6. Calculer le diff strict en mémoire
  const toCreate: Array<{
    number: string;
    title: string;
    content: string;
    codeId: string;
    sectionId: string | null;
    order: number;
  }> = [];

  const toUpdate: Array<{
    id: string;
    title: string;
    content: string;
    sectionId: string | null;
    order: number;
  }> = [];

  let unchangedCount = 0;

  for (const parsed of parsedMap.values()) {
    const existing = existingMap.get(parsed.number);
    if (!existing) {
      toCreate.push({
        number: parsed.number,
        title: parsed.number,
        content: parsed.content,
        codeId: code.id,
        sectionId: parsed.sectionId,
        order: parsed.order,
      });
      continue;
    }

    // On ne met pas à jour uniquement pour un décalage de numéro d'ordre
    // (évite les écritures massives inutiles sur Neon et préserve updatedAt)
    const hasChanged =
      existing.content !== parsed.content ||
      existing.title !== parsed.number ||
      existing.sectionId !== parsed.sectionId;

    if (hasChanged) {
      toUpdate.push({
        id: existing.id,
        title: parsed.number,
        content: parsed.content,
        sectionId: parsed.sectionId,
        order: parsed.order,
      });
    } else {
      unchangedCount++;
    }
  }

  console.log(
    `Diff ${config.name} : ${parsedMap.size} parsés | ${toCreate.length} nouveaux | ${toUpdate.length} modifiés | ${unchangedCount} inchangés | ${sectionsCreated} nouvelles sections`
  );

  // 7. Appliquer uniquement les créations et modifications par lots
  if (!dryRun) {
    if (toCreate.length > 0) {
      for (const batch of chunkArray(toCreate, 500)) {
        await prisma.article.createMany({
          data: batch,
          skipDuplicates: true,
        });
      }
      console.log(`-> ${toCreate.length} articles créés.`);
    }

    if (toUpdate.length > 0) {
      const updateChunks = chunkArray(toUpdate, 25);
      let updatedDone = 0;
      for (const batch of updateChunks) {
        await Promise.all(
          batch.map((item) =>
            prisma.article.update({
              where: { id: item.id },
              data: {
                title: item.title,
                content: item.content,
                sectionId: item.sectionId,
                order: item.order,
              },
            })
          )
        );
        updatedDone += batch.length;
      }
      console.log(`-> ${updatedDone} articles mis à jour.`);
    }
  }

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(`=== Fin de la synchronisation : ${config.name} (${elapsedSec}s) ===`);
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const onlyArgIndex = args.indexOf('--only');
  const onlySlug = onlyArgIndex !== -1 ? args[onlyArgIndex + 1] : null;

  let codesToSync = CODES_TO_SYNC;
  if (onlySlug) {
    codesToSync = CODES_TO_SYNC.filter((c) => c.slug === onlySlug);
    if (codesToSync.length === 0) {
      console.error(`Erreur : Le code avec le slug "${onlySlug}" n'est pas configuré.`);
      process.exit(1);
    }
  }

  console.log(
    `Lancement de la mise à jour différentielle de la législation${dryRun ? ' (dry-run)' : ''}...`
  );

  for (const config of codesToSync) {
    try {
      await syncCode(config, dryRun);
    } catch (e: unknown) {
      console.error(`Erreur critique lors de la synchronisation de ${config.name} :`, e);
    }
  }

  console.log('\nTous les codes ciblés ont été traités.');
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
