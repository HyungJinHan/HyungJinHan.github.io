"use client";

import { Switch as Radix } from "radix-ui";

type SwitchProps = { id: string; describedBy?: string; checked: boolean; disabled?: boolean; onCheckedChange: (checked: boolean) => void };

export const Switch = ({ describedBy, ...props }: SwitchProps) => (
  <Radix.Root
    aria-describedby={describedBy}
    className="relative h-[22px] w-[38px] shrink-0 rounded-full border border-field-line bg-field transition-colors disabled:cursor-default disabled:opacity-45 before:absolute before:-inset-[11px] data-[state=checked]:border-primary data-[state=checked]:bg-primary"
    {...props}
  >
    <Radix.Thumb className="block size-3.5 translate-x-[3px] rounded-full bg-text-dim transition data-[state=checked]:translate-x-[19px] data-[state=checked]:bg-white" />
  </Radix.Root>
);
