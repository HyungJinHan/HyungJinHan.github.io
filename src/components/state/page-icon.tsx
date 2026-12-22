import { Icon, MarkdownIcon, type IconName } from "@/components/icons";

export const PageIcon = ({ name }: { name: IconName | "markdown" }) =>
  name === "markdown" ? <MarkdownIcon size={11} /> : <Icon name={name} size={14} />;
