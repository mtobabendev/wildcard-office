import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bindViewportPlayback } from '../src/components/listing/viewport-video-playback.js';

test('listing video defers source, plays only in view and releases offscreen', () => {
  const attrs = new Map();
  const video = {
    paused: true, muted: false, getAttribute: k => attrs.get(k) ?? null,
    setAttribute: (k,v) => attrs.set(k,v), removeAttribute: k => attrs.delete(k),
    play(){ this.paused=false; return Promise.resolve(); }, pause(){ this.paused=true; },
    load(){}, addEventListener(){}, removeEventListener(){}
  };
  let intersect;
  class Observer {
    constructor(fn){ intersect = ratio => fn([{target:video,isIntersecting:ratio>0,intersectionRatio:ratio}]); }
    observe(){} disconnect(){}
  }
  const page={hidden:false,addEventListener(){},removeEventListener(){}};
  const dispose=bindViewportPlayback(video,'/fixture.mp4',{page,Observer,releaseOffscreen:true});
  assert.equal(video.getAttribute('src'),null);
  intersect(1);
  assert.equal(video.getAttribute('src'),'/fixture.mp4');
  assert.equal(video.paused,false);
  assert.equal(video.muted,true);
  intersect(0);
  assert.equal(video.paused,true);
  assert.equal(video.getAttribute('src'),null);
  dispose();
  const component=readFileSync(new URL('../src/components/listing/ListingVideo.jsx',import.meta.url),'utf8');
  assert.match(component,/muted loop playsInline controls=\{false\} preload="none"/);
});
