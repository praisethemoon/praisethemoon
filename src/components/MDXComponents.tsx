import Link from 'next/link';
import React from 'react';
import CodeHighlight from './CodeHighlight';
// Optionally import a style for the syntax highlighter
// import { dark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Use appropriate HTML props for each element type
// A heading carries an id (src/lib/toc.ts gives it one), and a "#" after it
// that links to it: the address to copy when pointing someone at a section.
const heading = (Tag: 'h1' | 'h2' | 'h3' | 'h4') => {
  const Heading: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ id, children, ...props }) => (
    <Tag id={id} {...props}>
      {children}
      {id && (
        <a className="anchor" href={`#${id}`} aria-label="Link to this section">
          #
        </a>
      )}
    </Tag>
  );
  Heading.displayName = Tag;
  return Heading;
};
const H1 = heading('h1');
const H2 = heading('h2');
const H3 = heading('h3');
const H4 = heading('h4');
const H5: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = (props) => <h5 {...props} />;
const H6: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = (props) => <h6 {...props} />;

const P: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = (props) => <p className="mb-2" {...props} />;
const UL: React.FC<React.HTMLAttributes<HTMLUListElement>> = (props) => <ul className="list-disc pl-5 mb-2" {...props} />;
const LI: React.FC<React.HTMLAttributes<HTMLLIElement>> = (props) => <li {...props} />;
const A: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement>> = ({ href, children, ...props }) => (
    <Link href={href || ''} {...props}>{children}</Link>
);
const Table: React.FC<React.HTMLAttributes<HTMLTableElement>> = (props) => (
  <div className='overflow-x-auto'><table {...props} /></div>
);

const Thead: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = (props) => (
  <thead  {...props} />
);

const Tbody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = (props) => (
  <tbody {...props} />
);

const Tr: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = (props) => (
  <tr {...props} />
);

const Th: React.FC<React.HTMLAttributes<HTMLTableHeaderCellElement>> = (props) => (
  <th className="px-6 py-3 text-left text-xs font-medium  uppercase tracking-wider" {...props} />
);

const Td: React.FC<React.HTMLAttributes<HTMLTableDataCellElement>> = (props) => (
  <td className="px-6 py-4 whitespace-nowrap" {...props} />
);
const InlineCode: React.FC<React.HTMLAttributes<HTMLElement>> = (props) => <code {...props} />;
const blockAsCode = (props: React.HTMLAttributes<HTMLPreElement>) => <CodeHighlight code={props.children as any} language='typescript' />;
  

const MDXComponents = {
  h1: H1,
  h2: H2,
  h3: H3,
  h4: H4,
  h5: H5,
  h6: H6,
  p: P,
  ul: UL,
  li: LI,
  a: A,
  table: Table,
  thead: Thead,
  tbody: Tbody,
  tr: Tr,
  th: Th,
  td: Td,

  // Inline code: directly use InlineCode for `code` elements not inside `pre`
  code: InlineCode, 
  
  // Block code: use a wrapper around CodeHighlight for `pre` elements.
  // This assumes all `pre` elements contain code blocks.
  pre: (props: React.HTMLAttributes<HTMLPreElement> & { children: React.ReactElement }) => {
    // Extract className to find language class (e.g., "language-js")
    const languageClass = props.children.props.className || "";
    // Regex to extract the language from className
    const languageMatch = languageClass.match(/language-(\w+)/);
    // Default to "plaintext" if no language class is found
    const language = languageMatch ? languageMatch[1] : "plaintext";
    // The code is the inner text of the `code` element
    const code = props.children.props.children;

    return <CodeHighlight code={code} language={language} />;
  }
};

export default MDXComponents;
