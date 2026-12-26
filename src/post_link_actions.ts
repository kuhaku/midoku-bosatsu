export function isReferencePostLink(label: string): boolean {
  return /^\s*参考[：:]/u.test(label);
}

function isFieldWhitespace(node: ChildNode): boolean {
  return node.nodeName === '#text' && /^\s*$/u.test(node.textContent ?? '');
}

// くずは系のURL欄は、本文末尾の空行に続く独立したリンクとして返る。
export function removeMobileReferenceField(body: DocumentFragment): boolean {
  let link = body.lastChild;
  while (link && (isFieldWhitespace(link) || link.nodeName === 'BR')) link = link.previousSibling;
  if (link?.nodeName !== 'A' || !(link as Element).matches('a[href]')
    || !link.textContent?.trimStart().startsWith('参考')) return false;

  let before = link.previousSibling;
  let breaks = 0;
  while (before && (before.nodeName === 'BR' || isFieldWhitespace(before))) {
    breaks += before.nodeName === 'BR' ? 1 : (before.textContent?.match(/\n/g)?.length ?? 0);
    before = before.previousSibling;
  }
  const text = before?.nodeName === '#text' ? before.textContent ?? '' : '';
  const trailingLines = text.match(/(?:\n[^\S\n]*)+$/u)?.[0] ?? '';
  if (breaks + (trailingLines.match(/\n/g)?.length ?? 0) < 2) return false;

  if (before && trailingLines) before.textContent = text.slice(0, -trailingLines.length);
  while (body.lastChild && body.lastChild !== before) body.lastChild.remove();
  return true;
}
