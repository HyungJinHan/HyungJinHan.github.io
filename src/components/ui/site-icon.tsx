"use client";

import { Icon } from "@/components/icons";
import { useImageFailure } from "@/hooks/use-image-failure";
import { skillsImage } from "@/lib/skills";

type SiteIconProps = { icon?: string; size: number };

/** 사이트 아이콘. 모르는 사이트이거나 그림을 받지 못하면 링크 모양이 나온다 */
export const SiteIcon = ({ icon, size }: SiteIconProps) => (icon ? <SiteImage key={icon} icon={icon} size={size} /> : <Icon name="share" size={size} />);

function SiteImage({ icon, size }: Required<SiteIconProps>) {
  const { failed, image } = useImageFailure();
  if (failed) return <Icon name="share" size={size} />;
  return <img {...image} src={skillsImage([icon])} alt="" width={size} height={size} decoding="async" className="shrink-0" />;
}
