import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { escapeCssAttr } from '../../src/config/css-escape';

describe('escapeCssAttr (CSS attribute selector escaping, Review Risk 9)', () => {
    test('escapes double quotes and backslashes for safe CSS interpolation', () => {
        assert.equal(escapeCssAttr('15" Bag'), '15\\" Bag');
        assert.equal(escapeCssAttr('Path\\Name "Quoted"'), 'Path\\\\Name \\"Quoted\\"');
    });

    test('leaves ordinary product names unchanged', () => {
        assert.equal(escapeCssAttr('Push It Messenger Bag'), 'Push It Messenger Bag');
        assert.equal(escapeCssAttr('Fusion Backpack'), 'Fusion Backpack');
    });
});
