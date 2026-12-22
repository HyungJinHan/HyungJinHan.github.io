"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export const useIsMac = () =>
  useSyncExternalStore(
    subscribe,
    () => /Mac|iP/.test(navigator.platform),
    () => false,
  );
