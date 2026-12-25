import { useTranslation } from "react-i18next";

export const ChangedDot = () => {
  const { t } = useTranslation();
  const label = t("아직 올리지 않은 변경");
  return <span role="img" aria-label={label} title={label} className="inline-block size-2 shrink-0 rounded-full bg-syntax-number align-middle" />;
};
