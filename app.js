// ===== Dar es mejor — lógica de la app =====
// NOTA: por ahora usa localStorage (datos guardados solo en este navegador).
// El siguiente paso es migrar getDB/saveDB/getUsers/saveUsers a Supabase o Firebase
// para que la base de datos sea realmente compartida entre todos los usuarios.

const STORAGE_KEY = 'dar_db_v2';
const USERS_KEY = 'dar_users_v2';
const SESSION_KEY = 'dar_session_v2';

const ICONOS = { 'Ropa':'👕','Electrónica':'💻','Muebles':'🪑','Libros':'📚','Juguetes':'🧸','Otro':'📦' };
const BADGE_CLS = { 'Ropa':'badge-ropa','Electrónica':'badge-electro','Muebles':'badge-muebles','Libros':'badge-libros','Juguetes':'badge-juguetes','Otro':'badge-otro' };

let currentUser = null;
let filtroActual = 'todos';

function getDB() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { items:[], notifications:[] }; } catch { return { items:[], notifications:[] }; } }
function saveDB(db) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch {} }
function getUsers() { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch { return []; } }
function saveUsers(u) { try { localStorage.setItem(USERS_KEY, JSON.stringify(u)); } catch {} }
function getSession() { try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; } }
function saveSession(u) { try { localStorage.setItem(SESSION_KEY, JSON.stringify(u)); } catch {} }

function init() {
  const sess = getSession();
  if (sess) {
    const users = getUsers();
    const u = users.find(u => u.id === sess.id);
    if (u) { currentUser = u; showApp(); return; }
  }
  seedDB();
}

function seedDB() {
  const db = getDB();
  if (db.items.length === 0) {
    const users = getUsers();
    if (users.length === 0) {
      const demoUsers = [
        { id:'u1', nombre:'Ana Martínez', email:'ana@demo.com', pass:'demo123', lugar:'Rosario, Santa Fe', wapp:'+54 341 555-0001' },
        { id:'u2', nombre:'Roberto Lima', email:'rober@demo.com', pass:'demo123', lugar:'Santa Fe Capital', wapp:'+54 342 555-0002' },
      ];
      saveUsers(demoUsers);
      db.items = [
        { id:'i1', userId:'u1', nombre:'Ana Martínez', lugar:'Rosario, Santa Fe', wapp:'+54 341 555-0001', titulo:'Abrigo de invierno talle M', categoria:'Ropa', estado:'Muy bueno', desc:'Verde, poco uso, ideal para el frío.', urgente:'no', estadoPub:'disponible', fecha: Date.now()-86400000*2 },
        { id:'i2', userId:'u2', nombre:'Roberto Lima', lugar:'Santa Fe Capital', wapp:'+54 342 555-0002', titulo:'Notebook Dell 2018', categoria:'Electrónica', estado:'Bueno', desc:'Funciona bien, batería 2hs. Con cargador.', urgente:'si', estadoPub:'disponible', fecha: Date.now()-86400000 },
        { id:'i3', userId:'u1', nombre:'Ana Martínez', lugar:'Rosario, Santa Fe', wapp:'+54 341 555-0001', titulo:'Set libros escolares primaria', categoria:'Libros', estado:'Bueno', desc:'3er y 4to grado.', urgente:'no', estadoPub:'disponible', fecha: Date.now()-3600000 },
      ];
      db.notifications = [];
      saveDB(db);
    }
  }
}

function toggleAuth(mode) {
  document.getElementById('auth-login').style.display = mode === 'login' ? 'block' : 'none';
  document.getElementById('auth-register').style.display = mode === 'register' ? 'block' : 'none';
  document.getElementById('btn-login').classList.toggle('active', mode === 'login');
  document.getElementById('btn-register').classList.toggle('active', mode === 'register');
}

function doLogin() {
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const pass = document.getElementById('login-pass').value;
  if (!email || !pass) { showToast('Completá email y contraseña', '#791F1F', '#FCEBEB'); return; }
  const users = getUsers();
  const u = users.find(u => u.email === email && u.pass === pass);
  if (!u) { showToast('Email o contraseña incorrectos', '#791F1F', '#FCEBEB'); return; }
  currentUser = u;
  saveSession(u);
  showApp();
}

