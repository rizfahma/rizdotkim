export type ReadingSession={version:1;path:string;title:string;progress:number;updatedAt:number}
export const readingSessionKey:string
export function readingSession(value:unknown,now?:number):ReadingSession|null
