import { readFileSync, writeFileSync } from 'node:fs';

// Используем только графический знак из исходного логотипа.
const logo = readFileSync('public/assets/img/logo.svg', 'utf8');
let favicon = logo;
for (const id of ['g20', 'g24', 'g28', 'g32']) {
  const group = new RegExp(`<g\\s+transform="[^"]+"\\s+id="${id}">[\\s\\S]*?<\\/g>`);
  if (!group.test(favicon)) throw new Error(`Не найдена группа ${id}`);
  favicon = favicon.replace(group, '');
}
// Исходные трансформации сохранены; квадрат охватывает знак целиком.
favicon = favicon
  .replace('viewBox="0 0 930.57733 338.48532"', 'viewBox="-60 -10 264 264"')
  .replace('height="338.48532"', 'height="64"')
  .replace('width="930.57733"', 'width="64"');
writeFileSync('public/favicon.svg', favicon);
