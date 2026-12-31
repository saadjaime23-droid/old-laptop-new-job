import test from 'node:test';
import assert from 'node:assert/strict';
import { assume, decodeCpu, parseCode, ramLimit, read, toCode, withCpu, withYear } from '../web/spec.js';
import { decodeModel } from '../web/models.js';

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

test('A name that looks like something else', () => {
  // The x360 is not a ThinkPad, the HP 2000 is not from the year 2000 and neither is Intel's HD 2000.
  for (const text of ['HP Pavilion x360', 'Asus X550LA', 'Asus T300 Chi', 'Acer T230H', 'HP 2000 Notebook PC', 'HP 2000-2b19WM']) has(text, { year: null, arch: null });
  has('HP Pavilion x360 14 i5-8250U 8GB', { year: 2017, win11: true });
  has('HP 2000 Notebook PC', { model: 'HP 2000 Notebook PC' });
  has('Intel Core i5-2410M Intel HD 2000 4GB', { year: 2011, ram: 4 });
  has('laptop 2000', { year: 2000 });
  for (const text of ['T430', 'Lenovo T430', 'ThinkPad T430 GeForce GT 730M']) has(text, { year: 2012, sse41: true });
  has('MacBook Air M2 8GB 256GB', { year: 2022, arch: 'arm' });
  has('MacBook Pro M3', { year: 2023 });
  has('Selling my old HP laptop, works great! i3-2350M 4GB 500GB HDD', { model: 'HP laptop', year: 2011 });
  has('Del Latitud 7490 disco solido 240gb', { model: 'Dell Latitude 7490', ssd: true, disk: 240 });
});

test('Sizes in any order', () => {
  has('8GB 256GB', { ram: 8, disk: 256 });
  has('256GB SSD 8GB', { ram: 8, disk: 256, ssd: true });
  has('i7-8550U 16GB SSD 512GB', { ram: 16, disk: 512, ssd: true });
  has('RAM 6GB, 1TB HDD', { ram: 6, disk: 1000, ssd: false });
  has('16GB RAM', { ram: 16, disk: null });
});

test('The way people and shops say it, in both languages', () => {
  has('i5 8va gen 8 de ram ssd 480', { cpu: 'Intel Core i5 (gen 8)', year: 2017, ram: 8, disk: 480, ssd: true, win11: true });
  has('Vendo laptop Dell core i3 6ta gen 4gb ram 500gb disco duro windows 10', { model: 'laptop Dell', year: 2015, ram: 4, disk: 500, ssd: false, win11: false });
  has('laptop hp core i7 cuarta generación 16 gb ram 1 tera', { model: 'laptop hp', year: 2013, ram: 16, disk: 1000 });
  has('Lenovo 8th Gen Intel Core i5, 16GB, 512GB SSD', { year: 2017, ram: 16, disk: 512, win11: true });
  has('HP Pavilion i5 11a generación 8 RAM 256 SSD', { year: 2020, ram: 8, disk: 256, ssd: true });
  has('i7 gen 10 16gb', { year: 2019, ram: 16 });
  has('core i5 décima generación', { year: 2019, win11: true });
  has('laptop hp de 2015 con 4 de ram', { model: 'laptop hp', year: 2015, ram: 4 });
  has('laptop 2009 3 gigas', { year: 2009, ram: 3 });
  has('Pentium 4 512mb 40gb', { ram: 0.5, disk: 40, arch: 'x86' });
  has('Toshiba 2 gigas de ram 500 de disco', { ram: 2, disk: 500 });
  has('MacBook Pro Retina mid 2014 16GB', { model: 'MacBook Pro Retina', year: 2014, ram: 16 });
  // The generation of the laptop is not that of its processor.
  has('ThinkPad T14 Gen 2 i5', { year: 2021, cpu: 'Intel Core i5' });
  has('HP 14 con 4 de ram', { ram: 4, disk: null });
});

