import type { APIRoute } from 'astro';
import { getAcervoContent } from '../lib/content';

// Acervo inteiro em JSON, para ligar uma base de artigos às bases pelo `id`.
export const GET: APIRoute = () => {
  const data = getAcervoContent('pt-br');
  const body = {
    titulo: data.headline,
    atualizado: data.updated,
    niveisDeAcesso: data.accessLevels,
    origens: data.origins,
    temas: data.categories,
    bases: data.items,
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
