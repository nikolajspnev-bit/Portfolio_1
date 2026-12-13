// Rendert mietbedingungen.html als A4-PDF und legt ausfüllbare Felder auf die markierten Kästen.
const { chromium } = require('playwright');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const BG = rgb(0.984, 0.98, 0.973);
const fs = require('fs');
const DIR = __dirname;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 794, height: 1123 } });
  await p.goto('file://' + DIR + '/mietbedingungen.html');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  const boxes = await p.evaluate(() => {
    const pages = [...document.querySelectorAll('.page')];
    const out = [];
    document.querySelectorAll('[data-field],[data-check]').forEach(el => {
      const pg = el.closest('.page'), pr = pg.getBoundingClientRect(), r = el.getBoundingClientRect();
      out.push({ name: el.dataset.field || el.dataset.check, check: !!el.dataset.check, page: pages.indexOf(pg),
        x: r.left - pr.left, y: r.top - pr.top, w: r.width, h: r.height, ph: pr.height });
    });
    const over = pages.map(pg => [...pg.children].some(c => c.getBoundingClientRect().bottom > pg.getBoundingClientRect().bottom + 1));
    return { out, over };
  });
  console.log('Seiten mit Überlauf:', boxes.over);
  await p.screenshot({ path: DIR + '/vorschau-1.png', clip: { x: 0, y: 0, width: 794, height: 1123 } });
  await p.screenshot({ path: DIR + '/vorschau-2.png', clip: { x: 0, y: 1123, width: 794, height: 1123 }, fullPage: true });
  const pdfBytes = await p.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await b.close();

  const doc = await PDFDocument.load(pdfBytes);
  doc.setTitle('Mietbedingungen Fotobox TRy-Booth');
  doc.setAuthor('TRy-Media');
  doc.setSubject('Mietbedingungen und Einverständniserklärung');
  doc.setCreator('TRy-Media');
  doc.setProducer('TRy-Media');
  const form = doc.getForm();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const k = 72 / 96; // CSS-Pixel → PDF-Punkte
  for (const f of boxes.out) {
    const pg = pages[f.page], H = pg.getHeight();
    // Feld etwas kleiner als der gezeichnete Kasten, damit Linie und Rahmen sichtbar bleiben
    const inset = f.check ? 1.2 : 0;
    const rect = { x: (f.x + inset) * k, y: H - (f.y + f.h - inset) * k + (f.check ? 0 : 1.2), width: (f.w - 2 * inset) * k, height: (f.h - 2 * inset) * k - (f.check ? 0 : 1.2), borderWidth: 0, backgroundColor: BG };
    if (f.check) {
      const cb = form.createCheckBox(f.name);
      cb.addToPage(pg, rect);
    } else {
      const tf = form.createTextField(f.name);
      tf.addToPage(pg, { ...rect, font });
      tf.setFontSize(f.h * k > 20 ? 11 : 9.5);
    }
  }
  form.updateFieldAppearances(font);
  fs.writeFileSync(DIR + '/TRy-Booth-Mietbedingungen.pdf', await doc.save());
  console.log('Felder:', boxes.out.length, 'Größe:', fs.statSync(DIR + '/TRy-Booth-Mietbedingungen.pdf').size, 'Bytes');
})();
