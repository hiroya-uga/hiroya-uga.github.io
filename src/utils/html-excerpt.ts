const ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
};

const BLOCK_BOUNDARY = '\uE000';

/**
 * 記事本文のHTMLから、meta descriptionに使う抜粋を作る
 */
export const createExcerptFromHtml = (html: string, maxLength: number) => {
  const text = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<p class="permalink">[\s\S]*?<\/p>/g, '')
    .replace(/<p class="custom-block__title[^"]*"[^>]*>[\s\S]*?<\/p>/g, '')
    .replace(/<\/(?:h[1-6]|p|li|dt|dd|blockquote|figcaption|td|th)>/g, BLOCK_BOUNDARY)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITY_MAP[entity])
    .replace(/\s+/g, ' ')
    // 和文の改行由来の空白を残すと、文の途中に半角スペースが入る
    .replace(/ (?=\P{ASCII})|(?<=\P{ASCII}) /gu, '')
    .replace(/ ?\uE000[ \uE000]*/g, BLOCK_BOUNDARY)
    // 句点などで終わるブロックに空白を足すと、和文に余計な空白が入る
    .replace(/(?<=[。．！？!?」』）)])\uE000/g, '')
    .replaceAll(BLOCK_BOUNDARY, ' ')
    .trim();

  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength)}…`;
};
