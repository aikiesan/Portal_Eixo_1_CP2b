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
    csvPath: z.string().optional(),
    readmePath: z.string().optional(),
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
  executiveSummary: z.object({
    oneLiner: z.string().min(1),
    centralMessage: z.string().min(1),
    numericHookLabel: z.string().min(1),
    numericHook: z.string().min(1),
    whatWeCommunicate: z.array(
      z.object({
        pillar: z.string().min(1),
        detail: z.string().min(1),
      })
    ),
    ledger: z.array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
        note: z.string().min(1),
      })
    ),
  }),
  boardSection: z.object({
    title: z.string().min(1),
    subtitle: z.string().min(1),
    blocks: z.array(
      z.object({
        heading: z.string().min(1),
        content: z.string().min(1),
      })
    ),
    responsibilitiesTitle: z.string().min(1),
    responsibilities: z.array(
      z.object({
        actor: z.string().min(1),
        role: z.string().min(1),
      })
    ),
    indicatorsTitle: z.string().min(1),
    indicators: z.array(z.string().min(1)),
    risksTitle: z.string().min(1),
    risks: z.array(z.string().min(1)),
  }),
  launchPlan: z.object({
    title: z.string().min(1),
    subtitle: z.string().min(1),
    decemberTitle: z.string().min(1),
    decemberActions: z.array(
      z.object({
        number: z.number().int().positive(),
        text: z.string().min(1),
      })
    ),
    januaryTitle: z.string().min(1),
    januaryActions: z.array(
      z.object({
        number: z.number().int().positive(),
        text: z.string().min(1),
      })
    ),
    launchKitTitle: z.string().min(1),
    launchKitSubtitle: z.string().min(1),
    launchKit: z.array(
      z.object({
        number: z.string().min(1),
        title: z.string().min(1),
        detail: z.string().min(1),
      })
    ),
    phasesTitle: z.string().min(1),
    phasesNote: z.string().min(1),
    phases: z.array(
      z.object({
        period: z.string().min(1),
        focus: z.string().min(1),
        deliverables: z.string().min(1),
        status: z.string().min(1),
      })
    ),
    calendarCautionsTitle: z.string().min(1),
    calendarCautions: z.array(z.string().min(1)),
  }),
  audiencesAndChannels: z.object({
    title: z.string().min(1),
    subtitle: z.string().min(1),
    officialChannelsTitle: z.string().min(1),
    officialChannelsNote: z.string().min(1),
    officialChannels: z.array(
      z.object({
        label: z.string().min(1),
        kind: z.string().min(1),
        url: z.string().nullable().optional(),
        note: z.string().min(1),
      })
    ),
    audiencesTitle: z.string().min(1),
    audiences: z.array(
      z.object({
        audience: z.string().min(1),
        interest: z.string().min(1),
        approach: z.string().min(1),
      })
    ),
    cooperativesTitle: z.string().min(1),
    cooperativesNote: z.string().min(1),
    cooperatives: z.array(
      z.object({
        chain: z.string().min(1),
        examples: z.string().min(1),
      })
    ),
    rankingTitle: z.string().min(1),
    rankingNote: z.string().min(1),
    channelRanking: z.array(
      z.object({
        rank: z.number().int().positive(),
        channel: z.string().min(1),
        phase: z.enum(['jan', 'fev_mar', 'oportunista']),
        phaseLabel: z.string().min(1),
        fit: z.string().min(1),
        format: z.string().min(1),
        effort: z.string().min(1),
      })
    ),
    internationalTitle: z.string().min(1),
    internationalInstitutes: z.array(
      z.object({
        phaseTag: z.string().min(1),
        name: z.string().min(1),
        detail: z.string().min(1),
      })
    ),
    ideaBankTitle: z.string().min(1),
    ideaBankNote: z.string().min(1),
    ideaTracks: z.array(
      z.object({
        track: z.string().min(1),
        items: z.array(
          z.object({
            when: z.string().min(1),
            idea: z.string().min(1),
          })
        ),
      })
    ),
  }),
  ecosystemMapping: z.object({
    title: z.string().min(1),
    subtitle: z.string().min(1),
    lgpdNotice: z.string().min(1),
    totals: z.object({
      organizations: z.number().int(),
      institutionalRows: z.number().int(),
      peopleRows: z.number().int(),
      emailHistory: z.number().int(),
      totalRows: z.number().int(),
    }),
    segmentsTitle: z.string().min(1),
    segments: z.array(
      z.object({
        segment: z.string().min(1),
        organizations: z.number().int(),
        institutionalRows: z.number().int(),
        peopleRows: z.number().int(),
        emailHistory: z.number().int(),
        totalRows: z.number().int(),
      })
    ),
    priorityEntitiesTitle: z.string().min(1),
    priorityEntitiesNote: z.string().min(1),
    priorityEntities: z.array(
      z.object({
        segment: z.string().min(1),
        entity: z.string().min(1),
        type: z.string().min(1),
        status: z.string().min(1),
        relevance: z.string().min(1),
        sourceUrl: z.string().nullable().optional(),
      })
    ),
    eventsTitle: z.string().min(1),
    eventsNote: z.string().min(1),
    publicEvents: z.array(
      z.object({
        event: z.string().min(1),
        year: z.string().min(1),
        organizer: z.string().min(1),
        proceedings: z.string().min(1),
        link: z.string().nullable().optional(),
        relevance: z.string().min(1),
      })
    ),
  }),
  commsTeamSection: z.object({
    title: z.string().min(1),
    subtitle: z.string().min(1),
    abstractFirstRule: z.string().min(1),
    figureStandard: z.string().min(1),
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
      cycleNote: z.string().min(1),
      roles: z.array(
        z.object({
          stage: z.string().min(1),
          responsible: z.string().min(1),
          description: z.string().min(1),
        })
      ),
    }),
    bbcMilestonesTitle: z.string().min(1),
    bbcMilestonesNote: z.string().min(1),
    bbcMilestones: z.array(
      z.object({
        date: z.string().min(1),
        milestone: z.string().min(1),
        owner: z.string().min(1),
      })
    ),
    seriesPendingsTitle: z.string().min(1),
    seriesPendings: z.array(z.string().min(1)),
  }),
  outreachKit: z.object({
    title: z.string().min(1),
    subtitle: z.string().min(1),
    responsibleRules: z.string().min(1),
    matrixTitle: z.string().min(1),
    formatMatrix: z.array(
      z.object({
        situation: z.string().min(1),
        format: z.string().min(1),
        why: z.string().min(1),
      })
    ),
    templatesTitle: z.string().min(1),
    templates: z.array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        audience: z.string().min(1),
        subject: z.string().min(1),
        body: z.string().min(1),
      })
    ),
    videoScriptTitle: z.string().min(1),
    videoTips: z.string().min(1),
    videoBeats: z.array(
      z.object({
        time: z.string().min(1),
        visual: z.string().min(1),
        narration: z.string().min(1),
      })
    ),
    onePagerTitle: z.string().min(1),
    onePagerItems: z.array(z.string().min(1)),
    measurementTitle: z.string().min(1),
    measurementItems: z.array(z.string().min(1)),
    unverifiedTitle: z.string().min(1),
    unverifiedItems: z.array(z.string().min(1)),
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

