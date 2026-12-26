/* 웹 탈퇴. 앱과 똑같이 로그인한 뒤 guild의 bye를 부른다. 주소와 공개용 키는 앱에도 들어 있는, 공개해도 되는 값이다.
   열쇠(key)는 이 탭에서만 쓰고, 탈퇴하거나 그만두면 버린다 */
(() => {
  const U = 'https://guxiqyrhjafuqltpcbvn.supabase.co', K = 'sb_publishable_Zte_6LBXu3CIPhS-P1nXFw_utshGG21', $ = id => document.getElementById(id), AT = 'mulsu.del';
  if (top !== self) { document.body.textContent = ''; return; }      // 다른 사이트 안에 몰래 끼워 넣지 못하게
  const fresh = () => [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('');
  let key = fresh(), busy = false;
  const OFF = { ok: false, why: '서버에 연결하지 못했습니다. 잠시 뒤에 다시 해 주세요.' };
  async function post(path, body) {
    try { const r = await fetch(U + path, { method: 'POST', headers: { apikey: K, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) }), x = await r.json(); return x && typeof x.ok === 'boolean' && r.status < 500 ? x : OFF; } catch (e) { return OFF; }
  }
  const G = (op, a = {}) => post('/rest/v1/rpc/guild', { p_key: key, p_op: op, p_arg: a }), say = t => { $('msg').textContent = t || ''; };
  const show = id => { for (const s of ['login', 'sure', 'done']) $(s).hidden = s !== id; };
  const lock = on => { busy = on; for (const b of ['in', 'kk', 'no']) $(b).disabled = on; $('bye').disabled = on || !$('ok').checked; };
  const run = async f => { if (busy) return; lock(true); say('잠시만 기다려 주세요'); try { await f(); } finally { lock(false); } };
  async function found(x) {
    if (!x.ok || !x.me) return say(x.why || '가입한 계정을 찾지 못했습니다.');
    const w = await post('/rest/v1/rpc/wallet', { p_key: key, p_op: 'see', p_arg: {} });
    $('who').textContent = x.me; $('gold').textContent = w.ok ? `남은 금덩이: ${w.gold}개` : ''; $('ok').checked = false; say(''); show('sure');
  }
  $('f').onsubmit = e => { e.preventDefault(); run(async () => { const x = await post('/functions/v1/mail', { op: 'in', key, email: $('em').value, pw: $('pw').value }); $('pw').value = ''; await found(x); }); };
  $('ok').onchange = () => { $('bye').disabled = busy || !$('ok').checked; };
  $('no').onclick = () => run(async () => { const x = await G('logout'); if (!x.ok) return say(x.why); key = fresh(); say(''); show('login'); });
  $('bye').onclick = () => { if ($('ok').checked) run(async () => {
    const x = await G('bye'); if (!x.ok) return say(x.why);
    const y = await G('state'); if (!y.ok || y.me) return say('삭제됐는지 확인하지 못했습니다. 잠시 뒤에 다시 해 주세요.');
    key = fresh(); say(''); show('done'); $('dh').focus();
  }); };
  // 카카오: web을 붙이면 서버는 이미 있는 계정만 찾고 새로 만들지 않는다
  $('kk').onclick = () => run(async () => {
    const x = await G('kakao_start'); if (!x.ok) return say(x.why);
    try { sessionStorage.setItem(AT, key); } catch (e) { return say('이 브라우저에서는 카카오톡 로그인을 쓸 수 없습니다.'); }
    location.href = `${U}/functions/v1/kakao?web=1&s=${x.state}`;
  });
  const back = new URLSearchParams(location.hash.slice(1)); let kept = null;
  if (location.hash) { history.replaceState(null, '', location.pathname); try { kept = sessionStorage.getItem(AT); sessionStorage.removeItem(AT); } catch (e) {} }
  if (back.get('s') && back.get('c') && /^[0-9a-f]{64}$/.test(kept || '')) { key = kept; run(async () => found(await G('kakao_done', { s: back.get('s'), c: back.get('c'), web: true }))); }
  else if (back.has('kakao')) say('카카오톡 로그인을 마치지 못했습니다. 다시 해 주세요.');
  fetch(U + '/functions/v1/kakao?on').then(r => r.json()).then(x => { $('kk').hidden = !(x.on && x.web); }).catch(() => {});
})();
