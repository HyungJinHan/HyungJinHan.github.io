import { BlogShell } from "@/components/editor/blog-shell";

export default function BlogLayout({ children }: LayoutProps<"/">) {
  return <BlogShell>{children}</BlogShell>;
}
