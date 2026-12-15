import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// false on the server and for the first client render of prerendered HTML, true from then on (and right away on
// in-app navigation). Use it for anything the prerendered page cannot know: the query string, today's date.
export default function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
