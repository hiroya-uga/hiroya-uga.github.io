import { describe, expect, it } from 'vitest';

import { createExcerptFromHtml } from '@/utils/html-excerpt';

describe('createExcerptFromHtml', () => {
  it('見出しのパーマリンク文言を含めない', () => {
    const html =
      '<div class="heading-wrapper"><h2 id="heading-a">私はZ6が好きです</h2><p class="permalink"><a href="#heading-a" class="anchor" title="ページ内リンク"><span>「私はZ6が好きです」へのパーマリンク</span></a></p></div><p>本文です。</p>';

    expect(createExcerptFromHtml(html, 120)).toBe('私はZ6が好きです 本文です。');
  });

  it('句読点で終わらないブロックの境目には空白を1つ入れる', () => {
    expect(createExcerptFromHtml('<h2>見出し</h2>\n<p>本文</p>', 120)).toBe('見出し 本文');
  });

  it('句点で終わるブロックの境目には空白を入れない', () => {
    expect(createExcerptFromHtml('<p>一文目。</p>\n<p>二文目。</p>', 120)).toBe('一文目。二文目。');
  });

  it('カスタムブロックの見出しラベルを含めない', () => {
    const html = `<section class="custom-block" data-type="info" aria-label="Information">
      <p class="custom-block__title mb-paragraph" aria-hidden="true">Information</p>
      <div class="custom-block__content space-y-paragraph"><p>公開しました。</p></div>
    </section>`;

    expect(createExcerptFromHtml(html, 120)).toBe('公開しました。');
  });

  it('HTMLコメントを含めない', () => {
    expect(createExcerptFromHtml('<!-- textlint-disable --><p>本文</p>', 120)).toBe('本文');
  });

  it('和文の改行由来の空白を取り除く', () => {
    expect(createExcerptFromHtml('<p>一行目。\n二行目。</p>', 120)).toBe('一行目。二行目。');
  });

  it('英単語の間の空白は1つにまとめて残す', () => {
    expect(createExcerptFromHtml('<p>Nikon\n  Z6 is good</p>', 120)).toBe('Nikon Z6 is good');
  });

  it('文字参照を元の文字に戻す', () => {
    expect(createExcerptFromHtml('<p>&lt;select&gt; &amp; &quot;option&quot;</p>', 120)).toBe('<select> & "option"');
  });

  it('上限を超えたら切り詰めて末尾に三点リーダーを付ける', () => {
    expect(createExcerptFromHtml('<p>あいうえおかきくけこ</p>', 5)).toBe('あいうえお…');
  });

  it('上限以内なら三点リーダーを付けない', () => {
    expect(createExcerptFromHtml('<p>あいうえお</p>', 5)).toBe('あいうえお');
  });
});
