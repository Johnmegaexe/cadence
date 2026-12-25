/**
 * Idempotent judge/demo account seeding script for Cadence.
 *
 * Usage:
 *   1. Ensure .env.local contains VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
 *   2. Ensure "Confirm email" is turned OFF in Supabase Auth -> Providers -> Email
 *      (or pass SUPABASE_SERVICE_ROLE_KEY in your local env to auto-confirm).
 *   3. Run: npm run seed
 */
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnvFile(filename) {
  const filePath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile('.env.local');
loadEnvFile('.env');

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.JUDGE_EMAIL || 'judge@cadence.app';
const password = process.env.JUDGE_PASSWORD || 'CadenceJudge2026!';

if (!supabaseUrl || !anonKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env.local');
  process.exit(1);
}

function isoOffsetDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function ensureUser() {
  if (serviceRoleKey) {
    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: 'Judge Preview' },
    });
    if (error && !error.message.toLowerCase().includes('already')) {
      console.warn('Admin createUser notice:', error.message);
    }
  }

  const client = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  let { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    const signUp = await client.auth.signUp({
      email,
      password,
      options: { data: { display_name: 'Judge Preview' } },
    });
    if (signUp.error) {
      throw new Error(`Could not sign in or sign up ${email}: ${signUp.error.message}`);
    }
    if (!signUp.data.session) {
      throw new Error(
        `Account ${email} created, but email confirmation is required. Disable "Confirm email" in Supabase Auth -> Providers -> Email and re-run.`,
      );
    }
    data = signUp.data;
  }

  return { client, user: data.user };
}

async function run() {
  console.log(`Seeding judge account: ${email}`);
  const { client, user } = await ensureUser();

  const { data: existingLists, error: listCheckErr } = await client
    .from('lists')
    .select('id, name')
    .eq('owner_id', user.id);

  if (listCheckErr) throw listCheckErr;
  if (existingLists && existingLists.length > 0) {
    console.log(`Account already has ${existingLists.length} list(s). Skipping seed.`);
    console.log(`Ready to share with judges:\n  Email: ${email}\n  Password: ${password}`);
    return;
  }

  const seedData = [
    {
      name: 'Product Launch',
      color: '#6366F1',
      icon: 'rocket',
      items: [
        { title: 'Finalize Cloudflare Workers deployment URL & security headers', priority: 'high', due_date: isoOffsetDays(0), is_done: false },
        { title: 'Audit Supabase RLS policies across two test accounts', priority: 'high', due_date: isoOffsetDays(-1), is_done: false },
        { title: 'Record 2-minute walkthrough demo for the judges', priority: 'medium', due_date: isoOffsetDays(2), is_done: false },
        { title: 'Polish mobile drag-and-drop & swipe gestures', priority: 'medium', due_date: isoOffsetDays(1), is_done: false },
        { title: 'Design Cadence visual system & dark mode tokens', priority: 'low', due_date: isoOffsetDays(-2), is_done: true },
        { title: 'Configure PWA manifest & installable app icons', priority: 'none', due_date: isoOffsetDays(-1), is_done: true },
      ],
    },
    {
      name: 'Personal Focus',
      color: '#10B981',
      icon: 'sparkles',
      items: [
        { title: 'Try Zen Focus Mode with a 25-minute deep work sprint', priority: 'medium', due_date: isoOffsetDays(0), is_done: false },
        { title: 'Read Apple Human Interface Guidelines on spatial depth', priority: 'low', due_date: isoOffsetDays(4), is_done: false },
        { title: 'Clear inbox to zero before Friday standup', priority: 'none', due_date: isoOffsetDays(3), is_done: false },
        { title: 'Morning 5K run along the waterfront', priority: 'none', due_date: isoOffsetDays(0), is_done: true },
      ],
    },
    {
      name: 'Weekend Errands',
      color: '#F59E0B',
      icon: 'sun',
      items: [
        { title: 'Pick up specialty coffee beans & oat milk', priority: 'low', due_date: isoOffsetDays(3), is_done: false },
        { title: 'Return library book before noon', priority: 'high', due_date: isoOffsetDays(-2), is_done: false },
        { title: 'Organize desk cables & clean studio monitor', priority: 'none', due_date: null, is_done: true },
      ],
    },
  ];

  for (let li = 0; li < seedData.length; li++) {
    const l = seedData[li];
    const { data: createdList, error: lErr } = await client
      .from('lists')
      .insert({
        owner_id: user.id,
        name: l.name,
        color: l.color,
        icon: l.icon,
        position: (li + 1) * 1000,
      })
      .select()
      .single();

    if (lErr) throw lErr;

    const rows = l.items.map((it, idx) => ({
      list_id: createdList.id,
      created_by: user.id,
      title: it.title,
      priority: it.priority,
      due_date: it.due_date,
      is_done: it.is_done,
      completed_at: it.is_done ? new Date().toISOString() : null,
      position: (idx + 1) * 1000,
    }));

    const { error: iErr } = await client.from('items').insert(rows);
    if (iErr) throw iErr;
    console.log(`  Created list "${l.name}" with ${rows.length} items`);
  }

  console.log('\nJudge account seeded successfully!');
  console.log(`  Email:    ${email}`);
  console.log(`  Password: ${password}`);
}

run().catch((err) => {
  console.error('Seed failed:', err.message || err);
  process.exit(1);
});