function doRegister() {
  const nombre = document.getElementById('reg-nombre').value.trim();
  const lugar = document.getElementById('reg-lugar').value.trim();
  const wapp = document.getElementById('reg-wapp').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const pass = document.getElementById('reg-pass').value;
  if (!nombre || !email || !pass || !wapp) { showToast('Completá todos los campos', '#791F1F', '#FCEBEB'); return; }
  if (pass.length < 6) { showToast('La contraseña debe tener al menos 6 caracteres', '#791F1F', '#FCEBEB'); return; }
  const users = getUsers();
  if (users.find(u => u.email === email)) { showToast('Ese email ya está registrado', '#791F1F', '#FCEBEB'); return; }
  const newUser = { id: 'u' + Date.now(), nombre, lugar, wapp, email, pass };
  users.push(newUser);
  saveUsers(users);
  currentUser = newUser;
  saveSession(newUser);
  showApp();
  showToast('¡Bienvenido/a ' + nombre.split(' ')[0] + '!', '#3B6D11', '#EAF3DE');
}

function doLogout() {
  currentUser = null;
  try { localStorage.removeItem(SESSION_KEY); } catch {}
  document.getElementById('main-app').style.display = 'none';
  document.getElementById('auth-screen').style.display = 'block';
  document.getElementById('hero-sub').textContent = 'Conectá lo que ya no usás con quien lo necesita';
}

function showApp() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('main-app').style.display = 'block';
  document.getElementById('hero-sub').textContent = '¡Hola, ' + currentUser.nombre.split(' ')[0] + '! 👋';
  renderItems();
  renderNotifs();
  renderPerfil();
}

function showTab(tab, el) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + tab).classList.add('active');
  if (el) el.classList.add('active');
  if (tab === 'notifs') { markNotifsRead(); renderNotifs(); }
  if (tab === 'perfil') renderPerfil();
  if (tab === 'explorar') renderItems();
}

function setFilter(el) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  filtroActual = el.dataset.cat;
  renderItems();
}

function renderItems() {
  const db = getDB();
  const q = (document.getElementById('search-input').value || '').toLowerCase();
  let items = db.items.filter(i => i.estadoPub !== 'entregado');
  if (filtroActual !== 'todos') items = items.filter(i => i.categoria === filtroActual);
  if (q) items = items.filter(i =>
    i.titulo.toLowerCase().includes(q) ||
    i.lugar.toLowerCase().includes(q) ||
    (i.desc||'').toLowerCase().includes(q) ||
    i.categoria.toLowerCase().includes(q)
  );
  const all = db.items;
  document.getElementById('stat-don').textContent = all.filter(i=>i.estadoPub!=='entregado').length;
  document.getElementById('stat-per').textContent = new Set(all.map(i=>i.userId)).size;
  document.getElementById('stat-loc').textContent = new Set(all.map(i=>(i.lugar||'').split(',')[0].trim())).size;

  const list = document.getElementById('items-list');
  if (!items.length) {
    list.innerHTML = '<div class="empty">No hay donaciones acá aún.<br>¡Sé el primero en dar!</div>';
    return;
  }
  const sorted = [...items].sort((a,b) => b.fecha - a.fecha);
  list.innerHTML = sorted.map(item => {
    const esMio = currentUser && item.userId === currentUser.id;
    const waMsg = encodeURIComponent('Hola ' + item.nombre.split(' ')[0] + '! Vi tu publicación en *Dar es mejor* sobre "' + item.titulo + '". ¿Todavía está disponible?');
    const waLink = 'https://wa.me/' + (item.wapp||'').replace(/\D/g,'') + '?text=' + waMsg;
    return `<div class="item-card">
      <div class="item-top">
        <div class="item-avatar">${ICONOS[item.categoria]||'📦'}</div>
        <div class="item-body">
          <div class="item-title">${item.titulo}</div>
          <div class="item-meta">📍 ${item.lugar} · ${item.nombre} · ${item.estado}</div>
          <div class="item-badges">
            <span class="badge ${BADGE_CLS[item.categoria]||'badge-otro'}">${item.categoria}</span>
            ${item.urgente==='si'?'<span class="badge badge-urgente">⏱ Urgente</span>':''}
            <span class="badge ${item.estadoPub==='reservado'?'badge-reservado':'badge-disponible'}">${item.estadoPub==='reservado'?'Reservado':'Disponible'}</span>
          </div>
          ${item.desc?`<div style="font-size:13px;color:#666;margin-top:6px;">${item.desc}</div>`:''}
        </div>
      </div>
      <div class="item-actions">
        ${!esMio && item.wapp ? `<a href="${waLink}" target="_blank" style="text-decoration:none;"><button class="btn btn-green">📱 WhatsApp</button></a>` : ''}
        ${!esMio ? `<button class="btn btn-primary btn-sm" onclick="expresarInteres('${item.id}')">❤️ Me interesa</button>` : ''}
        ${esMio ? `<button class="btn btn-sm" onclick="toggleReservado('${item.id}')">${item.estadoPub==='reservado'?'Liberar':'Reservar'}</button>` : ''}
        ${esMio ? `<button class="btn btn-sm" style="color:#791F1F;" onclick="eliminarItem('${item.id}')">🗑 Eliminar</button>` : ''}
      </div>
    </div>`;
  }).join('');
}

