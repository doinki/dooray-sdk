import TurndownService from 'turndown';

/**
 * The part of the DOM that turndown's parser provides and the rules below use. Its `querySelector` misses with
 * `undefined` where a browser returns `null`.
 */
interface HtmlElement {
  getAttribute: (name: string) => null | string;
  nodeName: string;
  parentNode: HtmlElement | null;
  querySelector: (selectors: string) => HtmlElement | null | undefined;
  querySelectorAll: (selectors: string) => ArrayLike<HtmlElement>;
}

/** Browsers stop nesting at 512 elements; deeper markup only stalls or overflows the parser. */
const MAX_DEPTH = 512;

/** A table nests its section, row and cell along with itself. */
const TABLE_DEPTH = 4;

/** Void elements never nest and elements with an optional end tag close implicitly, so neither adds depth. */
const FLAT_ELEMENTS = new Set(
  'area,base,body,br,caption,col,colgroup,dd,dt,embed,head,hr,html,img,input,li,link,meta,optgroup,option,p,rp,rt,source,tbody,td,tfoot,th,thead,tr,track,wbr'.split(
    ',',
  ),
);

/** Content that makes a table a page layout rather than a grid of values. */
const LAYOUT_CONTENT = 'blockquote,dl,h1,h2,h3,h4,h5,h6,hr,ol,pre,table,ul';

const MAX_COLSPAN = 20;

const service = new TurndownService({
  bulletListMarker: '-',
  codeBlockStyle: 'fenced',
  emDelimiter: '*',
  headingStyle: 'atx',
  hr: '---',
});
// The reader is a model, not a renderer: keep identifiers such as `my_file.ts` exactly as written.
service.escape = (text) => text;
service.remove(['script', 'style', 'title']);
// Image URLs are mostly `cid:` references and trackers; the alt text is what carries meaning.
service.addRule('image', {
  filter: 'img',
  replacement: (_content, node: HtmlElement) => node.getAttribute('alt')?.trim() ?? '',
});
service.addRule('link', {
  filter: (node: HtmlElement) => node.nodeName === 'A' && Boolean(node.getAttribute('href')),
  replacement: renderLink,
});
// Tables that are not grids fall through to turndown's default, which unwraps each cell as a block in reading order.
service.addRule('grid', {
  filter: (node: HtmlElement) => node.nodeName === 'TABLE' && !node.querySelector(LAYOUT_CONTENT),
  replacement: (_content, node: HtmlElement) => `\n\n${renderGrid(node)}\n\n`,
});

/**
 * Converts an HTML mail body to Markdown for a model to read: data tables become GFM tables, layout tables are
 * unwrapped, and images are reduced to their alt text.
 *
 * @throws {RangeError} When the markup nests too deeply to parse.
 */
export function htmlToMarkdown(html: string): string {
  if (nestingDepth(html) > MAX_DEPTH) throw new RangeError('HTML nesting is too deep.');
  // Non-breaking spaces are invisible padding in mail; as text they only break matching.
  return service.turndown(html).replaceAll('\u00A0', ' ').trim();
}

/** Cheap estimate of element nesting, taken from the tags alone; flat elements such as `li` go uncounted. */
// shortcut: tags inside comments count too, so a large Office `<!--[if mso]>` block can trip the limit; skip comments
// by the HTML tokenizer's rules (a plain regex lets `<!-->` hide real nesting) if such mail fails to convert.
function nestingDepth(html: string): number {
  let depth = 0;
  let deepest = 0;
  for (const [, slash, tag = ''] of html.matchAll(/<(\/?)([a-z][a-z\d]*)/giu)) {
    const name = tag.toLowerCase();
    if (FLAT_ELEMENTS.has(name)) continue;
    const levels = name === 'table' ? TABLE_DEPTH : 1;
    depth = slash ? Math.max(0, depth - levels) : depth + levels;
    deepest = Math.max(deepest, depth);
  }
  return deepest;
}

function renderLink(content: string, node: HtmlElement): string {
  const text = joinLines(content, ' ');
  const href = node.getAttribute('href') ?? '';
  // A link without text, such as one around an image with no alt, only adds a tracking URL.
  if (!text) return '';
  return text === href ? href : `[${text}](${href.replaceAll(/[()]/gu, String.raw`\$&`)})`;
}

/** A cell's text and the empty cells its `colspan` spans; turndown hands a rule its children with no cell boundaries. */
function renderCell(cell: HtmlElement): string[] {
  // `Array.from` reads a negative or fractional length as zero or its integer part.
  const span = Math.min(Number(cell.getAttribute('colspan')) || 1, MAX_COLSPAN);
  return [service.turndown(cell).trim(), ...Array.from({ length: span - 1 }, () => '')];
}

function renderGrid(table: HtmlElement): string {
  const captionNode = table.querySelector('caption');
  const caption = captionNode ? service.turndown(captionNode) : '';
  const parsed = Array.from(table.querySelectorAll('tr'), (row) =>
    Array.from(row.querySelectorAll('td,th')).flatMap((cell) => renderCell(cell)),
  );
  // A blank first row is dropped below as a spacer, so it cannot serve as the header.
  const headed = hasHeaderRow(table) && parsed[0]?.some(Boolean);
  // Spacer rows and columns hold no values.
  const rows = parsed.filter((row) => row.some(Boolean));
  const width = Math.max(0, ...rows.map((row) => row.length));
  const columns = Array.from({ length: width }, (_, index) => index).filter((index) => rows.some((row) => row[index]));
  // Fewer than two rows or columns is spacing, not a grid: keep the cells as paragraphs.
  if (rows.length < 2 || columns.length < 2) return [caption.trim(), ...rows.flat()].filter(Boolean).join('\n\n');

  const cells = rows.map((row) =>
    columns.map((index) => joinLines(row[index] ?? '', '<br>').replaceAll('|', String.raw`\|`)),
  );
  const blank = columns.map(() => '');
  // GFM requires a header row; a table without one gets an empty header.
  const [head = blank, ...body] = headed ? cells : [blank, ...cells];
  const lines = [head, columns.map(() => '---'), ...body].map((line) => `| ${line.join(' | ')} |`);
  return [caption.trim(), lines.join('\n')].filter(Boolean).join('\n\n');
}

function hasHeaderRow(table: HtmlElement): boolean {
  const row = table.querySelector('tr');
  return row ? row.parentNode?.nodeName === 'THEAD' || !row.querySelector('td') : false;
}

function joinLines(content: string, separator: string): string {
  return content
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join(separator);
}
