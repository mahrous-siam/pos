/* ============================================================
   Mat3am POS — local (offline) data layer
   Drop-in replacement for the Supabase JS client used by app.js.
   All data lives on the device (IndexedDB, localStorage fallback).
   ============================================================ */
(function () {
  'use strict';
  window.__LOCAL = true;

  var DBNAME = 'mat3am_pos';
  var STORE = 'kv';
  var KEY = 'state';
  var SESKEY = 'mat3am.session';

  function blank() {
    return {
      restaurants: [], profiles: [], products: [], orders: [], order_items: [],
      stock_movements: [], order_log: [], attendance: [], shifts: [], users: [], seq: {}
    };
  }
  var state = blank();
  var db = null;
  var saveTimer = null;
  var readyResolve, ready = new Promise(function (r) { readyResolve = r; });

  /* ---------------- storage ---------------- */
  function merge(base, saved) {
    if (!saved) return base;
    for (var k in base) if (saved[k] !== undefined) base[k] = saved[k];
    return base;
  }
  function openDB() {
    return new Promise(function (res) {
      var done = false;
      function finish() { if (!done) { done = true; res(); } }
      var t = setTimeout(finish, 4000);
      try {
        var req = indexedDB.open(DBNAME, 1);
        req.onupgradeneeded = function () { try { req.result.createObjectStore(STORE); } catch (e) {} };
        req.onsuccess = function () {
          db = req.result;
          try {
            var g = db.transaction(STORE, 'readonly').objectStore(STORE).get(KEY);
            g.onsuccess = function () {
              if (g.result) state = merge(blank(), g.result);
              else {
                try { var ls = localStorage.getItem(DBNAME); if (ls) state = merge(blank(), JSON.parse(ls)); } catch (e) {}
              }
              clearTimeout(t); finish();
            };
            g.onerror = function () { clearTimeout(t); finish(); };
          } catch (e) { clearTimeout(t); finish(); }
        };
        req.onerror = function () { clearTimeout(t); finish(); };
      } catch (e) { clearTimeout(t); finish(); }
    });
  }
  function writeNow() {
    var snap;
    try { snap = JSON.stringify(state); } catch (e) { return; }
    if (db) {
      try {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(JSON.parse(snap), KEY);
      } catch (e) { try { localStorage.setItem(DBNAME, snap); } catch (e2) {} }
    } else {
      try { localStorage.setItem(DBNAME, snap); } catch (e) {}
    }
  }
  function save() {
    if (saveTimer) return;
    saveTimer = setTimeout(function () { saveTimer = null; writeNow(); }, 25);
  }
  function flush() { if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; } writeNow(); }
  window.addEventListener('pagehide', flush);
  window.addEventListener('beforeunload', flush);
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); });

  /* ---------------- helpers ---------------- */
  function uuid() {
    if (window.crypto && crypto.randomUUID) { try { return crypto.randomUUID(); } catch (e) {} }
    var b = new Uint8Array(16);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
    else for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = []; for (var j = 0; j < 16; j++) h.push((b[j] + 256).toString(16).slice(1));
    return h[0] + h[1] + h[2] + h[3] + '-' + h[4] + h[5] + '-' + h[6] + h[7] + '-' + h[8] + h[9] + '-' + h[10] + h[11] + h[12] + h[13] + h[14] + h[15];
  }
  function nowISO() { return new Date().toISOString(); }
  function num(v) { var n = Number(v); return isNaN(n) ? 0 : n; }
  function q3(v) { return Math.round(num(v) * 1000) / 1000; }
  function cairoDay(d) { return new Date(d).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }); }
  function cairoHour(d) { return Number(new Date(d).toLocaleTimeString('en-GB', { timeZone: 'Africa/Cairo', hour12: false, hour: '2-digit' })) % 24; }
  function enc(s) { return new TextEncoder().encode(s); }
  function fnv(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return ('00000000' + h.toString(16)).slice(-8); }
  function hashPw(pw, salt) {
    var plain = salt + '|' + pw;
    if (window.crypto && crypto.subtle && crypto.subtle.digest) {
      return crypto.subtle.digest('SHA-256', enc(plain)).then(function (buf) {
        var a = new Uint8Array(buf), out = '';
        for (var i = 0; i < a.length; i++) out += ('0' + a[i].toString(16)).slice(-2);
        return out;
      });
    }
    return Promise.resolve('f' + fnv(plain) + fnv(plain + '#2'));
  }
  function readSes() { try { return JSON.parse(localStorage.getItem(SESKEY) || 'null'); } catch (e) { return null; } }
  function writeSes(v) { try { if (v) localStorage.setItem(SESKEY, JSON.stringify(v)); else localStorage.removeItem(SESKEY); } catch (e) {} }
  function currentUser() {
    var s = readSes(); if (!s) return null;
    return state.users.filter(function (u) { return u.id === s.user_id; })[0] || null;
  }
  function me() {
    var u = currentUser(); if (!u) return null;
    return state.profiles.filter(function (p) { return p.id === u.id; })[0] || null;
  }
  function rid() { var m = me(); return m ? m.restaurant_id : null; }
  function isAdmin() { var m = me(); return !!(m && m.role === 'admin' && m.active); }
  function err(msg) { return { message: msg }; }
  function fail(msg) { var e = new Error(msg); e.__local = true; return e; }
  function one(table, pred) { return state[table].filter(pred)[0] || null; }

  /* ---------------- query builder ---------------- */
  var SCOPED = ['profiles', 'products', 'stock_movements', 'orders', 'order_items', 'order_log', 'attendance', 'shifts'];
  var DEFAULTS = {
    products: function (r) {
      r.id = r.id || uuid(); r.category = r.category == null ? 'عام' : r.category;
      r.price = num(r.price); r.cost = num(r.cost); r.stock = num(r.stock);
      r.unit = r.unit || 'قطعة';
      if (r.track_stock === undefined) r.track_stock = true;
      if (r.low_stock === undefined) r.low_stock = 5;
      if (r.active === undefined) r.active = true;
      r.created_at = r.created_at || nowISO();
    },
    orders: function (r) {
      r.id = r.id || uuid(); r.status = r.status || 'new';
      r.subtotal = num(r.subtotal); r.discount = num(r.discount); r.service = num(r.service);
      r.tax = num(r.tax); r.total = num(r.total); r.payment_method = r.payment_method || 'cash';
      r.created_at = r.created_at || nowISO(); r.updated_at = r.updated_at || r.created_at;
    },
    order_items: function (r) {
      r.id = r.id || uuid(); r.price = num(r.price); r.cost = num(r.cost); r.qty = num(r.qty);
      r.unit = r.unit || 'قطعة'; r.disp_unit = r.disp_unit || r.unit;
      if (r.disp_qty == null) r.disp_qty = r.qty;
    },
    attendance: function (r) { r.id = r.id || uuid(); r.check_in = r.check_in || nowISO(); },
    shifts: function (r) { r.id = r.id || uuid(); r.status = r.status || 'open'; r.opened_at = r.opened_at || nowISO(); r.created_at = r.created_at || r.opened_at; },
    profiles: function (r) { r.created_at = r.created_at || nowISO(); if (r.active === undefined) r.active = true; },
    restaurants: function (r) { r.id = r.id || uuid(); r.settings = r.settings || {}; r.order_counter = num(r.order_counter); r.created_at = r.created_at || nowISO(); },
    stock_movements: function (r) { r.id = r.id || uuid(); r.created_at = r.created_at || nowISO(); r.delta = num(r.delta); },
    order_log: function (r) { r.id = r.id || uuid(); r.at = r.at || nowISO(); }
  };

  function cmp(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (a === b) return 0;
    if (a === null || a === undefined) return -1;
    if (b === null || b === undefined) return 1;
    return String(a) < String(b) ? -1 : 1;
  }
  function parseOr(expr) {
    var parts = [], depth = 0, cur = '';
    for (var i = 0; i < expr.length; i++) {
      var ch = expr[i];
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch;
    }
    if (cur) parts.push(cur);
    return parts.map(function (p) {
      var m = p.match(/^([a-z_0-9]+)\.(in|gte|lte|gt|lt|eq|neq)\.(.*)$/i);
      if (!m) return null;
      var col = m[1], op = m[2].toLowerCase(), val = m[3];
      if (op === 'in') {
        var inner = val.replace(/^\(/, '').replace(/\)$/, '');
        var list = inner.split(',').map(function (x) { return x.trim(); });
        return function (r) { return list.indexOf(String(r[col])) >= 0; };
      }
      if (op === 'gte') return function (r) { return String(r[col]) >= val; };
      if (op === 'lte') return function (r) { return String(r[col]) <= val; };
      if (op === 'gt') return function (r) { return String(r[col]) > val; };
      if (op === 'lt') return function (r) { return String(r[col]) < val; };
      if (op === 'eq') return function (r) { return String(r[col]) === val; };
      if (op === 'neq') return function (r) { return String(r[col]) !== val; };
      return null;
    }).filter(Boolean);
  }

  function Q(table) { this.t = table; this.f = []; this.o = []; this.lim = null; this._single = false; this.op = 'select'; this.payload = null; this.cols = '*'; }
  Q.prototype.select = function (c) { this.cols = c || '*'; if (!this.payload) this.op = 'select'; return this; };
  Q.prototype.eq = function (c, v) { this.f.push(function (r) { return String(r[c]) === String(v); }); return this; };
  Q.prototype.neq = function (c, v) { this.f.push(function (r) { return String(r[c]) !== String(v); }); return this; };
  Q.prototype.in = function (c, v) { var l = (v || []).map(String); this.f.push(function (r) { return l.indexOf(String(r[c])) >= 0; }); return this; };
  Q.prototype.is = function (c, v) { this.f.push(function (r) { return v === null ? (r[c] === null || r[c] === undefined) : r[c] === v; }); return this; };
  Q.prototype.gte = function (c, v) { this.f.push(function (r) { return String(r[c]) >= String(v); }); return this; };
  Q.prototype.lte = function (c, v) { this.f.push(function (r) { return String(r[c]) <= String(v); }); return this; };
  Q.prototype.or = function (expr) { var preds = parseOr(expr); this.f.push(function (r) { return preds.some(function (p) { return p(r); }); }); return this; };
  Q.prototype.order = function (c, opts) { this.o.push({ c: c, asc: !(opts && opts.ascending === false) }); return this; };
  Q.prototype.limit = function (n) { this.lim = n; return this; };
  Q.prototype.single = function () { this._single = true; return this; };
  Q.prototype.maybeSingle = function () { this._single = true; this.maybe = true; return this; };
  Q.prototype.insert = function (row) { this.op = 'insert'; this.payload = row; return this; };
  Q.prototype.update = function (row) { this.op = 'update'; this.payload = row; return this; };
  Q.prototype.delete = function () { this.op = 'delete'; return this; };
  Q.prototype.then = function (ok, bad) { return this._run().then(ok, bad); };

  Q.prototype._scope = function () {
    var t = this.t;
    if (t === 'restaurants') { var r = rid(); return function (x) { return r ? x.id === r : true; }; }
    if (SCOPED.indexOf(t) >= 0) { var q = rid(); return function (x) { return q ? x.restaurant_id === q : true; }; }
    return function () { return true; };
  };
  Q.prototype._rows = function () {
    var scope = this._scope(), fs = this.f, self = this;
    var rows = (state[this.t] || []).filter(function (r) { return scope(r) && fs.every(function (f) { return f(r); }); });
    if (this.o.length) {
      rows = rows.slice().sort(function (a, b) {
        for (var i = 0; i < self.o.length; i++) {
          var o = self.o[i], c = cmp(a[o.c], b[o.c]);
          if (c) return o.asc ? c : -c;
        }
        return 0;
      });
    }
    if (this.lim != null) rows = rows.slice(0, this.lim);
    return rows;
  };
  Q.prototype._run = function () {
    var self = this;
    return ready.then(function () {
      var t = self.t;
      if (!state[t]) state[t] = [];
      if (self.op === 'insert') {
        var rows = Array.isArray(self.payload) ? self.payload : [self.payload];
        var out = rows.map(function (r) {
          var row = JSON.parse(JSON.stringify(r));
          if (DEFAULTS[t]) DEFAULTS[t](row);
          if (SCOPED.indexOf(t) >= 0 && !row.restaurant_id) row.restaurant_id = rid();
          if (t === 'profiles' && !row.id) row.id = uuid();
          state[t].push(row);
          return row;
        });
        save();
        return { data: out, error: null };
      }
      if (self.op === 'update') {
        var hit = self._rows(), patch = self.payload;
        hit.forEach(function (r) { for (var k in patch) r[k] = patch[k]; });
        save();
        return { data: hit, error: null };
      }
      if (self.op === 'delete') {
        var del = self._rows();
        state[t] = state[t].filter(function (r) { return del.indexOf(r) < 0; });
        save();
        return { data: del, error: null };
      }
      var out = self._rows();
      if (/order_items/.test(self.cols)) {
        out = out.map(function (o) {
          var copy = JSON.parse(JSON.stringify(o));
          copy.order_items = state.order_items.filter(function (i) { return i.order_id === o.id; })
            .sort(function (a, b) { return cmp(a.id, b.id); });
          return copy;
        });
      } else {
        out = out.map(function (o) { return JSON.parse(JSON.stringify(o)); });
      }
      if (self._single) {
        if (!out.length) {
          if (self.maybe) return { data: null, error: null };
          return { data: null, error: { message: 'Row not found', code: 'PGRST116' } };
        }
        return { data: out[0], error: null };
      }
      return { data: out, error: null };
    });
  };

  /* ---------------- rpc ---------------- */
  function settings() {
    var r = rid() ? one('restaurants', function (x) { return x.id === rid(); }) : null;
    return (r && r.settings) || {};
  }
  function profileName(id) { var p = one('profiles', function (x) { return x.id === id; }); return p ? p.full_name : null; }
  function log(restaurant, order_id, status, by) {
    state.order_log.push({ id: uuid(), restaurant_id: restaurant, order_id: order_id, status: status, by_name: by || null, at: nowISO() });
  }
  function move(restaurant, product_id, delta, reason, order_id) {
    state.stock_movements.push({
      id: uuid(), restaurant_id: restaurant, product_id: product_id, delta: num(delta),
      reason: reason || null, order_id: order_id || null, created_by: (me() || {}).id || null, created_at: nowISO()
    });
  }

  var RPC = {
    slug_available: function () { return true; },

    create_restaurant: function (a) {
      var u = currentUser();
      if (!u) throw fail('لازم تسجل دخول الأول');
      if (one('profiles', function (p) { return p.id === u.id; })) throw fail('الحساب ده متسجل بمطعم بالفعل');
      var name = String(a.p_name || '').trim();
      var full = String(a.p_full_name || '').trim();
      var slug = String(a.p_slug || '').trim().toLowerCase();
      if (name.length < 2 || name.length > 60) throw fail('اسم المطعم لازم يكون من ٢ لـ ٦٠ حرف');
      if (full.length < 2 || full.length > 60) throw fail('اكتب اسم المسؤول');
      if (!slug) slug = name.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'my-restaurant';
      var restaurant = {
        id: uuid(), name: name, slug: slug, logo: null, order_counter: 0, created_at: nowISO(),
        settings: { currency: 'ج.م', tax_percent: 0, footer_text: 'شكراً لزيارتكم' }
      };
      state.restaurants.push(restaurant);
      state.profiles.push({
        id: u.id, restaurant_id: restaurant.id, username: u.username, full_name: full,
        role: 'admin', active: true, created_at: nowISO()
      });
      save();
      return { restaurant_id: restaurant.id, slug: slug, name: name, username: u.username };
    },

    change_slug: function (a) {
      var r = one('restaurants', function (x) { return x.id === rid(); });
      if (!r || !isAdmin()) throw fail('غير مسموح');
      var slug = String(a.p_slug || '').trim().toLowerCase();
      if (!slug) throw fail('اكتب كود صحيح');
      r.slug = slug; save();
      return slug;
    },

    create_staff: function (a) {
      var r = rid();
      if (!r || !isAdmin()) throw fail('غير مسموح');
      var username = String(a.p_username || '').toLowerCase().trim();
      var password = String(a.p_password || '');
      var name = String(a.p_name || '').trim();
      var role = String(a.p_role || '');
      if (!/^[a-z0-9._-]{3,30}$/.test(username)) throw fail('اسم المستخدم لازم يكون حروف إنجليزية وأرقام (3 إلى 30 حرف) بدون مسافات');
      if (password.length < 6) throw fail('كلمة السر لازم تكون 6 حروف على الأقل');
      if (role !== 'admin' && role !== 'staff') throw fail('صلاحية غير صحيحة');
      if (one('users', function (u) { return u.username === username; })) throw fail('اسم المستخدم مستخدم بالفعل');
      var id = uuid(), salt = uuid().slice(0, 8);
      state.users.push({ id: id, username: username, email: username + '@rstpos.app', salt: salt, created_at: nowISO() });
      state.profiles.push({ id: id, restaurant_id: r, username: username, full_name: name, role: role, active: true, created_at: nowISO() });
      save();
      return hashPw(password, salt).then(function (h) {
        var u = one('users', function (x) { return x.id === id; }); u.hash = h; save();
        return id;
      });
    },

    update_staff: function (a) {
      var r = rid();
      if (!r || !isAdmin()) throw fail('غير مسموح');
      var p = one('profiles', function (x) { return x.id === a.p_id && x.restaurant_id === r; });
      if (!p) throw fail('الموظف غير موجود');
      var role = String(a.p_role || '');
      if (role !== 'admin' && role !== 'staff') throw fail('صلاحية غير صحيحة');
      var active = a.p_active !== false;
      if (p.role === 'admin' && p.active && (role !== 'admin' || !active)) {
        var other = state.profiles.filter(function (x) { return x.restaurant_id === r && x.role === 'admin' && x.active && x.id !== p.id; });
        if (!other.length) throw fail('لازم يفضل مدير واحد على الأقل');
      }
      p.full_name = String(a.p_name || '').trim();
      p.role = role; p.active = active;
      var pw = a.p_password;
      save();
      if (pw != null && pw !== '') {
        if (String(pw).length < 6) throw fail('كلمة السر لازم تكون 6 حروف على الأقل');
        var u = one('users', function (x) { return x.id === p.id; });
        if (u) return hashPw(String(pw), u.salt).then(function (h) { u.hash = h; save(); });
      }
      return null;
    },

    place_sale: function (a) {
      var r = rid();
      if (!r) throw fail('غير مسموح');
      var items = a.p_items;
      if (!Array.isArray(items) || !items.length) throw fail('الفاتورة فاضية');
      var rest = one('restaurants', function (x) { return x.id === r; });
      var who = profileName((me() || {}).id);
      rest.order_counter = num(rest.order_counter) + 1;
      var n = rest.order_counter;
      var oid = uuid();
      var st = rest.settings || {};
      var order = {
        id: oid, restaurant_id: r, number: n, type: 'sale',
        customer_name: (a.p_customer || '').trim() || null,
        notes: (a.p_notes || '').trim() || null,
        status: 'new', payment_method: a.p_payment || 'cash',
        created_by: (me() || {}).id || null, created_by_name: who,
        created_at: nowISO(), updated_at: nowISO(),
        subtotal: 0, discount: 0, tax: 0, total: 0
      };
      state.orders.push(order);
      var sub = 0;
      items.forEach(function (it) {
        var qty = q3(num(it.qty));
        if (!(qty > 0)) throw fail('كمية غير صحيحة');
        var pr = one('products', function (x) { return x.id === it.product_id && x.restaurant_id === r && x.active; });
        if (!pr) throw fail('الصنف غير متاح');
        var u = pr.unit || 'قطعة';
        if (pr.track_stock) {
          if (num(pr.stock) + 1e-9 < qty) throw fail('المخزون غير كافي: ' + pr.name + ' (المتاح ' + q3(pr.stock) + ' ' + u + ')');
          pr.stock = q3(num(pr.stock) - qty);
          move(r, pr.id, -qty, 'فاتورة #' + n, oid);
        }
        state.order_items.push({
          id: uuid(), restaurant_id: r, order_id: oid, product_id: pr.id, name: pr.name,
          price: num(pr.price), cost: num(pr.cost), qty: qty,
          unit: u, disp_unit: it.disp_unit || u, disp_qty: q3(it.disp_qty != null ? it.disp_qty : qty),
          notes: (it.notes || '').trim() || null
        });
        sub += num(pr.price) * qty;
      });
      var disc = Math.min(Math.max(num(a.p_discount), 0), sub);
      var base = sub - disc;
      var tx = Math.round(base * num(st.tax_percent) * 100) / 100;
      order.subtotal = Math.round(sub * 100) / 100;
      order.discount = Math.round(disc * 100) / 100;
      order.tax = tx;
      order.total = Math.round((base + tx) * 100) / 100;
      log(r, oid, 'new', who);
      save();
      return oid;
    },
    cancel_sale: function (a) {
      var r = rid();
      if (!r || !isAdmin()) throw fail('غير مسموح');
      var o = one('orders', function (x) { return x.id === a.p_id && x.restaurant_id === r; });
      if (!o) throw fail('الفاتورة غير موجودة');
      if (o.status === 'cancelled') throw fail('الفاتورة ملغية بالفعل');
      var who = profileName((me() || {}).id);
      state.order_items.filter(function (i) { return i.order_id === o.id; }).forEach(function (i) {
        var pr = one('products', function (p) { return p.id === i.product_id; });
        if (pr && pr.track_stock) {
          pr.stock = q3(num(pr.stock) + num(i.qty));
          move(r, pr.id, num(i.qty), 'إلغاء فاتورة #' + o.number, o.id);
        }
      });
      o.status = 'cancelled'; o.updated_at = nowISO();
      log(r, o.id, 'cancelled', who);
      save();
      return null;
    },
    adjust_stock: function (a) {
      var r = rid();
      if (!r || !isAdmin()) throw fail('غير مسموح');
      var pr = one('products', function (x) { return x.id === a.p_product && x.restaurant_id === r; });
      if (!pr) throw fail('المنتج غير موجود');
      pr.stock = num(pr.stock) + num(a.p_delta);
      move(r, pr.id, num(a.p_delta), a.p_reason || 'تعديل يدوي', null);
      save();
      return null;
    },

    check_in: function () {
      var r = rid();
      if (!r) throw fail('غير مسموح');
      var u = (me() || {}).id;
      if (state.attendance.some(function (x) { return x.user_id === u && !x.check_out; })) throw fail('أنت مسجل حضور بالفعل');
      var id = uuid();
      state.attendance.push({ id: id, restaurant_id: r, user_id: u, work_date: cairoDay(nowISO()), check_in: nowISO(), check_out: null });
      save();
      return id;
    },

    check_out: function () {
      var r = rid();
      if (!r) throw fail('غير مسموح');
      var u = (me() || {}).id;
      var open = state.attendance.filter(function (x) { return x.user_id === u && !x.check_out; });
      if (!open.length) throw fail('مفيش حضور مفتوح');
      open.forEach(function (x) { x.check_out = nowISO(); });
      save();
      return null;
    },

    open_shift: function () {
      var r = rid();
      if (!r || !isAdmin()) throw fail('غير مسموح');
      var open = state.shifts.filter(function (s) { return s.restaurant_id === r && s.status === 'open'; })[0];
      if (open) return JSON.parse(JSON.stringify(open));
      var s = {
        id: uuid(), restaurant_id: r, status: 'open', opened_at: nowISO(),
        opened_by: (me() || {}).id || null, opened_by_name: profileName((me() || {}).id),
        closed_at: null, closed_by: null, closed_by_name: null, summary: null, created_at: nowISO()
      };
      state.shifts.push(s); save();
      return JSON.parse(JSON.stringify(s));
    },

    close_shift: function (a) {
      var r = rid();
      if (!r || !isAdmin()) throw fail('غير مسموح');
      var s = one('shifts', function (x) { return x.id === a.p_id && x.restaurant_id === r; });
      if (!s) throw fail('الشيفت غير موجود');
      if (s.status !== 'open') throw fail('الشيفت مقفول بالفعل');
      var who = profileName((me() || {}).id);
      var to = nowISO();
      var from = new Date(s.opened_at).getTime(), end = new Date(to).getTime();
      var orders = state.orders.filter(function (o) {
        var t = new Date(o.created_at).getTime();
        return o.restaurant_id === r && t >= from && t < end;
      });
      var good = orders.filter(function (o) { return o.status !== 'cancelled'; });
      var cancelled = orders.filter(function (o) { return o.status === 'cancelled'; }).length;
      var sum = function (k) { return Math.round(good.reduce(function (x, o) { return x + num(o[k]); }, 0) * 100) / 100; };
      var lines = {}, pay = {}, qty = 0;
      good.forEach(function (o) {
        var pm = o.payment_method || 'cash';
        pay[pm] = Math.round(((pay[pm] || 0) + num(o.total)) * 100) / 100;
        state.order_items.filter(function (i) { return i.order_id === o.id; }).forEach(function (i) {
          var k = i.name + '|' + num(i.price) + '|' + (i.unit || '');
          lines[k] = lines[k] || { name: i.name, price: num(i.price), unit: i.unit || '', qty: 0, total: 0 };
          lines[k].qty += num(i.qty);
          lines[k].total += num(i.qty) * num(i.price);
          qty += num(i.qty);
        });
      });
      var rest = one('restaurants', function (x) { return x.id === r; });
      var summary = {
        shift_id: s.id, from: s.opened_at, to: to,
        opened_by: s.opened_by_name, closed_by: who, restaurant: rest ? rest.name : '',
        orders: good.length, cancelled: cancelled, qty: qty,
        subtotal: sum('subtotal'), discount: sum('discount'), service: sum('service'),
        tax: sum('tax'), total: sum('total'),
        lines: Object.keys(lines).map(function (k) { return lines[k]; }).sort(function (a, b) { return b.total - a.total || cmp(a.name, b.name); }),
        pay: pay
      };
      s.status = 'closed'; s.closed_at = to; s.closed_by = (me() || {}).id || null;
      s.closed_by_name = who; s.summary = summary;
      save();
      return summary;
    },

    report_data: function (a) {
      var r = rid();
      if (!r || !isAdmin()) throw fail('غير مسموح');
      var from = a.p_from, to = a.p_to;
      if (!from || !to || String(to) <= String(from)) throw fail('فترة غير صحيحة');
      var good = state.orders.filter(function (o) {
        if (o.restaurant_id !== r || o.status === 'cancelled') return false;
        var d = cairoDay(o.created_at);
        return d >= from && d < to;
      });
      var s = function (k) { return Math.round(good.reduce(function (x, o) { return x + num(o[k]); }, 0) * 100) / 100; };
      var ids = {};
      good.forEach(function (o) { ids[o.id] = 1; });
      var items = good.reduce(function (arr, o) {
        return arr.concat(state.order_items.filter(function (i) { return i.order_id === o.id; }));
      }, []);
      var qty = 0, cogs = 0;
      items.forEach(function (i) { qty += num(i.qty); cogs += num(i.qty) * num(i.cost); });
      var days = {}, byItem = {}, pay = {}, hours = {};
      good.forEach(function (o) {
        var d = cairoDay(o.created_at);
        days[d] = days[d] || { d: d, orders: 0, total: 0 };
        days[d].orders++; days[d].total = Math.round((days[d].total + num(o.total)) * 100) / 100;
        var pm = o.payment_method || 'cash';
        pay[pm] = pay[pm] || { orders: 0, total: 0 };
        pay[pm].orders++; pay[pm].total = Math.round((pay[pm].total + num(o.total)) * 100) / 100;
        var h = cairoHour(o.created_at);
        hours[h] = hours[h] || { h: h, orders: 0, total: 0 };
        hours[h].orders++; hours[h].total = Math.round((hours[h].total + num(o.total)) * 100) / 100;
      });
      items.forEach(function (i) {
        var k = i.name + '|' + (i.unit || '');
        byItem[k] = byItem[k] || { name: i.name, unit: i.unit || '', qty: 0, total: 0, cogs: 0 };
        byItem[k].qty += num(i.qty);
        byItem[k].total += num(i.qty) * num(i.price);
        byItem[k].cogs += num(i.qty) * num(i.cost);
      });
      var subtotal = s('subtotal'), total = s('total');
      return {
        from: from, to: to,
        totals: {
          orders: good.length, subtotal: subtotal, discount: s('discount'), service: s('service'),
          tax: s('tax'), total: total, qty: qty, cogs: Math.round(cogs * 100) / 100,
          profit: Math.round((subtotal - cogs) * 100) / 100,
          avg: good.length ? Math.round(total / good.length * 100) / 100 : 0
        },
        days: Object.keys(days).sort().map(function (k) { return days[k]; }),
        items: Object.keys(byItem).map(function (k) { return byItem[k]; })
          .sort(function (x, y) { return y.total - x.total || cmp(x.name, y.name); }),
        pay: pay,
        hours: Object.keys(hours).sort(function (x, y) { return x - y; }).map(function (k) { return hours[k]; })
      };
    }
  };

  /* ---------------- auth ---------------- */
  var auth = {
    getSession: function () {
      return ready.then(function () {
        var u = currentUser();
        if (!u) return { data: { session: null }, error: null };
        return { data: { session: { access_token: 'local', token_type: 'bearer', user: { id: u.id, email: u.email } } }, error: null };
      });
    },
    signInWithPassword: function (c) {
      return ready.then(function () {
        var email = String((c && c.email) || '').toLowerCase().trim();
        var pw = String((c && c.password) || '');
        var u = one('users', function (x) { return x.email === email; });
        if (!u) return { data: { session: null, user: null }, error: { message: 'Invalid login credentials' } };
        return hashPw(pw, u.salt).then(function (h) {
          if (h !== u.hash) return { data: { session: null, user: null }, error: { message: 'Invalid login credentials' } };
          writeSes({ user_id: u.id });
          return { data: { session: { access_token: 'local', user: { id: u.id, email: u.email } }, user: { id: u.id, email: u.email } }, error: null };
        });
      });
    },
    signUp: function (c) {
      return ready.then(function () {
        var email = String((c && c.email) || '').toLowerCase().trim();
        var pw = String((c && c.password) || '');
        if (!email || !pw) return { data: null, error: { message: 'بيانات ناقصة' } };
        if (one('users', function (x) { return x.email === email; })) {
          return { data: null, error: { message: 'User already registered' } };
        }
        var id = uuid(), salt = uuid().slice(0, 8);
        var username = email.split('@')[0];
        var u = { id: id, username: username, email: email, salt: salt, created_at: nowISO() };
        state.users.push(u);
        return hashPw(pw, salt).then(function (h) {
          u.hash = h; save(); writeSes({ user_id: id });
          return { data: { session: { access_token: 'local', user: { id: id, email: email } }, user: { id: id, email: email } }, error: null };
        });
      });
    },
    signOut: function () { writeSes(null); return Promise.resolve({ error: null }); },
    updateUser: function (c) {
      return ready.then(function () {
        var u = currentUser();
        if (!u) return { data: null, error: { message: 'غير مسموح' } };
        var pw = String((c && c.password) || '');
        if (pw.length < 6) return { data: null, error: { message: 'كلمة السر لازم تكون 6 حروف على الأقل' } };
        return hashPw(pw, u.salt).then(function (h) { u.hash = h; save(); return { data: { user: { id: u.id } }, error: null }; });
      });
    },
    onAuthStateChange: function () { return { data: { subscription: { unsubscribe: function () {} } } }; }
  };

  /* ---------------- realtime stub ---------------- */
  function channel() {
    var c = {
      on: function () { return c; },
      subscribe: function () { return c; },
      unsubscribe: function () { return c; }
    };
    return c;
  }

  /* ---------------- public API ---------------- */
  window.supabase = {
    createClient: function () {
      return {
        from: function (t) { return new Q(t); },
        rpc: function (name, args) {
          return ready.then(function () {
            if (!RPC[name]) return { data: null, error: { message: 'Unknown function: ' + name } };
            try {
              var out = RPC[name](args || {});
              if (out && typeof out.then === 'function') {
                return out.then(function (v) { save(); return { data: v === undefined ? null : v, error: null }; })
                  .catch(function (e) { return { data: null, error: { message: e.message || String(e) } }; });
              }
              save();
              return { data: out === undefined ? null : out, error: null };
            } catch (e) {
              return { data: null, error: { message: e.message || String(e) } };
            }
          });
        },
        auth: auth,
        channel: channel,
        removeChannel: function () {}
      };
    }
  };

  window.LocalDB = {
    hasUsers: function () { return ready.then(function () { return state.users.length > 0; }); },
    flush: flush,
    reset: function () {
      state = blank(); writeSes(null);
      if (db) { try { db.transaction(STORE, 'readwrite').objectStore(STORE).delete(KEY); } catch (e) {} }
      try { localStorage.removeItem(DBNAME); } catch (e) {}
    }
  };

  ready = openDB();
})();
