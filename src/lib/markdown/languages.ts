const NAMES: Record<string, string> = {
  bash: "Bash", c: "C", docker: "Dockerfile", html: "HTML", http: "HTTP", java: "Java", js: "JavaScript",
  json: "JSON", md: "Markdown", mermaid: "Mermaid", nix: "Nix", plaintext: "Text", sass: "Sass", sql: "SQL", text: "Text",
  ts: "TypeScript", yaml: "YAML",
};

export const languageName = (lang = "plaintext") => NAMES[lang] ?? lang.charAt(0).toUpperCase() + lang.slice(1);
