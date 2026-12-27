import type { ComponentProps } from "react";
import { FIELD } from "@/components/ui/field";
import { cn } from "@/lib/utils";

type TextFieldProps = Omit<ComponentProps<"input">, "onChange"> & { label: string; onValue: (value: string) => void };

/** 이름이 위에 붙은 한 줄 입력칸 */
export const TextField = ({ label, onValue, ...props }: TextFieldProps) => (
  <label className="mb-3.5 block flex-1 text-[13px] text-text-dim">
    {label}
    <input type="text" {...props} onChange={(event) => onValue(event.target.value)} className={cn(FIELD, "mt-[5px] block")} />
  </label>
);
