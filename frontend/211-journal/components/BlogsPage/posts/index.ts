import type { Post } from "../types";
import { fourPrinciplesOfOop } from "./four-principles-of-oop";
import { why211Journal } from "./why-211-journal";

/** Every post, newest first by its date. The list of posts shows them in this order, the home page shows the first one. */
export const posts: Post[] = [fourPrinciplesOfOop, why211Journal].sort((a, b) => b.date.localeCompare(a.date));
