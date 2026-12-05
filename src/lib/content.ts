import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { z } from 'zod';
import { DEFAULT_LOCALE, type Locale } from '../i18n/ui';

const CONTENT_ROOT = path.resolve(process.cwd(), 'content');

function loadYamlFile<S extends z.ZodTypeAny>(
  locale: Locale,
  fileName: string,
  schema: S
): z.output<S> {
  const localizedPath = path.join(CONTENT_ROOT, locale, fileName);
  const fallbackPath = path.join(CONTENT_ROOT, DEFAULT_LOCALE, fileName);
  const filePath = fs.existsSync(localizedPath) ? localizedPath : fallbackPath;

  const raw = fs.readFileSync(filePath, 'utf-8');
  const parsed = yaml.load(raw);

  const result = schema.safeParse(parsed);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Erro de validação no arquivo de conteúdo ${filePath}:\n${issues}`);
  }

  return result.data;
}

// ============================================================================
// Schemas de validação (build falha se faltar metadado obrigatório)
// ============================================================================

const NavItemSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  description: z.string().optional(),
});

const SiteSchema = z.object({
  portalName: z.string().min(1),
  portalWordmark: z.string().min(1),
  tagline: z.string().min(1),
  centerName: z.string().min(1),
  centerAcronym: z.string().min(1),
  axisName: z.string().min(1),
  institution: z.string().min(1),
  repositoryUrl: z.string().url(),
  statusLabel: z.string().min(1),
  statusNotice: z.string().min(1),
  identityNote: z.string().min(1),
  englishEnabled: z.boolean().default(false),
  navigation: z.array(NavItemSchema).min(1),
  footer: z.object({
    acknowledgment: z.string().min(1),
    contactLine: z.string().min(1),
    links: z.array(
      z.object({
        label: z.string().min(1),
        url: z.string().nullable(),
        note: z.string().optional(),
      })
    ),
  }),
});

const HomeSchema = z.object({
  pageTitle: z.string().min(1),
  pageDescription: z.string().min(1),
  hero: z.object({
    eyebrow: z.string().min(1),
    titlePrefix: z.string().min(1),
    titleAccent: z.string().min(1),
    kicker: z.string().min(1),
    lead: z.string().min(1),
    primaryCta: z.object({ label: z.string(), href: z.string() }),
    secondaryCta: z.object({ label: z.string(), href: z.string() }),
  }),
  statement: z.object({
    label: z.string().min(1),
    text: z.string().min(1),
    sourceNote: z.string().min(1),
  }),
  ledger: z.array(
    z.object({
      label: z.string().min(1),
      value: z.string().min(1),
      note: z.string().min(1),
    })
  ),
  quickLinksTitle: z.string().min(1),
  quickLinksIntro: z.string().min(1),
  quickLinks: z.array(
    z.object({
      number: z.string().min(1),
      tag: z.string().min(1),
      title: z.string().min(1),
      description: z.string().min(1),
      href: z.string().min(1),
    })
  ),
  aboutAxis: z.object({
    title: z.string().min(1),
    paragraphs: z.array(z.string().min(1)),
    missionTitle: z.string().min(1),
    missionItems: z.array(z.string().min(1)),
  }),
  highlights2026: z.object({
    title: z.string().min(1),
    intro: z.string().min(1),
    items: z.array(
      z.object({
        dateLabel: z.string().min(1),
        label: z.string().min(1),
        title: z.string().min(1),
        summary: z.string().min(1),
        href: z.string().optional(),
      })
    ),
  }),
});

const DatasetItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  category: z.string().min(1),
  status: z.enum(['disponivel', 'em_preparacao', 'fonte_externa']),
  statusLabel: z.string().min(1),
  summary: z.string().min(1),
  source: z
    .string()
    .min(1, 'Toda base de dados precisa declarar a fonte (campo `source`).'),
  spatialScope: z.string().min(1),
  temporalScope: z.string().min(1),
  year: z.string().min(1),
  formats: z.array(z.string().min(1)).min(1),
  license: z
    .string()
    .min(1, 'Toda base de dados precisa declarar a licença (campo `license`).'),
  doi: z.string().min(1),
  downloadUrl: z.string().nullable(),
  downloadNote: z.string().min(1),
  howToCite: z.string().min(1),
  connectsTo: z.array(z.string()).default([]),
});

const CascadeStageSchema = z.object({
  code: z.string().min(1),
  label: z.string().min(1),
  detail: z.string().min(1),
  medBi: z.number(),
  minBi: z.number(),
  maxBi: z.number(),
  pctOfN1: z.string().min(1),
  biomethaneMedBi: z.number().nullable().optional(),
});

const DatasetsSchema = z.object({
  pageTitle: z.string().min(1),
  pageDescription: z.string().min(1),
  intro: z.string().min(1),
  policyNotice: z.string().min(1),
  anpNote: z.string().min(1),
  cascadeFigure: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    csvPath: z.string().min(1),
    readmePath: z.string().min(1),
    sourceLine: z.string().min(1),
    note: z.string().min(1),
    stages: z.array(CascadeStageSchema).min(1),
  }),
  architecture: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    stages: z.array(
      z.object({
        step: z.string().min(1),
        title: z.string().min(1),
        detail: z.string().min(1),
      })
    ),
  }),
  datasets: z.array(DatasetItemSchema).min(1),
});

const ToolItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  tagline: z.string().min(1),
  category: z.string().min(1),
  status: z.string().min(1),
  description: z.string().min(1),
  registration: z.string().min(1),
  license: z.string().min(1),
  platformUrl: z.string().nullable(),
  platformNote: z.string().min(1),
  repositoryUrl: z.string().nullable(),
  repositoryNote: z.string().min(1),
  documentationUrl: z.string().nullable(),
  documentationNote: z.string().min(1),
  howToCite: z.string().min(1),
  integratedDatasets: z.array(z.string().min(1)),
  capabilities: z.array(z.string().min(1)),
});

const ToolsSchema = z.object({
  pageTitle: z.string().min(1),
  pageDescription: z.string().min(1),
  intro: z.string().min(1),
  publicPolicyNote: z.string().min(1),
  tools: z.array(ToolItemSchema).min(1),
  futureToolsNote: z.string().min(1),
});

const BulletinEntrySchema = z.object({
  numero: z.string().min(1),
  slug: z.string().min(1),
  mes: z.string().min(1),
  status: z.enum(['em_preparacao', 'publicado', 'exemplo']),
  origem: z.string().min(1),
  tema: z.string().min(1),
  titulo: z.string().min(1),
  pergunta: z.string().min(1),
  autores: z.string().min(1),
  fonteDados: z.string().min(1),
  dataPublicacao: z.string().min(1),
  zenodoDoi: z.string().nullable(),
  zenodoNote: z.string().min(1),
  figura: z
    .object({
      titulo: z.string().min(1),
      descricao: z.string().min(1),
      csvPath: z.string().nullable().optional(),
      csvLabel: z.string().optional(),
      sourceLine: z.string().min(1),
    })
    .nullable()
    .optional(),
  paragrafos: z.array(z.string()).default([]),
});

const BulletinsSchema = z.object({
  pageTitle: z.string().min(1),
  pageDescription: z.string().min(1),
  intro: z.string().min(1),
  editorialNotice: z.string().min(1),
  seriesRule: z.string().min(1),
  demoBulletin: BulletinEntrySchema,
  calendar2027: z.array(BulletinEntrySchema).min(12),
});

const OtherAxesSchema = z.object({
  pageTitle: z.string().min(1),
  pageDescription: z.string().min(1),
  intro: z.string().min(1),
  howToUse: z.object({
    title: z.string().min(1),
    steps: z.array(
      z.object({
        number: z.string().min(1),
        title: z.string().min(1),
        description: z.string().min(1),
        href: z.string().optional(),
        linkLabel: z.string().optional(),
      })
    ),
  }),
  questionsSection: z.object({
    title: z.string().min(1),
    note: z.string().min(1),
    examples: z.array(
      z.object({
        axisAudience: z.string().min(1),
        question: z.string().min(1),
        resource: z.string().min(1),
        outputHint: z.string().min(1),
      })
    ),
  }),
  supportSection: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    checklist: z.array(z.string().min(1)),
    contactText: z.string().min(1),
  }),
});

const CommunicationPlanSchema = z.object({
  pageTitle: z.string().min(1),
  pageDescription: z.string().min(1),
  statusBadge: z.string().min(1),
  governanceAlert: z.object({
    title: z.string().min(1),
    paragraphs: z.array(z.string().min(1)),
  }),
  intro: z.string().min(1),
  boardSection: z.object({
    title: z.string().min(1),
    subtitle: z.string().min(1),
    blocks: z.array(
      z.object({
        heading: z.string().min(1),
        content: z.string().min(1),
      })
    ),
  }),
  commsTeamSection: z.object({
    title: z.string().min(1),
    subtitle: z.string().min(1),
    bulletinFormat: z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      elements: z.array(
        z.object({
          part: z.string().min(1),
          detail: z.string().min(1),
        })
      ),
    }),
    editorialWorkflow: z.object({
      title: z.string().min(1),
      roles: z.array(
        z.object({
          stage: z.string().min(1),
          responsible: z.string().min(1),
          description: z.string().min(1),
        })
      ),
    }),
    channels: z.object({
      title: z.string().min(1),
      items: z.array(
        z.object({
          label: z.string().min(1),
          url: z.string().nullable().optional(),
          note: z.string().optional(),
        })
      ),
    }),
    schedule2027: z.object({
      title: z.string().min(1),
      note: z.string().min(1),
      milestones: z.array(
        z.object({
          period: z.string().min(1),
          action: z.string().min(1),
          status: z.string().min(1),
        })
      ),
    }),
  }),
});

const TeamSchema = z.object({
  sectionTitle: z.string().min(1),
  intro: z.string().min(1),
  coordination: z.array(
    z.object({
      name: z.string().min(1),
      role: z.string().min(1),
      affiliation: z.string().min(1),
      focus: z.string().min(1),
      profileUrl: z.string().nullable(),
      profileNote: z.string().optional(),
    })
  ),
  members: z.array(
    z.object({
      name: z.string().min(1),
      role: z.string().min(1),
      affiliation: z.string().min(1),
      focus: z.string().min(1),
      profileUrl: z.string().nullable(),
      profileNote: z.string().optional(),
    })
  ),
  contactChannels: z.array(
    z.object({
      label: z.string().min(1),
      value: z.string().min(1),
      href: z.string().nullable().optional(),
    })
  ),
});

export type SiteContent = z.infer<typeof SiteSchema>;
export type HomeContent = z.infer<typeof HomeSchema>;
export type DatasetsContent = z.infer<typeof DatasetsSchema>;
export type ToolsContent = z.infer<typeof ToolsSchema>;
export type BulletinsContent = z.infer<typeof BulletinsSchema>;
export type BulletinEntry = z.infer<typeof BulletinEntrySchema>;
export type OtherAxesContent = z.infer<typeof OtherAxesSchema>;
export type CommunicationPlanContent = z.infer<typeof CommunicationPlanSchema>;
export type TeamContent = z.infer<typeof TeamSchema>;

export const getSiteContent = (locale: Locale = DEFAULT_LOCALE) =>
  loadYamlFile(locale, 'site.yaml', SiteSchema);

export const getHomeContent = (locale: Locale = DEFAULT_LOCALE) =>
  loadYamlFile(locale, 'home.yaml', HomeSchema);

export const getDatasetsContent = (locale: Locale = DEFAULT_LOCALE) =>
  loadYamlFile(locale, 'datasets.yaml', DatasetsSchema);

export const getToolsContent = (locale: Locale = DEFAULT_LOCALE) =>
  loadYamlFile(locale, 'tools.yaml', ToolsSchema);

export const getBulletinsContent = (locale: Locale = DEFAULT_LOCALE) =>
  loadYamlFile(locale, 'boletins.yaml', BulletinsSchema);

export const getOtherAxesContent = (locale: Locale = DEFAULT_LOCALE) =>
  loadYamlFile(locale, 'other-axes.yaml', OtherAxesSchema);

export const getCommunicationPlanContent = (locale: Locale = DEFAULT_LOCALE) =>
  loadYamlFile(locale, 'communication-plan.yaml', CommunicationPlanSchema);

export const getTeamContent = (locale: Locale = DEFAULT_LOCALE) =>
  loadYamlFile(locale, 'team.yaml', TeamSchema);
