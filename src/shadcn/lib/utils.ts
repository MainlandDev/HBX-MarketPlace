// For CLIENT components (src/shadcn/ui/client): plain React in the browser, so class names are ordinary strings and clsx + tailwind-merge may run.
// Server components cannot use this: see ./server.ts.
import {clsx, type ClassValue} from "clsx";
import {twMerge} from "tailwind-merge";

/** Joins class names and resolves conflicting utilities (the last one wins), as shadcn's own `cn`. */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
