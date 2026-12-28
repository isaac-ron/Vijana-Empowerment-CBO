import React from 'react';
import Image from 'next/image';
import { imageSrc } from '@/lib/images';
import type {
  PortableTextBlock,
  PortableTextMarkDef,
  PortableTextSpan,
} from '@/lib/sanity';

function isSafeHref(href: string): boolean {
  return (
    href.startsWith('/') ||
    href.startsWith('https://') ||
    href.startsWith('http://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:')
  );
}

function renderSpans(
  children: PortableTextSpan[] = [],
  markDefs: PortableTextMarkDef[] = [],
): React.ReactNode {
  const defMap = new Map(markDefs.map((d) => [d._key, d]));

  return children.map((span, idx) => {
    let node: React.ReactNode = span.text ?? '';
    for (const mark of span.marks ?? []) {
      if (mark === 'strong') {
        node = <strong key={`s-${idx}`}>{node}</strong>;
      } else if (mark === 'em') {
        node = <em key={`e-${idx}`}>{node}</em>;
      } else if (mark === 'code') {
        node = (
          <code key={`c-${idx}`} className="bg-black/8 px-1.5 py-0.5 text-sm">
            {node}
          </code>
        );
      } else {
        const def = defMap.get(mark);
        if (def?._type === 'link' && def.href && isSafeHref(def.href)) {
          const external = def.href.startsWith('http');
          node = (
            <a
              key={`a-${idx}`}
              href={def.href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className="text-[#9a1e14] font-semibold underline underline-offset-4 hover:text-[#5e0f0a]"
            >
              {node}
            </a>
          );
        }
      }
    }
    return <React.Fragment key={span._key ?? idx}>{node}</React.Fragment>;
  });
}

export default function PortableText({ blocks }: { blocks?: PortableTextBlock[] }) {
  if (!blocks || blocks.length === 0) return null;

  const rendered: React.ReactNode[] = [];
  let i = 0;

  while (i < blocks.length) {
    const block = blocks[i];

    if (block._type === 'image') {
      if (block.url) {
        rendered.push(
          <figure key={block._key ?? i} className="my-10">
            <div className="relative aspect-video bv-border-3 overflow-hidden">
              <Image
                src={imageSrc(block.url, 1200)}
                alt={block.alt || ''}
                fill
                sizes="(max-width:768px) 100vw, 760px"
                className="object-cover"
              />
            </div>
            {block.caption && (
              <figcaption className="mt-3 text-sm text-on-surface-variant">
                {block.caption}
              </figcaption>
            )}
          </figure>,
        );
      }
      i += 1;
      continue;
    }

    if (block.listItem) {
      const listType = block.listItem;
      const items: Extract<PortableTextBlock, { _type: 'block' }>[] = [];
      while (i < blocks.length) {
        const curr = blocks[i];
        if (curr._type === 'block' && curr.listItem === listType) {
          items.push(curr);
          i += 1;
        } else {
          break;
        }
      }
      const Tag = listType === 'number' ? 'ol' : 'ul';
      rendered.push(
        <Tag
          key={`list-${i}`}
          className={
            'my-6 space-y-2 pl-6 text-body-lg text-on-surface-variant leading-relaxed ' +
            (listType === 'number' ? 'list-decimal' : 'list-disc')
          }
        >
          {items.map((item, idx) => (
            <li key={item._key ?? idx}>{renderSpans(item.children, item.markDefs)}</li>
          ))}
        </Tag>,
      );
      continue;
    }

    const content = renderSpans(block.children, block.markDefs);
    const key = block._key ?? i;

    if (block.style === 'h2') {
      rendered.push(
        <h2
          key={key}
          className="font-display font-extrabold text-[clamp(1.6rem,3vw,2.2rem)] leading-tight tracking-[-0.03em] text-[#120d0b] mt-10 mb-4"
        >
          {content}
        </h2>,
      );
    } else if (block.style === 'h3') {
      rendered.push(
        <h3
          key={key}
          className="font-display font-bold text-headline-sm text-[#120d0b] mt-8 mb-3"
        >
          {content}
        </h3>,
      );
    } else if (block.style === 'blockquote') {
      rendered.push(
        <blockquote
          key={key}
          className="my-8 border-l-4 border-[#9a1e14] pl-6 italic text-body-lg text-[#120d0b] leading-relaxed"
        >
          {content}
        </blockquote>,
      );
    } else {
      rendered.push(
        <p key={key} className="my-5 text-body-lg text-on-surface-variant leading-relaxed">
          {content}
        </p>,
      );
    }

    i += 1;
  }

  return <div className="max-w-3xl">{rendered}</div>;
}
