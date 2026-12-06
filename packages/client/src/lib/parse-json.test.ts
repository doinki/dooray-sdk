import { expect, test } from 'vitest';

import { parseJson } from './parse-json';

test('keeps integers beyond the safe range as strings and leaves everything else alone', () => {
  const json = String.raw`{"id":4006824347670772680,"neg":-4006824347670772680,"seq":12,"max":9007199254740991,"ratio":1.2345678901234567890,"at":1.5e3,"text":"id: 4006824347670772680, \"n\":4006824347670772680","ids":[4006824347670772680,1]}`;

  expect(parseJson(json)).toEqual({
    at: 1500,
    id: '4006824347670772680',
    ids: ['4006824347670772680', 1],
    max: 9_007_199_254_740_991,
    neg: '-4006824347670772680',
    ratio: 1.234_567_890_123_456_7,
    seq: 12,
    text: 'id: 4006824347670772680, "n":4006824347670772680',
  });
});
