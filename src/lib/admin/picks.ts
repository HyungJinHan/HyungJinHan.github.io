import type { Change } from "./changes";
import { createStore } from "./store";

type Pick = { id: string; kind: Change["kind"]; savedAt: number };

/** «올릴 것»에 담은 것. 고치려고 담은 글을 그 뒤에 지우기로 했으면 다시 담아야 한다 */
export const pickStore = createStore<Pick>("admin-pick:", (pick) => (pick.kind ? pick : null));

export const pick = (changes: Change[]) => {
  for (const { id, kind } of changes) pickStore.save({ id, kind, savedAt: Date.now() });
};
export const unpick = (changes: { id: string }[]) => {
  for (const { id } of changes) pickStore.remove(id);
};

export const isPicked = ({ id, kind }: Change, picks: Pick[]) => picks.some((item) => item.id === id && item.kind === kind);
