import assert from 'node:assert/strict'
import {Coordinator} from '../workers/public-archive/coordinator.ts'
let clock=1000,id=0,run=null,dispatches=[],fail=false,afterDispatch=null
const store={value:undefined,alarm:null,async get(){return structuredClone(this.value)},async put(_key,value){this.value=structuredClone(value)},async getAlarm(){return this.alarm},async setAlarm(t){this.alarm=t},async deleteAlarm(){this.alarm=null},async transaction(fn){return fn(this)}}
const jobs={async dispatch(signal){dispatches.push(signal);if(afterDispatch)await afterDispatch();if(fail)throw Error('ambiguous HTTP failure')},async find(){return run}}
const c=new Coordinator(store,jobs,()=>clock,()=>String(++id))
await c.changed();await c.changed();assert.equal(store.alarm,11000);const latest=store.value.pending;await c.alarm();assert.equal(dispatches.length,1);assert.equal(store.value.flight.generation,latest)
// A new public change arriving while the workflow runs must remain dirty.
await c.changed();run={status:'completed',conclusion:'success'};await c.alarm();assert(store.value.pending);assert.equal(store.value.flight,null);assert.equal(store.alarm,11000)
run=null;await c.alarm();assert.equal(dispatches.length,2);run={status:'completed',conclusion:'success'};await c.alarm();assert.equal(store.value.pending,null);assert.equal(store.alarm,null)
// HTTP timeout after acceptance: reconcile by run name instead of duplicating.
fail=true;run=null;await c.changed();await c.alarm();const sent=dispatches.length;run={status:'in_progress',conclusion:null};clock+=30000;await c.alarm();assert.equal(dispatches.length,sent);assert(store.value.flight)
run={status:'completed',conclusion:'failure'};await c.alarm();assert(store.value.pending);assert.equal(store.value.flight,null);assert.equal(store.value.attempts,1);assert.equal(store.alarm,clock+60000)
// A change received while dispatch HTTP is pending survives its completion.
fail=false;run=null;afterDispatch=async()=>{await c.changed()};await c.alarm();assert.notEqual(store.value.flight.generation,store.value.pending);afterDispatch=null;run={status:'completed',conclusion:'success'};await c.alarm();assert(store.value.pending)
assert(!JSON.stringify(store.value).includes('content'));console.log('Durable debounce, concurrent updates, workflow completion, ambiguous dispatch and failure retry passed.')

run=null;await c.alarm();store.alarm=null;await c.changed();assert.equal(store.alarm,clock+10000,'A new publication wakes a suspended in-flight check')
