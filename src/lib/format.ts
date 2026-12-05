export interface TextSegment {
  text: string;
  kind: 'plain' | 'tbd' | 'example';
}

const MARKER_REGEX = /(\[A CONFIRMAR(?::[^\]]*)?\]|\[EXEMPLO\])/g;

/**
 * Quebra um texto em segmentos normais e marcadores editoriais
 * [A CONFIRMAR] / [A CONFIRMAR: ...] e [EXEMPLO], para destaque visual
 * automático sem inserir HTML nos arquivos YAML.
 */
export function splitPlaceholders(input: string): TextSegment[] {
  if (!input) return [];
  const parts = input.split(MARKER_REGEX);
  return parts
    .filter((part) => part.length > 0)
    .map((part) => {
      if (part === '[EXEMPLO]') {
        return { text: part, kind: 'example' as const };
      }
      if (part.startsWith('[A CONFIRMAR') && part.endsWith(']')) {
        return { text: part, kind: 'tbd' as const };
      }
      return { text: part, kind: 'plain' as const };
    });
}
