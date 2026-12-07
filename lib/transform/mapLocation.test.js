import { describe, it, expect } from 'vitest';
import mapLocation from './mapLocation.js';

describe('mapLocation', () => {
  it('always returns null — the fixed location is set directly in mapEvent', () => {
    expect(mapLocation()).toBeNull();
    expect(mapLocation({ anything: true })).toBeNull();
  });
});
