import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeCpu, parseCode, ramLimit, read, toCode } from '../web/spec.js';

const has = (text, expected) => {
  const spec = read(text);
  for (const [k, v] of Object.entries(expected)) assert.deepEqual(spec[k], v, `${text}: ${k} is ${spec[k]}, not ${v}`);
};

test('What people type', () => {
  has('ThinkPad T430 i5-3320M 8GB 500GB HDD', { model: 'ThinkPad T430', cpu: 'Intel Core i5-3320M', year: 2012, ram: 8, disk: 500, ssd: false, arch: 'x64', win11: false });
  has('AMD A6-6310 4 gigas de ram 1TB disco duro', { cpu: 'AMD A6-6310', ram: 4, disk: 1000, ssd: false, sse41: true });
  has('Laptop vieja HP 2009, 3 GB de memoria', { ram: 3, year: 2009, uefi: false });
  has('Acer Aspire, Celeron N4020, 4GB RAM, 64GB eMMC', { model: 'Acer Aspire', ram: 4, disk: 64, ssd: true, win11: true });
  has('Lenovo Ryzen 5 3500U 8 GB RAM 256 GB SSD', { ram: 8, disk: 256, ssd: true, win11: true, year: 2019 });
  has('Toshiba Satellite 512MB RAM Pentium M 40GB', { model: 'Toshiba Satellite', ram: 0.5, disk: 40, arch: 'x86' });
});

test('Sizes in any order', () => {
  has('8GB 256GB', { ram: 8, disk: 256 });
  has('256GB SSD 8GB', { ram: 8, disk: 256, ssd: true });
  has('i7-8550U 16GB SSD 512GB', { ram: 16, disk: 512, ssd: true });
  has('RAM 6GB, 1TB HDD', { ram: 6, disk: 1000, ssd: false });
  has('16GB RAM', { ram: 16, disk: null });
});

test('Processors: generation, year and what they can run', () => {
  const cpu = (t) => decodeCpu(t);
  assert.equal(cpu('Intel(R) Core(TM) i7-8550U CPU @ 1.80GHz').year, 2017);
  assert.equal(cpu('i5-1135G7').year, 2020);
  assert.equal(cpu('i5-1235U').year, 2022);
  assert.equal(cpu('i7-10510U').win11, true);
  assert.equal(cpu('i7-7700HQ').win11, false);
  assert.equal(cpu('i5 520M').year, 2010);
  assert.equal(cpu('Intel(R) Core(TM)2 Duo CPU T7250 @ 2.00GHz').sse41, false);
  assert.equal(cpu('Core 2 Duo P8600').sse41, true);
  assert.equal(cpu('Dell Inspiron T7250 2GB').name, 'Intel Core 2 T7250');
  assert.equal(cpu('ThinkPad T430 8GB'), null, 'a model, not a processor');
  assert.equal(cpu('Core 2 Duo T6600').sse41, null, 'sold with and without it');
  assert.equal(cpu('Intel(R) Atom(TM) CPU N270 @ 1.60GHz').arch, 'x86');
  assert.equal(cpu('Atom N450').arch, 'x64');
  assert.equal(cpu('Intel Celeron N3350').win11, false);
  assert.equal(cpu('AMD E-450 APU').sse41, false);
  assert.equal(cpu('Core m3-7Y30').name, 'Intel Core m3');
  assert.equal(cpu('Pentium 4 2.8GHz').arch, 'x86');
  assert.equal(cpu('MacBook Air M1 8GB').arch, 'arm');
  assert.equal(cpu('a nice laptop'), null);
});

test('What we do not know stays unknown', () => {
  has('Sony Vaio', { model: 'Sony Vaio', ram: null, disk: null, ssd: null, year: null, arch: null, cpu: null });
  has('laptop 2012 i5-3320M', { uefi: null });
});

test('The reader line survives the trip and beats the guesses', () => {
  const spec = parseCode('model=LENOVO%20T430&cpu=Intel(R)%20Core(TM)%20i5-3320M&bits=64&cores=2&ram=8&maxram=16&slots=2&used=1&disk=256&ssd=1&uefi=1');
  assert.equal(spec.cpu, 'Intel Core i5-3320M');
  assert.equal(spec.uefi, true);
  assert.deepEqual([spec.maxRam, spec.slots, spec.usedSlots], [16, 2, 1]);
  assert.deepEqual(parseCode(toCode(spec)), spec);
  assert.equal(parseCode('cpu=Core(TM)2%20T7250&sse41=1').sse41, true);
  assert.equal(parseCode('hello'), null);
});

test('Nonsense from the address bar is harmless', () => {
  const spec = parseCode('cpu=%3Cscript%3E&ram=lots&disk=-1e999&model=' + 'x'.repeat(500));
  assert.equal(spec.ram, null);
  assert.equal(spec.disk, null);
  assert.ok(spec.model.length <= 60);
});

test('Memory suggestions fit the age of the laptop', () => {
  assert.equal(ramLimit(read('HP Mini Atom N270 1GB')), 4);
  assert.equal(ramLimit(read('i5-3320M 4GB')), 8);
  assert.equal(ramLimit(read('i5-6200U 4GB')), 16);
});
