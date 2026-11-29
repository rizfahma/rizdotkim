import {resolvePublishedPost} from './post-identity'
export async function isPublishedPost(post:string,env:{DB:D1Database}){return Boolean(await resolvePublishedPost(post,env))}
