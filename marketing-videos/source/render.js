// usage: node render.js <w> <h> <out.mp4|stills:t1,t2,..> [fps]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
(async () => {
  const [w, h, out, fpsArg] = process.argv.slice(2);
  const W = +w, H = +h, fps = +(fpsArg || 30);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: +(process.env.SS || 1) });
  await page.goto('file://' + path.join(__dirname, 'ad.html') + `?w=${W}&h=${H}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const dur = await page.evaluate(() => window.DUR);
  fs.writeFileSync(path.join(__dirname, 'audio_cues.json'), JSON.stringify(await page.evaluate(() => window.AUDIO)));
  if (out.startsWith('frames:')) { // frames:<dir>:<from>:<to>  writes q95 JPEGs, for parallel workers
    const [, dir, from, to] = out.split(':'); fs.mkdirSync(dir, { recursive: true });
    for (let i = +from; i < Math.min(+to, Math.round(dur * fps)); i++) {
      const f = path.join(dir, String(i).padStart(5, '0') + '.jpg'); if (fs.existsSync(f)) continue;
      await page.evaluate(t => window.render(t), i / fps);
      await page.screenshot({ path: f + '.tmp', type: 'jpeg', quality: 95, timeout: 120000 }); fs.renameSync(f + '.tmp', f);
      if (i % 30 === 0) console.log(`${W}x${H} frame ${i}`);
    }
    await browser.close(); return;
  }
  if (out.startsWith('stills:')) {
    const ts = out.slice(7).split(',').map(Number);
    fs.mkdirSync(path.join(__dirname, 'stills'), { recursive: true });
    for (const t of ts) {
      await page.evaluate(t => window.render(t), t);
      await page.screenshot({ path: path.join(__dirname, 'stills', `${W}x${H}_${t.toFixed(2)}.png`) });
    }
  } else {
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
      '-vf', `scale=${W}:${H}:flags=lanczos,noise=alls=3:allf=t`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-tune', 'film', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.round(dur * fps);
    for (let i = 0; i < n; i++) {
      await page.evaluate(t => window.render(t), i / fps);
      const buf = await page.screenshot({ type: 'png' });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 120 === 0) console.log(`${W}x${H} frame ${i}/${n}`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})();