function expresarInteres(itemId) {
  if (!currentUser) return;
  const db = getDB();
  const item = db.items.find(i => i.id === itemId);
  if (!item) return;
  if (item.userId === currentUser.id) { showToast('Es tu propia publicación', '#444', '#F1EFE8'); return; }
  const notif = {
    id: 'n' + Date.now(),
    toUserId: item.userId,
    fromNombre: currentUser.nombre,
    fromWapp: currentUser.wapp,
    itemTitulo: item.titulo,
    fecha: Date.now(),
    leida: false
  };
  db.notifications.push(notif);
  saveDB(db);
  showToast('¡Aviso enviado al donante! También podés escribirle por WhatsApp.', '#3B6D11', '#EAF3DE');
}

function toggleReservado(id) {
  const db = getDB();
  const item = db.items.find(i => i.id === id);
  if (!item || item.userId !== currentUser.id) return;
  item.estadoPub = item.estadoPub === 'reservado' ? 'disponible' : 'reservado';
  saveDB(db);
  renderItems();
}

function eliminarItem(id) {
  const db = getDB();
  db.items = db.items.filter(i => i.id !== id);
  saveDB(db);
  renderItems();
  renderPerfil();
  showToast('Donación eliminada', '#444', '#F1EFE8');
}

function publicarDonacion() {
  const titulo = document.getElementById('don-titulo').value.trim();
  if (!titulo) { showToast('Escribí qué querés donar', '#791F1F', '#FCEBEB'); return; }
  if (!currentUser.wapp) { showToast('Agregá tu WhatsApp en el perfil para que te contacten', '#854F0B', '#FAEEDA'); showTab('perfil'); return; }
  const db = getDB();
  const item = {
    id: 'i' + Date.now(),
    userId: currentUser.id,
    nombre: currentUser.nombre,
    lugar: currentUser.lugar,
    wapp: currentUser.wapp,
    titulo,
    categoria: document.getElementById('don-cat').value,
    estado: document.getElementById('don-estado').value,
    desc: document.getElementById('don-desc').value.trim(),
    urgente: document.getElementById('don-urgente').value,
    estadoPub: 'disponible',
    fecha: Date.now()
  };
  db.items.push(item);
  saveDB(db);
  document.getElementById('don-titulo').value = '';
  document.getElementById('don-desc').value = '';
  showToast('¡Publicado! Ya está visible para todos 🎉', '#3B6D11', '#EAF3DE');
  showTab('explorar', document.querySelector('.tab'));
  renderItems();
}

