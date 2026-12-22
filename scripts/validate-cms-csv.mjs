import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const cmsDir = resolve(root, 'docs/cms');

const files = [
  { name: '01-integration-categories.csv', expectedRows: 4, slugCol: 'Slug', requiredCols: ['Name', 'Slug'] },
  {
    name: '02-integrations.csv',
    expectedRows: 12,
    slugCol: 'Slug',
    requiredCols: ['Name', 'Slug', 'Monogram', 'Short Description', 'Category', 'Featured'],
  },
  {
    name: '03-customer-stories.csv',
    expectedRows: 4,
    slugCol: 'Slug',
    requiredCols: [
      'Company Name',
      'Slug',
      'Headline',
      'Impact Metric',
      'KPI 1 Label',
      'KPI 1 Value',
      'KPI 2 Label',
      'KPI 2 Value',
      'KPI 3 Label',
      'KPI 3 Value',
      'Quote',
      'Spokesperson',
      'Role',
      'Challenge',
      'Solution',
      'Integrations Used',
      'SEO Title',
      'SEO Description',
    ],
  },
];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (inQuotes) {
    throw new Error('Unclosed quoted field in CSV');
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const nonEmptyRows = rows.filter((r) => !(r.length === 1 && r[0] === ''));
  if (nonEmptyRows.length < 2) {
    throw new Error('CSV must contain header row plus at least one data row');
  }

  const headers = nonEmptyRows[0];
  const records = nonEmptyRows.slice(1).map((values, idx) => {
    if (values.length !== headers.length) {
      throw new Error(`Row ${idx + 2} has ${values.length} columns, expected ${headers.length}`);
    }
    const obj = {};
    headers.forEach((h, colIdx) => {
      obj[h] = values[colIdx];
    });
    return obj;
  });

  return { headers, records };
}

const slugRegex = /^[a-z0-9-]+$/;
const errors = [];
const parsed = {};

for (const spec of files) {
  const fullPath = resolve(cmsDir, spec.name);
  if (!existsSync(fullPath)) {
    errors.push(`Missing file: docs/cms/${spec.name}`);
    continue;
  }

  try {
    const raw = readFileSync(fullPath, 'utf8');
    const { headers, records } = parseCsv(raw);

    for (const col of spec.requiredCols) {
      if (!headers.includes(col)) {
        errors.push(`${spec.name}: missing required header "${col}"`);
      }
    }

    if (records.length !== spec.expectedRows) {
      errors.push(`${spec.name}: expected ${spec.expectedRows} rows, found ${records.length}`);
    }

    const seenSlugs = new Set();
    records.forEach((record, idx) => {
      const rowNum = idx + 2;
      const slug = (record[spec.slugCol] || '').trim();
      if (!slugRegex.test(slug)) {
        errors.push(`${spec.name} row ${rowNum}: invalid kebab-case slug "${slug}"`);
      }
      if (seenSlugs.has(slug)) {
        errors.push(`${spec.name} row ${rowNum}: duplicate slug "${slug}"`);
      }
      seenSlugs.add(slug);

      for (const col of spec.requiredCols) {
        if (!(record[col] || '').trim()) {
          errors.push(`${spec.name} row ${rowNum}: empty required field "${col}"`);
        }
      }
    });

    parsed[spec.name] = { headers, records, slugs: seenSlugs };
  } catch (err) {
    errors.push(`${spec.name}: ${err.message}`);
  }
}

const categories = parsed['01-integration-categories.csv'];
const integrations = parsed['02-integrations.csv'];
const stories = parsed['03-customer-stories.csv'];

if (categories && integrations) {
  integrations.records.forEach((row, idx) => {
    const catSlug = row['Category'].trim();
    if (!categories.slugs.has(catSlug)) {
      errors.push(`02-integrations.csv row ${idx + 2}: unknown Category slug "${catSlug}"`);
    }
    const featured = row['Featured'].trim();
    if (featured !== 'true' && featured !== 'false') {
      errors.push(`02-integrations.csv row ${idx + 2}: Featured must be "true" or "false", got "${featured}"`);
    }
    const monogram = row['Monogram'].trim();
    if (monogram.length !== 2) {
      errors.push(`02-integrations.csv row ${idx + 2}: Monogram should be 2 chars, got "${monogram}"`);
    }
  });
}

if (integrations && stories) {
  stories.records.forEach((row, idx) => {
    const rowNum = idx + 2;
    const refs = row['Integrations Used']
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);

    if (refs.length === 0) {
      errors.push(`03-customer-stories.csv row ${rowNum}: Integrations Used must reference at least one slug`);
    }

    for (const ref of refs) {
      if (!integrations.slugs.has(ref)) {
        errors.push(`03-customer-stories.csv row ${rowNum}: unknown Integration slug "${ref}"`);
      }
    }

    if (!row['Challenge'].includes('<p>') || !row['Challenge'].includes('</p>')) {
      errors.push(`03-customer-stories.csv row ${rowNum}: Challenge should contain <p>...</p> HTML for Rich Text import`);
    }
    if (!row['Solution'].includes('<p>') || !row['Solution'].includes('</p>')) {
      errors.push(`03-customer-stories.csv row ${rowNum}: Solution should contain <p>...</p> HTML for Rich Text import`);
    }
    if (row['Headline'].trim().endsWith('.')) {
      errors.push(`03-customer-stories.csv row ${rowNum}: Headline should not end with a trailing period`);
    }
  });
}

const totalItems =
  (categories?.records.length || 0) + (integrations?.records.length || 0) + (stories?.records.length || 0);

if (totalItems > 50) {
  errors.push(`Total CMS items (${totalItems}) exceeds Webflow Free Starter limit of 50`);
}

if (errors.length > 0) {
  console.error('CMS CSV validation failed:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `CMS CSV validation passed: ${categories.records.length} categories + ${integrations.records.length} integrations + ${stories.records.length} stories = ${totalItems}/50 Webflow Starter items (100% referential integrity).`
);
