// 将静态项目打成可单独发送的 HTML。无需安装第三方包。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { Buffer } from 'node:buffer';

const root = new URL('../', import.meta.url);
const read = (name) => readFileSync(new URL(name, root), 'utf8').replace(/\r\n/g, '\n');
const dataUri = (file, mime) =>
  'data:' + mime + ';base64,' + readFileSync(new URL(file, root)).toString('base64');

let html = read('index.html');
html = html.replace('href="assets/icon.svg"', () =>
  'href="' + dataUri('assets/icon.svg', 'image/svg+xml') + '"'
);
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, path) =>
  '<style>\n' + read(path) + '</style>'
);
html = html.replace(/<script defer src="([^"]+)"><\/script>/g, (_, path) => {
  let body = read(path);
  if (path === 'src/portraits.js') {
    body = body.replace(/assets\/characters\/[\w-]+\.webp/g, file => dataUri(file, 'image/webp'));
  }
  if (path === 'src/icons.js') {
    body = '/*\n' + read('licenses/lucide.txt') + '\n*/\n' + body;
  }
  return '<script>\n' + body.replace(/<\/script/gi, '<\\/script') + '</script>';
});

// 内联脚本需在页面节点创建完毕后执行。
const scripts = html.match(/<script>[\s\S]*?<\/script>/g);
if (!scripts?.length || /<script[^>]* src=|<link rel="stylesheet"/.test(html)) {
  throw new Error('入口结构已改变，请核对脚本和样式是否全部打包。');
}
html = html.replace(/<script>[\s\S]*?<\/script>/g, '').replace('</body>', () => scripts.join('\n') + '\n  </body>');
mkdirSync(new URL('dist/', root), { recursive: true });
writeFileSync(new URL('dist/linjing-clinic.html', root), html);
console.log('已生成 dist/linjing-clinic.html');

