import assert from 'node:assert/strict'
import {shouldSyncPublished} from '../shared/archive-events.mjs'
assert(!shouldSyncPublished({collection:'posts',content:{status:'draft'}},'save'))
assert(!shouldSyncPublished({collection:'posts',content:{status:'scheduled'}},'save'))
assert(!shouldSyncPublished({collection:'posts',content:{status:'published',draftRevisionId:'private',liveRevisionId:'public'}},'save'))
assert(shouldSyncPublished({collection:'posts',content:{status:'published',draftRevisionId:'new-public',liveRevisionId:'new-public'}},'publish'))
assert(shouldSyncPublished({collection:'posts',content:{status:'published',liveRevisionId:'public'}},'save'))
assert(shouldSyncPublished({collection:'posts',content:{status:'draft'}},'unpublish'))
assert(!shouldSyncPublished({collection:'users',content:{status:'published'}},'publish'))
console.log('Publication/live saves signal; private drafts, scheduled drafts and staged edits do not.')