test('Slips of the finger', () => {
  has('Dell Lattitude 7490', { model: 'Dell Latitude 7490', year: 2018 });
  has('dell inspirion 3521', { year: 2013 });
  has('think pad t 480', { model: 'ThinkPad t480', year: 2018 });
  has('hp elite book 840 g3', { year: 2016 });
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

test('The model alone gives the year', () => {
  const years = { 'Dell Latitude 7490': [2018], 'latitude e6420': [2011], 'Latitude 6420': [2011], 'Latitude 7640': [2023], 'Latitude 14 5400': [2008, 2019], 'Latitude 7440': [2013, 2023], 'Latitude E7440': [2013], 'Latitude D630': [2007], 'Precision 7670': [2022], 'Inspiron N5110': [2011], 'ThinkPad T430s': [2012], 'T480': [2018], 'ThinkPad E450': [2015], 'ThinkPad T14 Gen 3': [2022], 'X1 Carbon 6th gen': [2018], 'EliteBook 840 G3': [2016], 'HP EliteBook 8460p': [2011], 'ProBook 4530s': [2011], 'Eee PC 901': [2009] };
  for (const [model, expected] of Object.entries(years)) assert.deepEqual(decodeModel(model)?.years, expected, model);
  for (const unknown of ['Dell Latitude 7690', 'Latitude 8440', 'HP Pavilion 15', 'Sony Vaio', 'hola', '']) assert.equal(decodeModel(unknown), null, unknown);
});

test('A model is not mistaken for a processor', () => {
  for (const model of ['Inspiron N5110', 'Latitude D520', 'ThinkPad E450']) assert.equal(read(model).cpu, null, model);
  has('Latitude 7440 i5-1345U', { year: 2023, cpu: 'Intel Core i5-1345U' });
  has('Latitude 7440 i5-4300U', { year: 2013 });
  has('Latitude 7490 2019', { year: 2019 });
});

test('With only a year, the rest is filled with what was usual, and marked', () => {
  const { spec, guess, ask } = assume(read('Dell Latitude 7490'));
  assert.deepEqual([spec.ram, spec.disk, spec.ssd, spec.arch, ask], [8, 256, true, 'x64', null]);
  assert.ok(['ram', 'disk', 'ssd'].every((k) => guess.has(k)) && !guess.has('year'));
  const told = assume(read('Dell Latitude 7490 16GB 512GB SSD'));
  assert.deepEqual([told.spec.ram, told.spec.disk, told.guess.has('ram')], [16, 512, false]);
  assert.equal(assume(read('Acer Aspire One')).spec.arch, 'x86');
});

test('Laptops that never had a spinning drive are not given one', () => {
  for (const name of ['MacBook Air 2015', 'Surface Pro 4', 'XPS 13 9360', 'X1 Carbon 5th']) assert.equal(assume(read(name)).spec.ssd, true, name);
  assert.equal(assume(read('MacBook Pro 2012')).spec.ssd, false);
});

test('The generation survives the trip through the address', () => {
  const spec = read('i5 8va gen 8 de ram');
  assert.deepEqual([parseCode(toCode(spec)).cpu, parseCode(toCode(spec)).year], [spec.cpu, 2017]);
});

test('Without the year there is one question, and it depends on the laptop', () => {
  assert.equal(assume(read('Dell Latitude 7690')).ask, 'windows');
  assert.deepEqual(assume(read('Latitude 7440')).ask, [2013, 2023]);
  assert.equal(assume(read('MacBook Pro')).ask, 'mac');
  assert.equal(assume(read('MacBook Air M1')).ask, null);
});

test('Answers can be added and corrected', () => {
  const spec = withYear(read('Dell Latitude 7690'), 2010);
  assert.equal(assume(withYear(spec, 2022)).spec.win11, true);
  assert.equal(withCpu(spec, 'i5-8350U').win11, true);
  assert.equal(withCpu(spec, 'the fast one'), null);
});

test('A link to a laptop with only a model still works', () => {
  for (const text of ['Dell Latitude 7490', 'Latitude 7440', 'Dell Latitude 7690', 'laptop 2015']) assert.deepEqual(parseCode(toCode(read(text))), read(text), text);
});
