// 後端 API。網頁檔案在 public/，由 Cloudflare 直接提供；只有 /api/* 會進到這裡。

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
const fail = (status, error) => json({ error }, status);

const randomHex = (bytes) =>
  [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, '0')).join('');

async function sha256(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const clamp = (n, max) => (Number.isInteger(n) ? Math.max(0, Math.min(max, n)) : 0);
const bearer = (request) => (request.headers.get('authorization') || '').replace(/^Bearer /, '');

async function readBody(request) {
  const text = await request.text();
  if (text.length > 20000) return null;
  try {
    const body = JSON.parse(text);
    return body && typeof body === 'object' ? body : null;
  } catch {
    return null;
  }
}

function summarize(state) {
  const completed = clamp(state.completed, 12);
  const restored = clamp(state.restored, 12);
  let stars = 0;
  if (Array.isArray(state.ratings)) {
    for (const row of state.ratings.slice(0, 12)) {
      if (Array.isArray(row)) for (const n of row.slice(0, 3)) stars += clamp(n, 3);
    }
  }
  let right = 0;
  let total = 0;
  if (Array.isArray(state.stats)) {
    for (const s of state.stats.slice(0, 12)) {
      const t = clamp(s?.total, 100000);
      total += t;
      right += clamp(s?.right, t);
    }
  }
  return { completed, restored, stars, right, total };
}

// 學生：用班級代碼 + 暱稱 + 4 位數密碼加入；同一組資料再次輸入就是登入
async function join(request, env) {
  const body = await readBody(request);
  const code = String(body?.classCode || '').trim().toUpperCase();
  const nickname = String(body?.nickname || '').trim();
  const pin = String(body?.pin || '');
  if (!code || !nickname || nickname.length > 22) return fail(400, '請輸入班級代碼和暱稱。');
  if (!/^\d{4}$/.test(pin)) return fail(400, '密碼必須是 4 個數字。');

  const room = await env.DB.prepare('SELECT title FROM classes WHERE code = ?').bind(code).first();
  if (!room) return fail(404, '找不到這個班級代碼，請向老師確認。');

  const now = Date.now();
  const found = await env.DB.prepare('SELECT * FROM students WHERE class_code = ? AND nickname = ?')
    .bind(code, nickname)
    .first();

  if (found) {
    if (found.locked_until > now) return fail(429, '密碼錯太多次，請 10 分鐘後再試。');
    if ((await sha256(found.share_id + pin)) !== found.pin_hash) {
      const failures = found.failed_logins + 1;
      await env.DB.prepare('UPDATE students SET failed_logins = ?, locked_until = ? WHERE id = ?')
        .bind(failures >= 5 ? 0 : failures, failures >= 5 ? now + 600000 : 0, found.id)
        .run();
      return fail(403, '這個暱稱已經有人使用，而且密碼不對。');
    }
    await env.DB.prepare('UPDATE students SET failed_logins = 0 WHERE id = ?').bind(found.id).run();
    return json({
      token: found.token,
      shareId: found.share_id,
      nickname,
      classTitle: room.title,
      rev: found.rev,
      state: found.state ? JSON.parse(found.state) : null,
    });
  }

  const token = randomHex(24);
  const shareId = randomHex(16);
  await env.DB.prepare(
    'INSERT INTO students (class_code, nickname, pin_hash, token, share_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  )
    .bind(code, nickname, await sha256(shareId + pin), token, shareId, now, now)
    .run();
  return json({ token, shareId, nickname, classTitle: room.title, rev: 0, state: null });
}

const findByToken = (request, env) =>
  env.DB.prepare('SELECT * FROM students WHERE token = ?').bind(bearer(request)).first();

async function getProgress(request, env) {
  const student = await findByToken(request, env);
  if (!student) return fail(401, '請重新加入班級。');
  return json({ rev: student.rev, state: student.state ? JSON.parse(student.state) : null });
}

async function putProgress(request, env) {
  const student = await findByToken(request, env);
  if (!student) return fail(401, '請重新加入班級。');
  const body = await readBody(request);
  if (!body?.state || typeof body.state !== 'object') return fail(400, '資料格式錯誤。');

  const s = summarize(body.state);
  const now = Date.now();
  const rev = student.rev + 1;
  const statements = [
    env.DB.prepare(
      'UPDATE students SET state = ?, rev = ?, completed = ?, restored = ?, stars = ?, answered_right = ?, answered_total = ?, updated_at = ? WHERE id = ?',
    ).bind(JSON.stringify(body.state), rev, s.completed, s.restored, s.stars, s.right, s.total, now, student.id),
  ];
  if (s.completed !== student.completed || s.restored !== student.restored || s.stars !== student.stars) {
    statements.push(
      env.DB.prepare(
        'INSERT INTO records (student_id, completed, restored, stars, answered_right, answered_total, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ).bind(student.id, s.completed, s.restored, s.stars, s.right, s.total, now),
    );
  }
  await env.DB.batch(statements);
  return json({ rev });
}

// 全班星空：只回傳班級名稱和各宮通過人數，不含任何學生姓名
async function classSky(request, env, url) {
  let code = (url.searchParams.get('class') || '').trim().toUpperCase();
  if (!code) {
    const student = await findByToken(request, env);
    if (!student) return fail(401, '請輸入班級代碼。');
    code = student.class_code;
  }
  const room = await env.DB.prepare('SELECT title FROM classes WHERE code = ?').bind(code).first();
  if (!room) return fail(404, '找不到這個班級代碼，請向老師確認。');
  const { results } = await env.DB.prepare('SELECT completed FROM students WHERE class_code = ?').bind(code).all();
  const passed = Array.from({ length: 12 }, (_, i) => results.filter((s) => s.completed > i).length);
  return json({ title: room.title, students: results.length, passed });
}

// 分享報告：知道連結的人可以看，只回傳學習成果
async function getReport(shareId, env) {
  const student = await env.DB.prepare(
    `SELECT s.id, s.nickname, s.completed, s.restored, s.stars, s.answered_right, s.answered_total,
            s.updated_at, s.state, c.title AS class_title
     FROM students s JOIN classes c ON c.code = s.class_code WHERE s.share_id = ?`,
  )
    .bind(shareId)
    .first();
  if (!student) return fail(404, '找不到這份報告。');
  const { results } = await env.DB.prepare(
    'SELECT completed, stars, created_at FROM records WHERE student_id = ? ORDER BY created_at DESC, id DESC LIMIT 30',
  )
    .bind(student.id)
    .all();
  const state = student.state ? JSON.parse(student.state) : {};
  return json({
    nickname: student.nickname,
    classTitle: student.class_title,
    completed: student.completed,
    restored: student.restored,
    stars: student.stars,
    right: student.answered_right,
    total: student.answered_total,
    updatedAt: student.updated_at,
    stats: Array.isArray(state.stats) ? state.stats.slice(0, 12) : [],
    records: results,
  });
}

async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 20000 },
    key,
    256,
  );
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// 老師後台
async function teacher(request, env, path) {
  const saved = await env.DB.prepare('SELECT salt, hash FROM teacher WHERE id = 1').first();

  if (path === '/api/teacher/status' && request.method === 'GET') return json({ ready: Boolean(saved) });

  // 第一次使用時建立密碼；已經建立過就不能用這裡覆蓋
  if (path === '/api/teacher/setup' && request.method === 'POST') {
    const password = String((await readBody(request))?.password || '');
    if (!/^[\x21-\x7e]{8,64}$/.test(password)) return fail(400, '密碼要 8 個字以上，只能用英文、數字和符號，不能有空格。');
    const salt = randomHex(16);
    const result = await env.DB.prepare('INSERT OR IGNORE INTO teacher (id, salt, hash, created_at) VALUES (1, ?, ?, ?)')
      .bind(salt, await hashPassword(password, salt), Date.now())
      .run();
    if (!result.meta.changes) return fail(409, '老師密碼已經建立過了，請直接登入。');
    return json({ ok: true });
  }

  if (!saved) return fail(403, '尚未建立老師密碼。');
  if ((await hashPassword(bearer(request), saved.salt)) !== saved.hash) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return fail(401, '老師密碼錯誤。');
  }

  if (path === '/api/teacher/classes' && request.method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT c.code, c.title, COUNT(s.id) AS students FROM classes c
       LEFT JOIN students s ON s.class_code = c.code GROUP BY c.code ORDER BY c.created_at DESC`,
    ).all();
    return json({ classes: results });
  }

  if (path === '/api/teacher/classes' && request.method === 'POST') {
    const body = await readBody(request);
    const title = String(body?.title || '').trim().slice(0, 30);
    if (!title) return fail(400, '請輸入班級名稱。');
    // 去掉容易看錯的 0 O 1 I L
    const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const code = [...crypto.getRandomValues(new Uint8Array(6))].map((b) => letters[b % letters.length]).join('');
    await env.DB.prepare('INSERT INTO classes (code, title, created_at) VALUES (?, ?, ?)')
      .bind(code, title, Date.now())
      .run();
    return json({ code, title });
  }

  const list = path.match(/^\/api\/teacher\/classes\/([A-Z0-9]+)\/students$/);
  if (list && request.method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT id, nickname, share_id, completed, restored, stars, answered_right, answered_total, updated_at
       FROM students WHERE class_code = ? ORDER BY nickname`,
    )
      .bind(list[1])
      .all();
    return json({ students: results });
  }

  const one = path.match(/^\/api\/teacher\/students\/(\d+)$/);
  if (one && request.method === 'DELETE') {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM records WHERE student_id = ?').bind(Number(one[1])),
      env.DB.prepare('DELETE FROM students WHERE id = ?').bind(Number(one[1])),
    ]);
    return json({ ok: true });
  }

  return fail(404, '沒有這個功能。');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    try {
      if (pathname === '/api/join' && request.method === 'POST') return await join(request, env);
      if (pathname === '/api/progress' && request.method === 'GET') return await getProgress(request, env);
      if (pathname === '/api/progress' && request.method === 'PUT') return await putProgress(request, env);
      if (pathname === '/api/sky' && request.method === 'GET') return await classSky(request, env, url);
      const report = pathname.match(/^\/api\/report\/([a-f0-9]{32})$/);
      if (report && request.method === 'GET') return await getReport(report[1], env);
      if (pathname.startsWith('/api/teacher/')) return await teacher(request, env, pathname);
      if (pathname.startsWith('/api/')) return fail(404, '沒有這個功能。');
      return env.ASSETS.fetch(request);
    } catch (error) {
      console.error(error);
      return fail(500, '伺服器發生錯誤，請稍後再試。');
    }
  },
};