// Acervo de dados: inventário de tudo o que o Eixo 1 guarda (PILAR-2b e
// Essencial Geo). Cada item declara fonte e nível de acesso; nenhum item
// aponta para resultado interno de cálculo.
const AcervoAccessSchema = z.enum(['aberto', 'sob_pedido', 'interno']);
const AcervoOriginSchema = z.enum(['pilar-2b', 'essencial-geo', 'estudos']);

const AcervoCategorySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  summary: z.string().min(1),
  articleTerms: z.array(z.string().min(1)).min(2),
  articleTermsEn: z.array(z.string().min(1)).min(2),
});

const AcervoItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  category: z.string().min(1),
  title: z.string().min(1),
  what: z.string().min(1),
  source: z.string().min(1),
  geometry: z.array(z.enum(['ponto', 'linha', 'polígono', 'raster', 'tabela', 'documento'])).min(1),
  unit: z.string().min(1),
  coverage: z.string().min(1),
  period: z.string().min(1),
  format: z.string().min(1),
  license: z.string().min(1).optional(),
  origin: z.array(AcervoOriginSchema).min(1),
  access: AcervoAccessSchema,
  derived: z.boolean().default(false),
});

const AcervoSchema = z
  .object({
    pageTitle: z.string().min(1),
    pageDescription: z.string().min(1),
    headline: z.string().min(1),
    intro: z.string().min(1),
    updated: z.string().min(1),
    accessLevels: z.array(
      z.object({ id: AcervoAccessSchema, label: z.string().min(1), detail: z.string().min(1) })
    ),
    origins: z.array(
      z.object({
        id: AcervoOriginSchema,
        label: z.string().min(1),
        detail: z.string().min(1),
      })
    ),
    categories: z.array(AcervoCategorySchema).min(1),
    items: z.array(AcervoItemSchema).min(1),
    articles: z.object({
      title: z.string().min(1),
      text: z.string().min(1),
    }),
    request: z.object({
      title: z.string().min(1),
      text: z.string().min(1),
      email: z.string(),
      steps: z.array(z.string().min(1)).min(1),
    }),
  })
  .superRefine((data, ctx) => {
    const ids = new Set(data.categories.map((c) => c.id));
    data.items.forEach((item, i) => {
      if (!ids.has(item.category)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['items', i, 'category'],
          message: `categoria "${item.category}" não existe em categories`,
        });
      }
    });
  });

export type AcervoContent = z.infer<typeof AcervoSchema>;

const MapaStatusSchema = z.enum(['publicado', 'em_preparacao', 'reservado']);

const MapasSchema = z
  .object({
    pageTitle: z.string(),
    pageDescription: z.string(),
    headline: z.string(),
    intro: z.string(),
    updated: z.string(),
    atlasUrl: z.string().url(),
    statuses: z.array(z.object({ id: MapaStatusSchema, label: z.string(), detail: z.string() })).length(3),
    series: z
      .array(z.object({ id: z.string(), title: z.string(), summary: z.string().optional() }))
      .min(1),
    maps: z
      .array(
        z.object({
          number: z.number().int().positive(),
          title: z.string(),
          series: z.string(),
          status: MapaStatusSchema,
          subtitle: z.string().optional(),
          coverage: z.string().optional(),
          date: z.string().optional(),
          doi: z.string().optional(),
          url: z.string().url().optional(),
        })
      )
      .min(1),
  })
  .superRefine((doc, ctx) => {
    const ids = new Set(doc.series.map((s) => s.id));
    doc.maps.forEach((m, i) => {
      if (!ids.has(m.series)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['maps', i, 'series'], message: `série desconhecida: ${m.series}` });
      }
      if (m.status !== 'publicado' && (m.subtitle || m.url)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['maps', i], message: 'mapa não publicado sai só com título' });
      }
    });
  });

export type MapasContent = z.infer<typeof MapasSchema>;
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

export const getAcervoContent = (locale: Locale = DEFAULT_LOCALE) =>
  loadYamlFile(locale, 'acervo.yaml', AcervoSchema);

export const getMapasContent = (locale: Locale = DEFAULT_LOCALE) =>
  loadYamlFile(locale, 'mapas.yaml', MapasSchema);
