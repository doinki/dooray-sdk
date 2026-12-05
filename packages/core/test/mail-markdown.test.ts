import { htmlToMarkdown } from '../src/utils/mail/html-to-markdown';

function lines(...content: string[]) {
  return content.join('\n');
}

describe(htmlToMarkdown, () => {
  it('keeps headings, emphasis, links, lists and quotes', () => {
    const html =
      '<div><p>Hi <b>Dongin</b>,</p><p>Review the <a href="https://example.com/doc?id=42">design doc</a> by <i>Friday</i>.</p>' +
      '<h3>Open items</h3><ul><li>API naming</li><li>Error codes</li></ul><p>Thanks,<br>Kim</p></div>' +
      '<blockquote><p>Can we ship this week?</p></blockquote>';
    expect(htmlToMarkdown(html)).toBe(
      lines(
        'Hi **Dongin**,',
        '',
        'Review the [design doc](https://example.com/doc?id=42) by *Friday*.',
        '',
        '### Open items',
        '',
        '-   API naming',
        '-   Error codes',
        '',
        'Thanks,  ',
        'Kim',
        '',
        '> Can we ship this week?',
      ),
    );
  });

  it('renders a data table as a GFM table and keeps empty cells in place', () => {
    const html =
      '<p>주간 현황:</p><table><tr><th>담당자</th><th>업무</th><th>상태</th></tr>' +
      '<tr><td>김동인</td><td>메일 MCP 도구 추가</td><td>진행 중</td></tr><tr><td>Lee</td><td></td><td>완료</td></tr></table>';
    expect(htmlToMarkdown(html)).toBe(
      lines(
        '주간 현황:',
        '',
        '| 담당자 | 업무 | 상태 |',
        '| --- | --- | --- |',
        '| 김동인 | 메일 MCP 도구 추가 | 진행 중 |',
        '| Lee |  | 완료 |',
      ),
    );
  });

  it('gives a table without a header row an empty one', () => {
    const html =
      '<table><caption>요약</caption><tr><th>프로젝트</th><td>Dooray SDK</td></tr>' +
      '<tr><th>담당자</th><td><a href="https://example.com/u/1">김동인</a></td></tr></table>';
    expect(htmlToMarkdown(html)).toBe(
      lines(
        '요약',
        '',
        '|  |  |',
        '| --- | --- |',
        '| 프로젝트 | Dooray SDK |',
        '| 담당자 | [김동인](https://example.com/u/1) |',
      ),
    );
  });

  it('reads a thead row as the header, escapes pipes and joins the lines of a cell', () => {
    const html =
      '<table><thead><tr><td>Cmd</td><td>Note</td></tr></thead>' +
      '<tr><td>a | b</td><td><p>line1</p><p>line2<br>line3</p></td></tr></table>';
    expect(htmlToMarkdown(html)).toBe(
      lines('| Cmd | Note |', '| --- | --- |', String.raw`| a \| b | line1<br>line2<br>line3 |`),
    );
  });

  it('pads spanned and ragged rows and ignores unusable colspans', () => {
    const html =
      '<table><tr><th colspan="2">Summary</th><th colspan="-5">Qty</th></tr>' +
      '<tr><td>A</td><td>B</td><td colspan="x">1</td></tr><tr><td>only one</td></tr></table>';
    expect(htmlToMarkdown(html)).toBe(
      lines('| Summary |  | Qty |', '| --- | --- | --- |', '| A | B | 1 |', '| only one |  |  |'),
    );
    // The span is capped, and the columns it leaves empty are dropped.
    const wide = '<table><tr><td colspan="999999999">a</td><td>b</td></tr><tr><td>c</td><td>d</td></tr></table>';
    expect(htmlToMarkdown(wide)).toBe(lines('|  |  |  |', '| --- | --- | --- |', '| a |  | b |', '| c | d |  |'));
  });

  it('unwraps layout tables in reading order and keeps a data table nested in them', () => {
    const html =
      '<table width="100%"><tr><td><table width="600"><tr><td><h2>iOS SDK v2 릴리스</h2><p>왼쪽 칼럼</p></td>' +
      '<td><p>오른쪽 칼럼</p><table><tr><td>Carrier</td><td>CJ Logistics</td></tr><tr><td>Tracking</td><td>ABC-123</td></tr></table></td></tr>' +
      '<tr><td colspan="2"><a href="https://example.com/orders/1234">Track order</a></td></tr></table></td></tr></table>';
    expect(htmlToMarkdown(html)).toBe(
      lines(
        '## iOS SDK v2 릴리스',
        '',
        '왼쪽 칼럼',
        '',
        '오른쪽 칼럼',
        '',
        '|  |  |',
        '| --- | --- |',
        '| Carrier | CJ Logistics |',
        '| Tracking | ABC-123 |',
        '',
        '[Track order](https://example.com/orders/1234)',
      ),
    );
  });

  it('drops spacer rows and columns, leaving a single column or row as paragraphs', () => {
    const html =
      '<table><tr><td width="20">&nbsp;</td><td><p>본문 한 줄</p></td><td width="20">&nbsp;</td></tr>' +
      '<tr><td colspan="3" height="10"></td></tr><tr><td>&nbsp;</td><td><p>본문 두 줄</p></td><td>&nbsp;</td></tr></table>' +
      '<table><tr><td><a href="https://example.com/help">Help</a></td><td>Dooray</td></tr></table>';
    expect(htmlToMarkdown(html)).toBe(
      lines('본문 한 줄', '', '본문 두 줄', '', '[Help](https://example.com/help)', '', 'Dooray'),
    );
  });

  it('does not read a blank first row as the header', () => {
    const html =
      '<table><tr><th></th><th>&nbsp;</th></tr><tr><td>A</td><td>B</td></tr><tr><td>C</td><td>D</td></tr></table>';
    expect(htmlToMarkdown(html)).toBe(lines('|  |  |', '| --- | --- |', '| A | B |', '| C | D |'));
  });

  it('reduces images to their alt text and drops links without text', () => {
    const html =
      '<p><img src="cid:logo" alt=" Shop "><a href="https://example.com/track?u=1"><img src="x.png" alt="View order"></a>' +
      '<a href="https://example.com/logo"><img src="l.png"></a><img src="https://example.com/pixel.gif" width="1"></p>' +
      '<p><a href="https://example.com/x">https://example.com/x</a> <a href="https://example.com/a_(b)">paren</a></p>';
    expect(htmlToMarkdown(html)).toBe(
      lines(
        'Shop[View order](https://example.com/track?u=1)',
        '',
        String.raw`https://example.com/x [paren](https://example.com/a_\(b\))`,
      ),
    );
  });

  it('leaves text unescaped and drops styles, scripts, comments and non-breaking spaces', () => {
    const html =
      '<html><head><title>t</title><style>p{margin:0}</style></head><body><!--[if mso]><p>mso only</p><![endif]-->' +
      '<script>alert(1)</script><p class="MsoNormal">Run <code>pnpm_test</code> on my_file_name.ts,&nbsp;1.2.3 * 2 and [draft] #123 &lt;tag&gt;<o:p></o:p></p>' +
      '<p>1. not a list</p></body></html>';
    expect(htmlToMarkdown(html)).toBe(
      lines('Run `pnpm_test` on my_file_name.ts, 1.2.3 * 2 and [draft] #123 <tag>', '', '1. not a list'),
    );
  });

  it('converts markup cut mid-tag and an empty body', () => {
    const html =
      '<div><p>Hello <b>world</b></p><table><tr><td>cell</td><td>x</td></tr><tr><td>cut <a href="https://exa';
    expect(htmlToMarkdown(html)).toBe(
      lines('Hello **world**', '', '|  |  |', '| --- | --- |', '| cell | x |', '| cut |  |'),
    );
    expect(htmlToMarkdown('')).toBe('');
  });

  test.for([
    ['div', '<div>', 512],
    // A table brings its section, row and cell with it, so each one nests four levels.
    ['table', '<table><tr><td>', 128],
  ] as const)('converts %s nesting up to a limit and rejects deeper markup at once', ([, unit, limit]) => {
    expect(htmlToMarkdown(`${unit.repeat(limit)}x`)).toBe('x');
    const started = performance.now();
    expect(() => htmlToMarkdown(`${unit.repeat(limit + 1)}x`)).toThrow(RangeError);
    // 256 KiB is the most the body preview passes on; that much of nothing but opening tags would otherwise hold
    // the parser for seconds.
    expect(() => htmlToMarkdown(unit.repeat(Math.floor((256 * 1024) / unit.length)))).toThrow(RangeError);
    expect(performance.now() - started).toBeLessThan(1000);
  });

  it('does not count unclosed paragraphs, list items and cells as nesting', () => {
    expect(htmlToMarkdown(`<ul>${'<li>a'.repeat(1000)}</ul>`).split('\n')).toHaveLength(1000);
    expect(htmlToMarkdown('<p>a<br>'.repeat(1000)).split('\n\n')).toHaveLength(1000);
    expect(htmlToMarkdown(`<table>${'<tr><td>a<td>b'.repeat(1000)}</table>`).split('\n')).toHaveLength(1002);
  });
});
