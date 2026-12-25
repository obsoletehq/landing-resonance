import type {ElementType} from 'react';

interface HeadingProps {
  as?: ElementType;
  id?: string;
  /** Set in the regular weight; by default the first word, as in the app. */
  lead?: string;
  children: string;
  className?: string;
}

/** The app's section heading: a plain first word, the rest heavy and in the accent. */
export function Heading({as: Tag = 'h2', id, lead, children, className = ''}: HeadingProps) {
  const split = lead ? lead.length : children.indexOf(' ');
  return (
    <Tag id={id} className={`heading ${className}`}>
      {children.slice(0, split)} <b>{children.slice(split).trimStart()}</b>
    </Tag>
  );
}