function renderNotifs() {
  if (!currentUser) return;
  const db = getDB();
  const mis = db.notifications.filter(n => n.toUserId === currentUser.id).sort((a,b)=>b.fecha-a.fecha);
  const unread = mis.filter(n => !n.leida).length;
  const dot = document.getElementById('notif-dot');
  dot.classList.toggle('visible', unread > 0);
  const list = document.getElementById('notifs-list');
  if (!mis.length) {
    list.innerHTML = '<div class="empty">Sin avisos por ahora</div>';
    return;
  }
  list.innerHTML = mis.map(n => {
    const waMsg = encodeURIComponent('Hola ' + n.fromNombre.split(' ')[0] + '! Vi que te interesa lo que publiqué en *Dar es mejor*. ¿Cómo lo coordinamos?');
    const waLink = n.fromWapp ? 'https://wa.me/' + n.fromWapp.replace(/\D/g,'') + '?text=' + waMsg : null;
    const mins = Math.round((Date.now()-n.fecha)/60000);
    const tiempo = mins < 60 ? 'hace ' + mins + ' min' : mins < 1440 ? 'hace ' + Math.round(mins/60) + ' h' : 'hace ' + Math.round(mins/1440) + ' días';
    return `<div class="notif-item${!n.leida?' unread':''}">
      <div class="notif-icon">👋</div>
      <div style="flex:1;">
        <div class="notif-text"><strong>${n.fromNombre}</strong> está interesado/a en tu donación: <strong>${n.itemTitulo}</strong></div>
        <div class="notif-time">${tiempo}</div>
        ${waLink ? `<a href="${waLink}" target="_blank" style="text-decoration:none;display:inline-flex;margin-top:6px;"><button class="btn btn-green btn-sm">📱 Responderle por WhatsApp</button></a>` : ''}
      </div>
    </div>`;
  }).join('');
}

function markNotifsRead() {
  if (!currentUser) return;
  const db = getDB();
  db.notifications.filter(n => n.toUserId === currentUser.id).forEach(n => n.leida = true);
  saveDB(db);
  document.getElementById('notif-dot').classList.remove('visible');
}

function renderPerfil() {
  if (!currentUser) return;
  document.getElementById('perfil-avatar').textContent = currentUser.nombre.charAt(0).toUpperCase();
  document.getElementById('perfil-nombre-display').textContent = currentUser.nombre;
  document.getElementById('perfil-lugar-display').textContent = currentUser.lugar || '';
  document.getElementById('perfil-wapp-display').textContent = currentUser.wapp ? '📱 ' + currentUser.wapp : 'Sin WhatsApp — agregalo para que te contacten';
  document.getElementById('p-wapp').value = currentUser.wapp || '';
  document.getElementById('p-lugar').value = currentUser.lugar || '';
  const db = getDB();
  const mis = db.items.filter(i => i.userId === currentUser.id && i.estadoPub !== 'entregado');
  const cont = document.getElementById('mis-donaciones');
  if (!mis.length) { cont.innerHTML = '<div class="empty">Todavía no publicaste nada</div>'; return; }
  cont.innerHTML = mis.sort((a,b)=>b.fecha-a.fecha).map(item => `
    <div class="card" style="display:flex;align-items:center;gap:10px;">
      <div style="font-size:22px;">${ICONOS[item.categoria]||'📦'}</div>
      <div style="flex:1;">
        <div style="font-weight:600;font-size:14px;">${item.titulo}</div>
        <div style="font-size:12px;color:#666;">${item.categoria} · ${item.estadoPub}</div>
      </div>
      <button class="btn btn-sm" style="color:#791F1F;" onclick="eliminarItem('${item.id}')">🗑</button>
    </div>
  `).join('');
}

function actualizarPerfil() {
  const wapp = document.getElementById('p-wapp').value.trim();
  const lugar = document.getElementById('p-lugar').value.trim();
  const users = getUsers();
  const idx = users.findIndex(u => u.id === currentUser.id);
  if (idx === -1) return;
  users[idx].wapp = wapp;
  users[idx].lugar = lugar;
  saveUsers(users);
  currentUser = users[idx];
  saveSession(currentUser);
  const db = getDB();
  db.items.filter(i => i.userId === currentUser.id).forEach(i => { i.wapp = wapp; i.lugar = lugar; });
  saveDB(db);
  renderPerfil();
  showToast('Perfil actualizado', '#3B6D11', '#EAF3DE');
}

function showToast(msg, bg, color) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.background = bg;
  t.style.color = color;
  t.style.display = 'block';
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.style.display = 'none'; }, 3500);
}

init();
