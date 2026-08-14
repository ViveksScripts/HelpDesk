import PDFDocument from 'pdfkit';
import fs from 'node:fs';

const BLUE = '#2563eb';
const DARK = '#0f172a';
const MUTED = '#64748b';
const OUT = 'CSJMU-Sahayak-Overview.pdf';

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 50, bottom: 50, left: 50, right: 50 },
  info: { Title: 'CSJMU Sahayak - Project Overview', Author: 'CSJMU Sahayak' },
  compress: true,
});
doc.pipe(fs.createWriteStream(OUT));

const W = doc.page.width - 100;

// Title
doc.font('Helvetica-Bold').fontSize(21).fillColor(BLUE)
  .text('CSJMU Sahayak \u2014 Smart Student Help Desk', { width: W });
doc.moveDown(0.25);
doc.font('Helvetica').fontSize(11.5).fillColor(MUTED).text('Project Overview');
doc.moveDown(0.7);

// Live demo
const url = 'https://helpdesk-blond-tau.vercel.app';
doc.font('Helvetica-Bold').fontSize(10).fillColor(DARK).text('Live Demo: ', { continued: true });
doc.font('Helvetica-Bold').fontSize(11).fillColor(BLUE)
  .text(url, { link: url, underline: true });
doc.moveDown(0.9);

function h(title) {
  doc.moveDown(0.55);
  doc.font('Helvetica-Bold').fontSize(12.5).fillColor(BLUE).text(title);
  doc.moveDown(0.28);
}
function p(text, opts = {}) {
  doc.font('Helvetica').fontSize(10).fillColor(DARK)
    .text(text, { width: W, lineGap: 1.5, ...opts });
}
function bullet(label, rest) {
  const y = doc.y;
  doc.font('Helvetica-Bold').fontSize(10).fillColor(DARK).text('\u2022  ' + label, 50, y, {
    width: W, continued: true,
  });
  doc.font('Helvetica').fillColor(DARK).text(' \u2014 ' + rest, { width: W, lineGap: 1.2 });
  doc.moveDown(0.28);
}

h('The Problem');
p('Students lose hours queuing outside university offices for information that never needed a counter \u2014 fee amounts, admission dates, document checklists, request status. The wait is the whole cost; the answer itself is usually a single line of text.');

h('The Solution');
p('A self-serve web portal that gives instant answers, exact document checklists, and trackable service requests. Department staff publish their own information, so students always see the latest.');

h('Key Features');
bullet('AI Assistant', 'answers questions instantly using a local keyword-matching engine over an 18-intent knowledge base. No LLM, no API calls.');
bullet('Service Directory', '8 university services with required documents, step-by-step process, office location and timings.');
bullet('Raise Request', 'students submit a request and receive a trackable ticket ID.');
bullet('Ticket Tracking', 'look up any ticket and see a 3-stage progress tracker (Submitted \u2192 In Progress \u2192 Completed).');
bullet('Department Admin Portal', 'BCA, B.Tech CSE and Scholarship Cell staff log in and publish admission dates, fees, timings, contact details, documents and notices. The Assistant answers department questions using only this published data.');
bullet('Roadmap', 'planned upgrades \u2014 appointment booking, notifications, voice assistant, multi-language.');

h('Tech Stack');
p('React 19  \u00b7  Vite  \u00b7  Tailwind CSS v4  \u00b7  React Router 7  \u00b7  lucide-react');
doc.moveDown(0.15);
doc.font('Helvetica').fontSize(9.5).fillColor(MUTED)
  .text('Fully client-side. Data persists in browser localStorage. No backend, no database, no API keys.', { width: W });

h('How It Works');
p('Department fills form \u2192 saved to localStorage \u2192 student asks the Assistant \u2192 latest published data returned.');
doc.moveDown(0.15);
doc.font('Helvetica').fontSize(9.5).fillColor(MUTED)
  .text('If nothing is published, the Assistant says so rather than inventing an answer.', { width: W });

h('Status');
p('Production build passing. Deployed on Vercel with SPA routing \u2014 all 9 routes work, including on refresh.');

doc.end();
