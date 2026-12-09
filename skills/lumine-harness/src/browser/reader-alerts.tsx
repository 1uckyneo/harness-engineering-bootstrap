import { Children, cloneElement, isValidElement } from 'react';
import type { ReactElement, ReactNode } from 'react';

const ALERT_MARKER = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:[ \t]*\r?\n|[ \t]+|$)/i;
const CHANGE_KIND_PREFIX = /^(\s*)\[(NEW|MODIFY|DELETE)\](?=\s|$)/;

function isWhitespaceText(node: ReactNode): boolean {
  return typeof node === 'string' && !node.trim();
}

function stripLeadingEmpty(nodes: ReactNode[]): ReactNode[] {
  const out = [...nodes];
  while (out.length > 0) {
    const first = out[0];
    if (typeof first === 'string' && !first.trim()) {
      out.shift();
      continue;
    }
    if (isValidElement(first) && first.type === 'br') {
      out.shift();
      continue;
    }
    break;
  }
  return out;
}

/**
 * Renders GFM Alerts (> [!NOTE] / TIP / IMPORTANT / WARNING / CAUTION) with a crisp left semantic bar,
 * transparent unboxed background, and clean typography, while leaving standard blockquotes intact.
 */
export function renderGfmBlockquote(children: ReactNode, readingLine?: unknown): ReactNode {
  const list = Children.toArray(children);
  const firstIndex = list.findIndex((item) => !isWhitespaceText(item));
  const firstChild = firstIndex >= 0 ? list[firstIndex] : null;

  if (isValidElement<{ children?: ReactNode }>(firstChild) && firstChild.type === 'p') {
    const pChildren = Children.toArray(firstChild.props.children);
    const firstTextIndex = pChildren.findIndex((item) => !isWhitespaceText(item));
    const firstText = firstTextIndex >= 0 ? pChildren[firstTextIndex] : null;

    if (typeof firstText === 'string') {
      const match = ALERT_MARKER.exec(firstText);
      if (match) {
        const alertType = match[1].toUpperCase();
        const remainingFirstText = firstText.slice(match[0].length);
        const nextPChildren = [
          ...(remainingFirstText ? [remainingFirstText] : []),
          ...pChildren.slice(firstTextIndex + 1),
        ];
        const cleanedPChildren = stripLeadingEmpty(nextPChildren);
        const bodyNodes: ReactNode[] = [];
        if (cleanedPChildren.length > 0) {
          bodyNodes.push(cloneElement(firstChild as ReactElement<{ children?: ReactNode }>, { key: 'alert-lead' }, ...cleanedPChildren));
        }
        bodyNodes.push(...list.slice(firstIndex + 1));

        return (
          <div
            className="lumine-alert"
            data-alert={alertType.toLowerCase()}
            data-reading-line={readingLine === undefined ? undefined : String(readingLine)}
            role="note"
          >
            <p className="lumine-alert-title">{alertType}</p>
            <div className="lumine-alert-body">{bodyNodes}</div>
          </div>
        );
      }
    }
  }

  return (
    <blockquote data-reading-line={readingLine === undefined ? undefined : String(readingLine)}>
      {children}
    </blockquote>
  );
}

/**
 * Highlights leading [NEW], [MODIFY], and [DELETE] blueprint tags inside headings and task list items
 * as semantic inline pills while preserving checkboxes and surrounding links/code spans.
 */
export function decorateChangeKindBadges(children: ReactNode): ReactNode {
  let replaced = false;

  const transformNode = (node: ReactNode, keyPrefix: string): ReactNode => {
    if (replaced) return node;
    if (typeof node === 'string') {
      const match = CHANGE_KIND_PREFIX.exec(node);
      if (!match) return node;
      replaced = true;
      const leadSpace = match[1];
      const kind = match[2];
      const rest = node.slice(match[0].length);
      return (
        <>
          {leadSpace}
          <span key={`${keyPrefix}-kind`} className="change-kind-badge" data-kind={kind.toLowerCase()}>
            {kind}
          </span>
          {rest}
        </>
      );
    }
    if (isValidElement<{ children?: ReactNode; type?: string }>(node)) {
      if (node.type === 'input') return node;
      if ((node.type === 'p' || node.type === 'strong' || node.type === 'span') && node.props.children !== undefined) {
        const inner = Children.toArray(node.props.children).map((child, idx) => transformNode(child, `${keyPrefix}-${idx}`));
        if (replaced) {
          return cloneElement(node as ReactElement<{ children?: ReactNode }>, undefined, ...inner);
        }
      }
    }
    return node;
  };

  const list = Children.toArray(children);
  const next = list.map((child, idx) => transformNode(child, `ck-${idx}`));
  return replaced ? next : children;
}
