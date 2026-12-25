import Link from "next/link";
import { EditorPage } from "@/components/editor/editor-page";
import { Icon } from "@/components/icons";
import { ReleaseSections, ReleaseVersion } from "@/components/template/release-sections";
import { VersionList } from "@/components/template/version-list";
import { T } from "@/components/ui/t";
import { template, templateLinks } from "@/config/template";
import { t } from "@/lib/i18n";
import { RECENT_COUNT, RELEASES } from "@/lib/releases";
import { pageMetadata } from "@/lib/seo/metadata";
import { releaseId } from "@/lib/template/versions";

const TITLE = "릴리스 노트";

export const metadata = pageMetadata({ path: "/releases/", title: t(TITLE), description: t("{{name}}가 바뀔 때마다 적는 기록", { name: template.name }) });

const recent = RELEASES.slice(0, RECENT_COUNT);

export default function ReleasesPage() {
  return (
    <EditorPage
      title={<T k={TITLE} />}
      icon={<Icon name="news" size={14} />}
      crumbs={[{ label: <T k={TITLE} /> }]}
      aside={
        <>
          <VersionList releases={recent.map(({ version, date }) => ({ version, date }))} />
          <h2 className="mb-3 text-[13px] font-bold text-heading"><T k="바뀐 것이 이상한가요?" /></h2>
          <Link href="/contact/" className="inline-flex items-center gap-[7px] text-[13px] text-link hover:underline">
            <Icon name="talk" size={15} />
            <T k="문의하기" />
          </Link>
        </>
      }
    >
      <div className="max-w-[720px]">
        <h1 className="mb-1.5 text-[26px] leading-[1.3] font-medium text-heading lg:text-[28px]"><T k={TITLE} /></h1>
        <p className="mb-6 text-[15px] text-text-dim lg:mb-7"><T k="{{name}}가 바뀔 때마다 여기에 적습니다." values={{ name: template.name }} /></p>
        {recent.map((release, index) => (
          <section key={release.version} id={releaseId(release.version)} className="scroll-mt-24 border-t pt-5 pb-6 lg:pt-[22px] lg:pb-7">
            <ReleaseVersion release={release}>{index === 0 && <span className="font-sans text-[13px] text-syntax-string"><T k="최신" /></span>}</ReleaseVersion>
            <h2 className="mt-1.5 text-xl leading-[1.4] font-bold text-heading lg:text-[21px]"><T k={release.title} /></h2>
            <ReleaseSections release={release} />
          </section>
        ))}
        {RELEASES.length > RECENT_COUNT && (
          <a
            href={templateLinks.olderReleases}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[52px] items-center justify-between border-y px-1 text-base text-link transition-colors hover:bg-hover lg:h-10 lg:text-[15px]"
          >
            <T k="이전 버전은 GitHub에서 보기" />
            <Icon name="external" size={15} />
          </a>
        )}
      </div>
    </EditorPage>
  );
}
