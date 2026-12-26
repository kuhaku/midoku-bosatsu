import test from 'node:test';
import assert from 'node:assert/strict';
import { isReferencePostLink } from './post_link_actions.ts';

test('参考リンクはフォロー投稿アクションとして扱う', () => {
  assert.equal(isReferencePostLink('参考：2026/08/28(金) 00:15:18'), true);
  assert.equal(isReferencePostLink('参考:2026/08/28(金) 00:15:18'), true);
});

test('参考リンク以外は外部リンクとして扱う', () => {
  assert.equal(isReferencePostLink('https://example.com/'), false);
  assert.equal(isReferencePostLink('参考情報'), false);
});

test('本文リンク生成は参考リンクをフォロー投稿アクションへ振り分ける', async () => {
  const { readFile } = await import('node:fs/promises');
  const main = await readFile(new URL('./main.ts', import.meta.url), 'utf8');

  assert.match(main, /isReferencePostLink\(child\.textContent \?\? ''\)/u);
  assert.match(main, /element\.dataset\.bbsActionHref = href/u);
  assert.match(main, /element\.dataset\.bbsActionKind = 'follow'/u);
});

test('末尾のURL欄だけを対象に「参考」から始まるリンクを区切りごと取り除く', async () => {
  const { removeMobileReferenceField } = await import('./post_link_actions.ts');
  function render(parts) {
    const nodes = parts.map(([nodeName, textContent]) => ({
      nodeName, textContent, previousSibling: null,
      remove() { this.removed = true; },
      matches(selector) { return selector === 'a[href]' && nodeName === 'A'; },
    }));
    nodes.forEach((node, i) => { node.previousSibling = nodes[i - 1] ?? null; });
    removeMobileReferenceField({ get lastChild() { return nodes.findLast(node => !node.removed) ?? null; } });
    return nodes.filter(node => !node.removed).map(node => node.textContent).join('');
  }
  const body = [['#text', '本文'], ['BR', '\n'], ['A', '参考資料']];
  const gap = [['BR', '\n'], ['BR', '\n']];
  assert.equal(render([...body, ...gap, ['A', '参考：日時'], ['#text', '\n']]), '本文\n参考資料');
  assert.equal(render([...body, ...gap, ['A', '参考リンク']]), '本文\n参考資料');
  assert.equal(render(body), '本文\n参考資料');
  assert.equal(render([...body, ...gap, ['A', 'https://example.com/']]), '本文\n参考資料\n\nhttps://example.com/');
});
