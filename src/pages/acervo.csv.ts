import type { APIRoute } from 'astro';
import { getAcervoContent } from '../lib/content';

const COLUMNS = [
  'id', 'category', 'title', 'what', 'source', 'geometry', 'unit',
  'coverage', 'period', 'format', 'origin', 'access', 'derived', 'license',
] as const;

const cell = (value: unknown): string => {
  const text = Array.isArray(value) ? value.join('; ') : value == null ? '' : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

// Acervo em CSV (UTF-8 com BOM, para abrir direto no Excel).
export const GET: APIRoute = () => {
  const { items } = getAcervoContent('pt-br');
  const lines = [
    COLUMNS.join(','),
    ...items.map((item) => COLUMNS.map((c) => cell(item[c as keyof typeof item])).join(',')),
  ];
  return new Response(`﻿${lines.join('\n')}\n`, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
};
