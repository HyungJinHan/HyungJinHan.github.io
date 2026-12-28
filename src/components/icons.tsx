import type { SVGProps } from "react";

const PATHS = {
  files: (
    <><path d="M9.2 2h5.9L20 6.9V17a1.8 1.8 0 0 1-1.8 1.8h-9A1.8 1.8 0 0 1 7.4 17V3.8A1.8 1.8 0 0 1 9.2 2z"/><path d="M14.7 2.2v3.9a1.2 1.2 0 0 0 1.2 1.2h3.9M4 5.4v12.4A4.2 4.2 0 0 0 8.2 22h7.6"/></>
  ),
  home: (
    <><path d="M4 10.6a2 2 0 0 1 .64-1.46L11.2 3.1a1.2 1.2 0 0 1 1.6 0l6.56 6.04A2 2 0 0 1 20 10.6V19a1.5 1.5 0 0 1-1.5 1.5h-3a1.2 1.2 0 0 1-1.2-1.2V15a1 1 0 0 0-1-1h-2.6a1 1 0 0 0-1 1v4.3a1.2 1.2 0 0 1-1.2 1.2h-3A1.5 1.5 0 0 1 4 19z"/></>
  ),
  category: (
    <>
      <path d="M11.2 12.6V5A1.4 1.4 0 0 0 9.8 3.6H4A1.4 1.4 0 0 0 2.6 5v14.6A1.4 1.4 0 0 0 4 21h14.6a1.4 1.4 0 0 0 1.4-1.4V14a1.4 1.4 0 0 0-1.4-1.4h-16M11.2 12.6V21"/><path d="M16.9 2.4 21.3 6.8 16.9 11.2 12.5 6.8z"/>
    </>
  ),
  tag: (
    <><path d="M13.1 3.6h5.4a2 2 0 0 1 2 2V11a2 2 0 0 1-.6 1.4l-7.3 7.3a2 2 0 0 1-2.8 0l-5.5-5.5a2 2 0 0 1 0-2.8l7.4-7.2a2 2 0 0 1 1.4-.6z"/><path d="M16.6 7.5h.01" strokeWidth={2.6}/></>
  ),
  archive: (
    <><path d="M4 3.8h16a1.3 1.3 0 0 1 1.3 1.3v2.2A1.3 1.3 0 0 1 20 8.6H4a1.3 1.3 0 0 1-1.3-1.3V5.1A1.3 1.3 0 0 1 4 3.8zM4.2 8.6V17a3.4 3.4 0 0 0 3.4 3.4h8.8a3.4 3.4 0 0 0 3.4-3.4V8.6M10 12.6h4"/></>
  ),
  terminal: (
    <>
      <path d="M4 5h16v14H4z"/><path d="M7.5 9.5l2.5 2.5-2.5 2.5"/><path className="cursor" d="M12.5 15h4"/>
    </>
  ),
  info: (
    <><circle cx="12" cy="12" r="9.3"/><path d="M12 11.2v5.3"/><path d="M12 7.7h.01" strokeWidth={2.4}/></>
  ),
  search: (
    <><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></>
  ),
  settings: (
    <><circle cx="12" cy="12" r="2.6"/><path d="M9.67 5.82L10.13 2.79L13.87 2.79L14.33 5.82L16.19 6.90L19.04 5.78L20.91 9.01L18.51 10.93L18.51 13.07L20.91 14.99L19.04 18.22L16.19 17.10L14.33 18.18L13.87 21.21L10.13 21.21L9.67 18.18L7.81 17.10L4.96 18.22L3.09 14.99L5.49 13.07L5.49 10.93L3.09 9.01L4.96 5.78L7.81 6.90z"/></>
  ),
  sliders: (
    <><path d="M3.5 7h9.7M17.6 7h2.9M3.5 17h2.9M10.8 17h9.7"/><circle cx="15.4" cy="7" r="2.2"/><circle cx="8.6" cy="17" r="2.2"/></>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9z"/>
    </>
  ),
  menu: (
    <>
      <path d="M4 6h16M4 12h16M4 18h16"/>
    </>
  ),
  sidebar: (
    <><path d="M5 3.5h14A2.5 2.5 0 0 1 21.5 6v12a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 18V6A2.5 2.5 0 0 1 5 3.5zM9.5 3.5v17"/></>
  ),
  outline: (
    <><path d="M8.5 6H21M8.5 12H21M8.5 18H21"/><path d="M4 6h.01M4 12h.01M4 18h.01" strokeWidth={2.8}/></>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 1 0-2.3 6.7M20 5v6h-6"/>
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12M18 6L6 18"/>
    </>
  ),
  chevron: (
    <>
      <path d="M9 5l7 7-7 7"/>
    </>
  ),
  expand: (
    <>
      <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>
    </>
  ),
  shrink: (
    <>
      <path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>
    </>
  ),
  calendar: (
    <>
      <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>
    </>
  ),
  folder: (
    <>
      <path d="M3 6h7l2 2h9v11H3z"/>
    </>
  ),
  commit: (
    <>
      <circle cx="12" cy="12" r="3.6" />
      <path d="M3 12h5.4M15.6 12H21" />
    </>
  ),
  branch: (
    <><circle cx="7" cy="4.7" r="2.8"/><circle cx="7" cy="19.3" r="2.8"/><circle cx="17.3" cy="8.4" r="2.8"/><path d="M7 7.5v9M17.3 11.2c0 1.8-1.4 3.1-3.2 3.1H9.9A3 3 0 0 0 7 16.5"/></>
  ),
  code: (
    <>
      <path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>
    </>
  ),
  copy: (
    <>
      <path d="M9 4h6v3H9zM6 5h3M15 5h3v15H6V5"/>
    </>
  ),
  collapse: (
    <>
      <path d="M8 8V4h12v12h-4M4 8h12v12H4zM7 14h6"/>
    </>
  ),
  external: (
    <>
      <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>
    </>
  ),
  back: (
    <>
      <path d="M15 5l-7 7 7 7" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  minus: (
    <>
      <path d="M5 12h14" />
    </>
  ),
  pen: (
    <>
      <path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
    </>
  ),
  image: (
    <>
      <path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6" />
      <circle cx="15.5" cy="9.5" r="1.2" />
    </>
  ),
  undo: (
    <>
      <path d="M8 4L3.5 8.5 8 13M4 8.5h10a5.5 5.5 0 0 1 0 11H8" />
    </>
  ),
  redo: (
    <>
      <path d="M16 4l4.5 4.5L16 13M20 8.5H10a5.5 5.5 0 0 0 0 11h6" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
    </>
  ),
  outdent: (
    <>
      <path d="M4 5h16M11 10h9M11 14h9M4 19h16M7 9.5l-3 2.5 3 2.5" />
    </>
  ),
  indent: (
    <>
      <path d="M4 5h16M11 10h9M11 14h9M4 19h16M4 9.5l3 2.5-3 2.5" />
    </>
  ),
  list: (
    <><path d="M8.5 6H21M8.5 12H21M8.5 18H21"/><path d="M4 6h.01M4 12h.01M4 18h.01" strokeWidth={2.8}/></>
  ),
  check: (
    <>
      <path d="M5 13l4 4L19 7" />
    </>
  ),
  lock: (
    <>
      <path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l9-9M16 7l3 3" />
    </>
  ),
  sync: (
    <>
      <path d="M20 11a8 8 0 0 0-14.5-4L3 9.5M3 4v5.5h5.5M4 13a8 8 0 0 0 14.5 4l2.5-2.5M21 20v-5.5h-5.5" />
    </>
  ),
  offline: (
    <>
      <path d="M2 8.5a15 15 0 0 1 6-3.3M22 8.5a15 15 0 0 0-9-4M5 12a10 10 0 0 1 4-2.4M19 12a10 10 0 0 0-3-2M8.5 15.5a5 5 0 0 1 7 0M12 19v.1M3 3l18 18" />
    </>
  ),
  bug: (
    <>
      <path d="M8 9a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0zM8 9h8M9.5 5.5L8 3M14.5 5.5L16 3M8 11H4M8 14l-3.5 2.5M16 11h4M16 14l3.5 2.5" />
    </>
  ),
  news: (
    <>
      <path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7.5 9h6M7.5 12.5h6M7.5 16h4" />
    </>
  ),
  talk: (
    <>
      <path d="M4 5h16v11H11l-4.5 4v-4H4z" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.5v.1" />
    </>
  ),
  arrow: (
    <>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  share: (
    <>
      <path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1" />
      <path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" />
    </>
  ),
};

export type IconName = keyof typeof PATHS;

type IconProps = SVGProps<SVGSVGElement> & { name: IconName; size?: number };

export function Icon({ name, size = 18, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
      {...props}
    >
      {PATHS[name]}
    </svg>
  );
}

export function FolderIcon({ size = 16 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" className="shrink-0 fill-folder">
      <path d="M2 5h8l2 3h10v12H2z" />
    </svg>
  );
}

export function GitHubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" fill="currentColor" className="shrink-0">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"/>
    </svg>
  );
}

export function MarkdownIcon({ size = 10 }: { size?: number }) {
  return (
    <span aria-hidden="true" className="shrink-0 font-mono font-bold text-file" style={{ fontSize: size }}>
      M↓
    </span>
  );
}
