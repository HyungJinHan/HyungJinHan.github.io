"use client";

import { useId } from "react";
import { Switch } from "@/components/ui/switch";

type SwitchRowProps = { label: string; help: string; checked: boolean; onChange: (checked: boolean) => void };

/** 켜고 끄는 항목 한 줄 */
export function SwitchRow({ label, help, checked, onChange }: SwitchRowProps) {
  const id = useId();
  return (
    <div className="flex min-h-12 items-center gap-3 border-t py-1 lg:min-h-[42px] lg:py-0">
      <label htmlFor={id} className="flex-1 text-[15px] lg:text-sm">
        {label}
        <span id={`${id}-help`} className="block text-xs text-text-dim">
          {help}
        </span>
      </label>
      <Switch id={id} describedBy={`${id}-help`} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
