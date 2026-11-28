/* PL recupera prova (28/11/2026): se a conexão com o gerador cair (rede móvel, navegador do Instagram/Facebook,
   tela bloqueada) ou o proxy responder 502/503/504, o gerador termina a prova mesmo assim e guarda a imagem pelo
   código req_id. Em vez de mostrar ALTA DEMANDA, o widget busca a prova pronta por até 3 min. */
window.__plFetchProva = async function (url, fd, repete500) {
  var req = fd.get && fd.get('req_id');
  if (!req) { req = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10); try { fd.append('req_id', req); } catch (_) {} }
  var t0 = Date.now();
  var tr = function (t, m) { try { window.__plTrace && window.__plTrace(t, m, { ms: Date.now() - t0, rede: (navigator.connection || {}).effectiveType || null }); } catch (_) {} };
  var busca = async function () {
    while (Date.now() - t0 < 180000) {
      await new Promise(function (r) { setTimeout(r, 3000); });
      try {
        var r = await fetch('https://n8n.segredosdodrop.com/webhook/pl-prova-resultado', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ req_id: req, inline: 1 }) });
        var d = await r.json();
        if (d && d.pronto && d.data) { var bin = atob(d.data), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); return new Blob([arr], { type: d.mime || 'image/png' }); }
      } catch (_) {}
    }
    return null;
  };
  var comoResposta = function (bl) { return { ok: true, status: 200, statusText: 'OK', headers: { get: function () { return 'image/png'; } }, blob: function () { return Promise.resolve(bl); }, json: function () { return Promise.resolve({}); } }; };
  var res;
  try { res = await fetch(url, { method: 'POST', body: fd }); }
  catch (e) {
    var u1 = await busca();
    if (!u1) { tr('motivo da tela de erro', 'gerador: conexao caiu e a prova nao apareceu (' + String((e && e.message) || e) + ')'); throw e; }
    tr('prova recuperada', 'conexao caiu (' + String((e && e.message) || e) + ') - prova buscada pelo codigo');
    return comoResposta(u1);
  }
  if (repete500 && res.status === 500) { tr('gerador 500 - nova tentativa', 'repetindo a prova 1x'); try { res = await fetch(url, { method: 'POST', body: fd }); } catch (e2) { var u0 = await busca(); if (u0) return comoResposta(u0); throw e2; } }
  if (res.status === 502 || res.status === 503 || res.status === 504) {
    var u2 = await busca();
    if (u2) { tr('prova recuperada', 'HTTP ' + res.status + ' - prova buscada pelo codigo'); return comoResposta(u2); }
    tr('motivo da tela de erro', 'gerador: HTTP ' + res.status + ' e a prova nao apareceu');
  } else if (!res.ok && res.status !== 400 && res.status !== 401 && res.status !== 403) {
    tr('motivo da tela de erro', 'gerador: HTTP ' + res.status);
  }
  return res;
};
(function () {
    function toJpeg(file){return new Promise(function(res){try{var img=new Image();var u=URL.createObjectURL(file);img.onload=function(){URL.revokeObjectURL(u);var w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;if(!w||!h){res(file);return;}var sc=Math.min(1,1280/Math.max(w,h));var cw=Math.round(w*sc),ch=Math.round(h*sc);var c=document.createElement('canvas');c.width=cw;c.height=ch;c.getContext('2d').drawImage(img,0,0,cw,ch);c.toBlob(function(b){res(b||file);},'image/jpeg',0.92);};img.onerror=function(){URL.revokeObjectURL(u);res(file);};img.src=u;}catch(e){res(file);}});}

    function isValidBRPhone(nums) {
        function setErr(msg) {
            var el = document.getElementById('q-phone-error');
            if (el) el.textContent = msg;
        }
        if (nums.length < 10) { setErr('N\u00famero incompleto — informe DDD + n\u00famero'); return false; }
        if (nums.length > 11) { setErr('N\u00famero longo demais'); return false; }
        if (!/^[1-9][1-9]/.test(nums)) { setErr('DDD inv\u00e1lido'); return false; }
        if (nums.length === 11 && nums[2] !== '9') { setErr('Celular deve come\u00e7ar com 9 ap\u00f3s o DDD'); return false; }
        var local = nums.length === 11 ? nums.slice(3) : nums.slice(2);
        if (/^(\d)\1+$/.test(local)) { setErr('N\u00famero n\u00e3o parece real — confira'); return false; }
        if (/(\d)\1{5,}/.test(local)) { setErr('N\u00famero n\u00e3o parece real — confira'); return false; }
        if (/^(?:01234567|12345678|23456789|34567890|98765432|87654321|76543210|0123456789|1234567890)/.test(local)) { setErr('N\u00famero n\u00e3o parece real — confira'); return false; }
        return true;
    }


    // ─── SEO BACKLINK BADGE (mini logo discreto pro crawler do Google) ───
    (function() {
        function injectPLBadge() {
            try {
                if (document.querySelector('.pl-seo-badge')) return;
                var path = window.location.pathname;
                var isProduct = path.includes('/produto/') || path.includes('/produtos/') || path.includes('/products/') || path.includes('/p/') || document.querySelector('meta[property="og:type"][content="product"]');
                if (!isProduct) return;
                var b = document.createElement('div');
                b.className = 'pl-seo-badge';
                b.style.cssText = 'text-align:center;padding:4px 0;margin:0;opacity:0.5;line-height:1;';
                var a = document.createElement('a');
                a.href = 'https://provoulevou.com.br?utm_source=widget&utm_medium=lojista&utm_campaign=laeva';
                a.target = '_blank';
                a.rel = 'noopener';
                a.title = 'Provador Virtual de Roupas — Provou Levou';
                a.style.cssText = 'display:inline-block;text-decoration:none;border:0;outline:0;';
                var img = document.createElement('img');
                img.src = 'https://i.ibb.co/MD3B4FQf/Logo-provou-preto-1.png';
                img.alt = 'Provador Virtual de Roupas — Provou Levou';
                img.style.cssText = 'height:12px;width:auto;border:0;display:block;';
                a.appendChild(img);
                b.appendChild(a);
                document.body.appendChild(b);
            } catch(e) {}
        }
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectPLBadge);
        else injectPLBadge();
        setTimeout(injectPLBadge, 2500);
    })();


    // ─── LOG HELPER ───────────────────────────────────────────────────────────────
    const LOG = {
        info: (...a) => console.log('[PL]', ...a),
        ok: (...a) => console.log('[PL✓]', ...a),
        warn: (...a) => console.warn('[PL⚠]', ...a),
        error: (...a) => console.error('[PL✗]', ...a),
        group: (...a) => console.group('[PL]', ...a),
        end: () => console.groupEnd(),
    };

    // ===============================================
    // 0. CHAVE DA LOJA LAEVA
    // ===============================================
    const apiKey = "pl_live_ff6ad024abba3c48860f831a93a16b924b91aee1187b07476efa7b11b14d9c4f";
    window.PROVOU_LEVOU_API_KEY = apiKey;

    const WEBHOOK_PROVA = 'https://n8n.segredosdodrop.com/webhook/quantic-materialize';
    const LOGO_URL = 'https://images.tcdn.com.br/img/img_prod/1401014/1748467573_logo.png';

    const WEBHOOK_LIMITE = 'https://n8n.segredosdodrop.com/webhook/limite-provas';
    const DAILY_LIMIT = 99999; // Limite desativado para a Laeva

    // ── Tracking de abertura do provador (mesmo sem provar) ──
    const WEBHOOK_OPEN = 'https://n8n.segredosdodrop.com/webhook/pl-provador-open';
    function plSid() {
        try {
            var s = localStorage.getItem('pl_sid');
            if (!s) { s = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem('pl_sid', s); }
            return s;
        } catch (e) { return 'nostore'; }
    }
    function plProdName() {
        return (document.querySelector('h1.product-name, h1.product__title, .product-single__title, h1') || {}).innerText || document.title || '';
    }
    function plTrackOpen() {
        try {
            fetch(WEBHOOK_OPEN, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id: plSid(), origin: location.origin, produto: plProdName() }) }).catch(function () {});
        } catch (e) {}
    }
    function plTrackProved(rawPhone) {
        try {
            var d = (rawPhone || '').replace(/\D/g, '');
            if (d.length > 11 && d.slice(0, 2) === '55') d = d.slice(2);
            fetch(WEBHOOK_OPEN, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id: plSid(), proved: true, telefone_cliente: d || null }) }).catch(function () {});
        } catch (e) {}
    }

    LOG.info('Script carregado — Provador Virtual Laeva (Shopify)');

    // ─── TABELAS DE TAMANHOS ──────────────────────────────────────────────────────

    const SIZES_TOP = ['XXP', 'XP', 'P', 'M', 'G', 'XG', 'XXG', '3XG', '4XG', '5XG'];
    const SIZES_BOTTOM = ['36/XXP', '38/XP', '40/P', '42/M', '44/G', '46/XG', '48/XXG', '50/3XG', '52/4XG', '54/5XG'];
    const SIZES_BOTTOM_SW = ['XXP', 'XP', 'P', 'M', 'G', 'XG', 'XXG', '3XG', '4XG', '5XG'];

    const GRADE = {
        regular: [49, 51, 54, 57, 61, 62, 64, 66, 70, 73],
        oversized: [58, 60, 62, 64, 66, 70, 73, 76, 79, 83],
        oversizedSS: [58, 61, 63, 67, 70, 74, 78, 82, 87, 92],
        hoodie: [50, 53, 55, 58, 62, 65, 69, 74, 79, 83],
        boxyHoodie: [61, 77, 78, 79, 80, 81, 82, 83, 84, 85],
        puffer: [53, 56, 59, 61, 70, 74, 78, 82, 86, 90],
        vest: [52, 55, 57, 59, 63, 66, 70, 72, 76, 82],
        boxyHenley: [54, 56, 58, 64, 66, 68, 70, 76, 78, 84],
        bottomTailoring: [36, 38, 40, 42, 44, 46, 48, 50, 52, 54],
        bottomSweat: [36, 38, 40, 42, 44, 46, 48, 50, 52, 54],
        underwear: [36, 38, 40, 42, 44, 46, 48, 50, 52, 54],
        quadrilTailoring: [48, 50, 52, 56, 58, 60, 62, 64, 66, 68],
        quadrilSweat: [48, 50, 52, 54, 56, 58, 60, 62, 64, 66],
        quadrilUnderwear: [50, 52, 54, 56, 58, 60, 62, 64, 66, 68],
    };

    // ─── ESTIMATIVA DE MEDIDAS FEMININAS (PESO/ALTURA → CINTURA/BUSTO/QUADRIL) ─
    function estimarMedidasFemininas(altura, peso) {
        if (altura < 3) altura *= 100;
        const imc = peso / Math.pow(altura / 100, 2);
        const dh = altura - 165; // diferença da altura média
        const cintura = 2.1 * imc + 0.05 * dh + 24;
        const busto = 2.05 * imc + 0.08 * dh + 43;
        const quadril = 1.8 * imc + 0.06 * dh + 58;
        LOG.info('Estimativa feminina: IMC=' + imc.toFixed(1) + ' → cintura=' + cintura.toFixed(1) + ' busto=' + busto.toFixed(1) + ' quadril=' + quadril.toFixed(1));
        return { cintura, busto, quadril };
    }

    // ─── TABELA DE MEDIDAS LAEVA (CALÇAS) ─────────────────────────────
    // Cada entrada: { label, cintura: [min, max], quadril: [min, max] }
    const LAEVA_CALCA_SIZES = [
        { label: 'P', cintura: [68, 82], quadril: [95, 104] },
        { label: 'M', cintura: [83, 94], quadril: [105, 116] },
        { label: 'G', cintura: [95, 114], quadril: [117, 130] },
    ];

    function calcLaevaCalca(cintura, quadril) {
        function findIdx(table, field, val) {
            for (let i = 0; i < table.length; i++) {
                if (val >= table[i][field][0] && val <= table[i][field][1]) return i;
            }
            return val < table[0][field][0] ? 0 : table.length - 1;
        }
        const idxC = findIdx(LAEVA_CALCA_SIZES, 'cintura', cintura);
        const idxQ = findIdx(LAEVA_CALCA_SIZES, 'quadril', quadril);
        const finalSize = LAEVA_CALCA_SIZES[Math.max(idxC, idxQ)];
        LOG.info('Recomendação calça Laeva: cintura=' + cintura + '(idx' + idxC + ') quadril=' + quadril + '(idx' + idxQ + ') → final: ' + finalSize.label);
        return finalSize.label;
    }

    // ─── TABELA DE MEDIDAS LAEVA (BLUSAS / BODY) ────────────────────
    const LAEVA_BLUSA_SIZES = [
        { label: 'P', cintura: [68, 78], busto: [86, 92], quadril: [99, 106] },
        { label: 'M', cintura: [79, 87], busto: [93, 107], quadril: [107, 114] },
        { label: 'G', cintura: [88, 108], busto: [108, 130], quadril: [115, 135] },
    ];

    function calcLaevaBlusa(altura, peso) {
        const med = estimarMedidasFemininas(altura, peso);
        function findIdx(table, field, val) {
            for (let i = 0; i < table.length; i++) {
                if (val >= table[i][field][0] && val <= table[i][field][1]) return i;
            }
            return val < table[0][field][0] ? 0 : table.length - 1;
        }
        const idxC = findIdx(LAEVA_BLUSA_SIZES, 'cintura', med.cintura);
        const idxB = findIdx(LAEVA_BLUSA_SIZES, 'busto', med.busto);
        const idxQ = findIdx(LAEVA_BLUSA_SIZES, 'quadril', med.quadril);
        const finalIdx = Math.max(idxC, idxB, idxQ);
        const finalSize = LAEVA_BLUSA_SIZES[finalIdx];
        LOG.info('Recomendação blusa Laeva: cintura=' + med.cintura.toFixed(1) + '(idx' + idxC + ') busto=' + med.busto.toFixed(1) + '(idx' + idxB + ') quadril=' + med.quadril.toFixed(1) + '(idx' + idxQ + ') → final: ' + finalSize.label);
        return finalSize.label;
    }

    // Tipo de produto detectado: 'calca', 'blusa' ou null
    let marianaType = null;

    // ─── DETECÇÃO DO PRODUTO ──────────────────────────────────────────────────────

    function detectProduct(name) {
        const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const n = norm(name);
        LOG.group('Detecção de produto');
        LOG.info('Nome: "' + name + '" → "' + n + '"');

        // Usa o tipo do produto publicado pela Shopify quando estiver disponível.
        let cat = '';
        try {
            if (window.dataLayer) {
                for (let i = 0; i < window.dataLayer.length; i++) {
                    if (window.dataLayer[i] && window.dataLayer[i].category) {
                        cat = norm(window.dataLayer[i].category);
                        break;
                    }
                }
            }
        } catch (e) { }
        try {
            const productJson = document.querySelector('script[type="application/json"][data-product-json]');
            if (productJson) cat = norm((JSON.parse(productJson.textContent || '{}') || {}).type || cat);
        } catch (e) { }
        LOG.info('Categoria Shopify: "' + (cat || '(não encontrada)') + '"');

        // Concatena categoria + nome para busca
        const txt = cat + ' ' + n;
        LOG.info('Texto para match: "' + txt + '"');

        let result;
        // Legging, calça, short e ciclista usam cintura e quadril.
        if (/\bcalca|legging|flare|skinny|pantalona|wide.?leg|jogger|bermuda|shorts?|ciclista\b/.test(txt)) {
            result = { category: 'bottom', fit: 'mariana_calca' };
        }
        // Tudo que não é calça → peso e altura (Jaqueta, Blusas, Body, Vestidos, Macações, etc.)
        else {
            result = { category: 'top', fit: 'mariana_blusa' };
        }
        LOG.ok('Resultado:', JSON.stringify(result), '→ marianaType será:', result.fit === 'mariana_calca' ? 'calca' : 'blusa');
        LOG.end();
        return result;
    }

    // ─── CÁLCULOS DE MEDIDAS ──────────────────────────────────────────────────────

    function estimarTorax(altura, peso) {
        if (altura < 3) altura *= 100;
        let circ = 0.65 * peso + 56;
        const imc = peso / Math.pow(altura / 100, 2);
        if (imc > 30) circ += 4; else if (imc > 25) circ += 2;
        LOG.info('Tórax estimado: ' + circ.toFixed(1) + 'cm  |  IMC: ' + imc.toFixed(1));
        return circ;
    }

    function findClosest(arr, val) {
        let idx = 0, minDiff = Infinity;
        arr.forEach((v, i) => { const d = Math.abs(v - val); if (d < minDiff) { minDiff = d; idx = i; } });
        return idx;
    }

    let recommendedSize = 'M';
    let currentProduct = { category: 'top', fit: 'regular' };

    function calcTop(fit) {
        const altura = parseFloat(document.getElementById('mc-h-val').value);
        const peso = parseFloat(document.getElementById('mc-w-val').value);
        if (!altura || !peso) return;
        const torax = estimarTorax(altura, peso);
        const folga = { regular: 4, oversized: 8, oversizedSS: 8, hoodie: 6, boxyHoodie: 12, puffer: 10, vest: 5, boxyHenley: 9 };
        const larguraAlvo = torax / 2 + (folga[fit] || 4);
        recommendedSize = SIZES_TOP[findClosest(GRADE[fit], larguraAlvo)];
        LOG.group('Cálculo de tamanho (top)');
        LOG.info('Fit: ' + fit + '  |  Folga: ' + (folga[fit] || 4) + 'cm');
        LOG.info('Largura alvo (meia-tórax + folga): ' + larguraAlvo.toFixed(1) + 'cm');
        LOG.ok('Tamanho recomendado: ' + recommendedSize);
        LOG.end();
        // if (document.getElementById('mc-res-letter')) document.getElementById('mc-res-letter').innerText = recommendedSize;
    }

    function calcBottom(fit) {
        const cintura = parseFloat(document.getElementById('mc-cin-val').value);
        const quadril = parseFloat(document.getElementById('mc-quad-val').value);
        if (!cintura || !quadril) return;
        let gradeC, gradeQ, sizes;
        if (fit === 'tailoring') { gradeC = GRADE.bottomTailoring; gradeQ = GRADE.quadrilTailoring; sizes = SIZES_BOTTOM; }
        else if (fit === 'underwear') { gradeC = GRADE.underwear; gradeQ = GRADE.quadrilUnderwear; sizes = SIZES_BOTTOM_SW; }
        else { gradeC = GRADE.bottomSweat; gradeQ = GRADE.quadrilSweat; sizes = SIZES_BOTTOM_SW; }
        const idxC = findClosest(gradeC, cintura / 2);
        const idxQ = findClosest(gradeQ, quadril / 2);
        recommendedSize = sizes[Math.max(idxC, idxQ)];
        LOG.group('Cálculo de tamanho (bottom)');
        LOG.info('Fit: ' + fit + '  |  Cintura: ' + cintura + 'cm  |  Quadril: ' + quadril + 'cm');
        LOG.info('Índice cintura: ' + idxC + '  |  Índice quadril: ' + idxQ + '  →  usado: ' + Math.max(idxC, idxQ));
        LOG.ok('Tamanho recomendado: ' + recommendedSize);
        LOG.end();
        // if (document.getElementById('mc-res-letter')) document.getElementById('mc-res-letter').innerText = recommendedSize;
    }

    function calculateFinalSize() {
        if (marianaType === 'calca') {
            const cintura = parseFloat(document.getElementById('mc-cin-val')?.value);
            const quadril = parseFloat(document.getElementById('mc-quad-val')?.value);
            if (!cintura || !quadril) return null;
            recommendedSize = calcLaevaCalca(cintura, quadril);
            return recommendedSize;
        }
        if (marianaType === 'blusa') {
            const altura = parseFloat(document.getElementById('mc-blusa-h-val')?.value);
            const peso = parseFloat(document.getElementById('mc-blusa-w-val')?.value);
            if (!altura || !peso) return null;
            recommendedSize = calcLaevaBlusa(altura, peso);
            return recommendedSize;
        }
        return null;
    }

    // ─── LOCK / UNLOCK SCROLL DA PÁGINA ──────────────────────────────────────────

    let scrollY = 0;

    function lockBodyScroll() {
        scrollY = window.scrollY;
        document.body.style.position = 'fixed';
        document.body.style.top = `-${scrollY}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
        document.body.style.overflowY = 'scroll';
    }

    function unlockBodyScroll() {
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.body.style.overflowY = '';
        window.scrollTo(0, scrollY);
    }

    // ─── ESTILOS ──────────────────────────────────────────────────────────────────

    const styles = `
        @import url('https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&family=Inter+Tight:wght@300;400;500;600&display=swap');

        :root {
            --mc-primary: #111111;
            --mc-bg: #ffffff;
            --mc-border: #111111;
            --mc-gray: #f7f6f4;
            --mc-text: #111111;
            --mc-text-light: #8a7a5a;
            --mc-gold: #000000;
            --font-display: 'Quicksand', sans-serif;
            --font-body: 'Quicksand', sans-serif;
        }

        @keyframes mc-shake { 0%,50%,100%{transform:rotate(0deg)} 10%,30%{transform:rotate(-10deg)} 20%,40%{transform:rotate(10deg)} }
        .mc-btn-trigger-ia {
            position: absolute; top: 60px; left: 15px; z-index: 10;
            background: none; border: none; padding: 0; cursor: pointer;
            width: 60px; height: 60px; display: flex; align-items: center; justify-content: center;
            filter: drop-shadow(0 2px 6px rgba(0,0,0,0.18));
            animation: mc-shake 3s infinite;
        }
        .mc-btn-trigger-ia:hover { filter: drop-shadow(0 4px 12px rgba(0,0,0,0.28)); animation-play-state: paused; transform: scale(1.1) !important; }
        .mc-btn-trigger-ia img { width: 100%; height: 100%; object-fit: contain; }

        .pl-buy-btn-container { width: 100%; position: relative; margin: 35px auto 15px; max-width: 200px; }
        .pl-btn-provador-buy {
            display: flex !important; align-items: center !important; justify-content: center !important; gap: 10px !important;
            width: 100% !important; height: 45px !important;
            background-color: #ffffff !important; color: #000000 !important;
            border: 1px solid #000000 !important; border-radius: 0 !important;
            font-family: 'Work Sans', sans-serif !important; font-size: 10px !important;
            font-weight: 700 !important; text-transform: uppercase !important;
            letter-spacing: 2px !important; cursor: pointer !important; transition: all 0.3s ease !important;
        }
        .pl-btn-provador-buy:hover { background-color: #000000 !important; color: #ffffff !important; }

        @keyframes mc-modal-in { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        #mc-modal-ia {
            display: none; position: fixed; inset: 0;
            background: rgba(240,238,235,0.96);
            z-index: 2147483646; align-items: center; justify-content: center;
            font-family: var(--font-body);
        }
        .mc-card-ia {
            background: var(--mc-bg); width: 100%; max-width: 480px;
            padding: 0; position: relative; color: var(--mc-text);
            border: none; border-radius: 20px; max-height: 94vh;
            display: flex; flex-direction: column; overflow: hidden;
            box-shadow: 0 32px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06);
            animation: mc-modal-in 0.35s cubic-bezier(0.22,1,0.36,1);
        }
        .mc-content-scroll { padding: 28px 28px 32px; overflow-y: auto; flex: 1; text-align: center; display: flex; flex-direction: column; gap: 20px; }
        .mc-close-ia {
            position: absolute; top: 18px; right: 18px;
            background: none; border: none; color: var(--mc-text-light);
            cursor: pointer; font-size: 26px; z-index: 100; font-weight: 300; line-height: 1; padding: 4px 6px;
        }
        .mc-close-ia:hover { color: var(--mc-text); }

        #mc-header-provador { text-align: center; display: flex; flex-direction: column; gap: 10px; align-items: center; border-bottom: 1px solid var(--mc-gold); padding-bottom: 20px; }
        #mc-header-provador h1 { margin: 0; font-family: var(--font-display); font-size: 26px; letter-spacing: 4px; text-transform: uppercase; color: var(--mc-text); font-weight: 400; line-height: 1; }

        #mc-step-upload { display: flex; flex-direction: column; gap: 16px; }

        .mc-lead-form { display: flex; flex-direction: column; gap: 16px; }
        .mc-group { flex: 1; }
        .mc-group label { display: block; font-size: 10px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: var(--mc-text-light); margin-bottom: 8px; }
        .mc-input-row { display: flex; gap: 12px; }
        .mc-lead-form .mc-input,
        .mc-lead-form input[type="text"].mc-input,
        .mc-lead-form input[type="tel"].mc-input,
        .mc-lead-form input[type="number"].mc-input {
            width: 100% !important; height: 52px !important; padding: 0 16px !important;
            border: none !important; border-bottom: 1.5px solid #e8e8e8 !important;
            font-size: 16px !important; font-family: var(--font-body) !important;
            background: var(--mc-gray) !important; color: var(--mc-text) !important;
            outline: none !important; box-sizing: border-box !important;
            border-radius: 14px !important; -webkit-appearance: none !important; appearance: none !important;
            margin: 0 !important; text-align: center !important;
        }
        .mc-lead-form .mc-input:focus { border-bottom-color: var(--mc-gold) !important; background: #fff !important; }
        .mc-input-hint { font-size: 10px; color: var(--mc-text-light); margin-top: 4px; }
        .mc-status-msg { display: none; font-size: 10px; color: #ef4444; font-weight: 600; margin-top: 4px; }

        .mc-provas-msg:empty { display: none; }
        .mc-provas-msg {
            font-size: 13px; margin-top: 10px; letter-spacing: 0.3px;
            color: var(--mc-text, #1a1a1a); font-weight: 500;
            background: var(--mc-surface, #f7f6f4);
            border: 1px solid var(--mc-border, #e8e8e8);
            border-radius: 6px;
            padding: 10px 14px;
            text-align: center;
            transition: background 0.2s, color 0.2s, border-color 0.2s;
        }
        .mc-provas-msg.is-warn {
            color: #ef4444;
            background: rgba(239,68,68,0.08);
            border-color: rgba(239,68,68,0.3);
            font-weight: 600;
        }
        .mc-validation-hint {
            display: none;
            background: #cc3333;
            color: #fff;
            font-size: 13px;
            font-weight: 600;
            letter-spacing: 0.3px;
            padding: 12px 16px;
            border-radius: 8px;
            margin-bottom: 12px;
            text-align: center;
            box-shadow: 0 3px 10px rgba(204,51,51,0.25);
            animation: mc-pop-in 0.25s ease;
        }
        .mc-validation-hint.is-visible { display: block; }
        @keyframes mc-pop-in {
            0% { opacity: 0; transform: translateY(-6px); }
            100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes mc-shake-x {
            0%,100%{transform:translateX(0)}
            15%,45%,75%{transform:translateX(-6px)}
            30%,60%,90%{transform:translateX(6px)}
        }
        .mc-shake { animation: mc-shake-x 0.6s ease; }
        .mc-input.is-error, #mc-phone.is-error {
            border-color: #cc3333 !important;
            background: rgba(204,51,51,0.06) !important;
            box-shadow: 0 0 0 3px rgba(204,51,51,0.15);
        }
        #mc-trigger-upload.is-error {
            border-color: #cc3333 !important;
            background: rgba(204,51,51,0.06);
        }


        .mc-tips-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 16px 0; border-top: 1px solid #e8e8e8; border-bottom: 1px solid #e8e8e8; }
        .mc-tip-item { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 9px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: var(--mc-text-light); }
        .mc-tip-item i { color: var(--mc-gold); font-size: 20px; }

        #mc-trigger-upload { width: 120px; height: 160px; border: 2px dashed #e8e8e8; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; background: var(--mc-gray); transition: 0.2s; }
        #mc-trigger-upload:hover { border-color: var(--mc-gold); }
        #mc-trigger-upload i { font-size: 32px; color: var(--mc-gold); margin-bottom: 8px; }
        #mc-trigger-upload span { font-size: 9px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; }
        #mc-pre-view { width: 120px; height: 160px; overflow: hidden; border: 1px solid #e8e8e8; border-radius: 4px; }
        #mc-pre-img { width: 100%; height: 100%; object-fit: contain; background: var(--mc-gray); }


        .mc-btn-black {
            background: var(--mc-text); color: var(--mc-bg);
            border: none; border-radius: 14px; width: 100%; padding: 16px;
            font-family: var(--font-display); font-size: 18px; font-weight: 400;
            letter-spacing: 3px; text-transform: uppercase; cursor: pointer; margin-top: 4px; transition: 0.3s; box-sizing: border-box;
        }
        .mc-btn-black:disabled { background: #ccc; cursor: not-allowed; }
        .mc-btn-black:not(:disabled):hover { opacity: 0.82; }
        .mc-btn-buy { background: var(--mc-text); color: var(--mc-bg); border: none; width: 100%; padding: 18px; font-family: var(--font-display); font-size: 18px; letter-spacing: 3px; text-transform: uppercase; cursor: pointer; margin-bottom: 12px; transition: 0.3s; }
        .mc-btn-buy:hover { opacity: 0.82; }
        .mc-btn-outline { background: var(--mc-bg); color: var(--mc-text); border: 1.5px solid #e8e8e8; border-radius: 14px; width: 100%; padding: 16px; font-family: var(--font-display); font-size: 18px; letter-spacing: 3px; text-transform: uppercase; cursor: pointer; transition: 0.3s; box-sizing: border-box; }
        .mc-btn-outline:hover { border-color: var(--mc-text); }

        .mc-powered-footer { background: var(--mc-gray); padding: 10px 20px; display: flex; align-items: center; justify-content: center; gap: 7px; flex-shrink: 0; border-top: 1px solid var(--mc-gold); text-decoration: none; }
        .mc-powered-footer span { font-size: 8px; letter-spacing: 1.2px; text-transform: uppercase; color: var(--mc-text-light); }
        .mc-quantic-logo { height: 14px; width: auto; opacity: 0.7; }

        @keyframes mc-slide { from{transform:translateX(-100%)} to{transform:translateX(100%)} }
        @keyframes mc-pulse-text { 0%,100%{opacity:0.4} 50%{opacity:1} }
        @keyframes mc-alt-show { 0%,5%{opacity:0;transform:translateY(6px)} 15%,45%{opacity:1;transform:translateY(0)} 55%,100%{opacity:0;transform:translateY(-6px)} }
        @keyframes mc-alt-hide { 0%,55%{opacity:0;transform:translateY(6px)} 65%,95%{opacity:1;transform:translateY(0)} 100%{opacity:0;transform:translateY(-6px)} }

        #mc-step-confirm { position: absolute; inset: 0; background: rgba(0,0,0,0.5); backdrop-filter: blur(2px); z-index: 200; display: none; align-items: center; justify-content: center; padding: 20px; }
        .mc-confirm-box { background: #fff; width: 100%; max-width: 380px; padding: 40px 30px; border: 1px solid #e8e8e8; text-align: center; box-shadow: 0 10px 40px rgba(0,0,0,0.2); border-radius: 4px; }

        @media (max-width: 767px) {
            .mc-warning-back-front { font-size: 11px !important; padding: 10px 8px !important; line-height: 1.45 !important; }
        }

        /* ── Result (mobile-first, layout Cacife) ── */
        #mc-step-result { display: none; flex-direction: column; gap: 0; align-items: stretch; }
        .mc-res-title { display: block !important; font-family: var(--font-display); font-size: 18px; letter-spacing: 3px; text-transform: uppercase; color: var(--mc-text); padding: 18px 28px 14px; margin: 0; border-bottom: 1px solid var(--mc-gold); text-align: center; }
        #mc-result-img-col { width: 100%; max-height: 65vh; background: var(--mc-gray); overflow: hidden; display: flex; align-items: center; justify-content: center; border: none !important; margin: 0 !important; }
        #mc-result-img-col img { width: auto; max-width: 100%; height: auto; max-height: 65vh; object-fit: contain; object-position: center; display: block; margin: 0 auto; }
        /* Roupa: mostra o corpo inteiro (sem cortar pé/cabeça). */
        #mc-result-actions-col { display: flex; flex-direction: column; gap: 12px; padding: 20px 28px 0; }
        .mc-result-product { text-align: left; padding: 18px; margin-bottom: 2px; background: var(--mc-gray); border: 1px solid #e8e8e8; border-radius: 16px; }
        .mc-result-product-name { font-family: var(--font-body); font-size: 17px; line-height: 1.3; font-weight: 600; color: var(--mc-text); margin-bottom: 8px; }
        .mc-result-product-price { font-family: var(--font-display); font-size: 30px; line-height: 1; letter-spacing: 1px; color: var(--mc-text); }
        .mc-card-ia .mc-res-title, #mc-step-result .mc-res-title { display: none !important; }
        #mc-step-result #pl-rl-or, #mc-step-result #pl-rl-wa { display: none !important; } /* WhatsApp de compra desligado 01/10 (Lucas): só Comprar */
        /* resultado (01/10): botões menores, nome/preço sem caixa, foto inteira e maior no celular */
        #mc-step-result #mc-btn-buy-result, #mc-step-result #pl-rl-wa, #mc-step-result #mc-retry-btn { font-size: 14px !important; letter-spacing: 0.6px !important; min-height: 48px !important; white-space: nowrap !important; padding: 12px 14px !important; font-weight: 600 !important; }
        #mc-step-result #pl-rl-wa { margin: 6px 0 8px !important; }
        #mc-step-result .mc-result-product { background: transparent !important; border: 0 !important; border-radius: 0 !important; padding: 0 0 4px !important; }
        #mc-step-result .mc-result-product-name { font-size: 15px !important; }
        #mc-step-result .mc-result-product-price { font-size: 24px !important; font-weight: 600 !important; letter-spacing: 0 !important; }
        #mc-result-img-col img, .mc-card-ia.is-result #mc-result-img-col img { object-fit: contain !important; }
        @media (max-width: 767px) {
            .mc-card-ia.is-result #mc-result-img-col { max-height: 62vh !important; }
            .mc-card-ia.is-result #mc-result-img-col img { max-height: 62vh !important; width: auto !important; max-width: 100% !important; height: auto !important; }
        }
        .pl-rl-old { font-family: var(--font-body); font-size: 13.5px; color: var(--mc-text-light); text-decoration: line-through; line-height: 1.2; letter-spacing: 0; }
        .pl-rl-line { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .pl-rl-tag { background: #16a34a; color: #fff; font-family: var(--font-body); font-size: 12px; font-weight: 700; padding: 4px 9px; border-radius: 20px; white-space: nowrap; line-height: 1; letter-spacing: 0; }
        .pl-rl-or { display: flex; align-items: center; gap: 8px; margin: 10px 0 0; font-size: 12px; color: var(--mc-text-light); font-family: var(--font-body); }
        .pl-rl-or:before, .pl-rl-or:after { content: ""; flex: 1; height: 1px; background: #e5e5e5; }
        #mc-step-result .pl-rl-wa { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; margin: 8px 0 10px; min-height: 55px; padding: 12px 16px; border: 0; border-radius: 14px; background: #25D366; color: #fff; font-family: var(--font-display); font-size: 18px; letter-spacing: 3px; text-transform: uppercase; cursor: pointer; box-sizing: border-box; }
        #mc-step-result .pl-rl-wa:hover { background: #1ebe5b; }
        #mc-step-result .pl-rl-wa svg { width: 18px; height: 18px; flex-shrink: 0; }
        .mc-result-product-installments { font-family: var(--font-body); font-size: 12px; line-height: 1.4; color: var(--mc-text-light); margin-top: 7px; }
        #mc-size-recommendation { text-align: center; padding: 14px 16px; border: 1px solid #000; background: #f5f5f5; }
        #mc-size-recommendation p:first-child { margin: 0 0 4px; font-size: 9px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; color: var(--mc-text-light); }
        #mc-rec-size-label { margin: 0; font-family: var(--font-display); font-size: 22px; letter-spacing: 3px; color: var(--mc-text); }
        #mc-rec-size-desc { margin: 4px 0 0; font-size: 10px; color: var(--mc-text-light); line-height: 1.4; }
        .mc-res-mobile-only { margin: 0; }

        /* Related products */
        #mc-related-products { padding: 0 28px 24px; }
        #mc-related-products h4 { font-family: var(--font-display); font-size: 13px; letter-spacing: 3px; text-transform: uppercase; color: var(--mc-text-light); margin: 18px 0 12px; font-weight: 400; }
        .mc-related-grid { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 4px; -webkit-overflow-scrolling: touch; justify-content: flex-start; }
        .mc-related-grid::-webkit-scrollbar { display: none; }
        .mc-related-card { flex: 0 0 calc(33% - 7px); min-width: 80px; max-width: 110px; text-decoration: none; color: var(--mc-text); display: flex; flex-direction: column; gap: 5px; }
        .mc-related-card img { width: 100%; aspect-ratio: 1/1; object-fit: cover; border: 1px solid #e8e8e8; display: block; }
        .mc-related-card-name { font-size: 9.5px; font-weight: 500; line-height: 1.4; color: var(--mc-text); overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
        .mc-related-card-price { font-size: 10px; font-weight: 700; color: var(--mc-gold); }

        @media (min-width: 768px) {
            .mc-card-ia.is-result { width: 780px !important; max-width: 90vw !important; max-height: 92vh !important; height: auto !important; }
            .mc-card-ia.is-result #mc-header-provador { display: none !important; }
            .mc-card-ia.is-result .mc-content-scroll { padding: 0 !important; overflow-y: auto !important; display: flex !important; flex-direction: column !important; gap: 0 !important; }
            .mc-card-ia.is-result #mc-step-result { display: flex !important; flex-direction: row !important; flex-wrap: wrap !important; width: 100%; align-items: stretch; gap: 0; }
            .mc-card-ia.is-result .mc-res-title { flex-basis: 100%; order: -1; font-size: 16px; padding: 16px 24px; }
            .mc-card-ia.is-result #mc-result-img-col { width: 44% !important; min-height: 380px !important; max-height: 80vh !important; border-right: 1px solid var(--mc-gold) !important; flex-shrink: 0; }
            .mc-card-ia.is-result #mc-result-img-col img { width: 100%; height: 100%; max-height: 80vh; }
            .mc-card-ia.is-result #mc-result-actions-col { width: 56% !important; padding: 28px 24px !important; gap: 12px; overflow-y: auto; }
            .mc-card-ia.is-result .mc-res-mobile-only { display: flex !important; align-items: center; justify-content: center; gap: 8px; }
            .mc-card-ia.is-result .mc-close-ia { top: 12px; right: 12px; z-index: 10; }
        }
        @media (max-width: 767px) {
            #mc-modal-ia { padding: 10px; }
            .mc-card-ia { max-height: calc(100vh - 20px); border-radius: 18px; }
            .mc-card-ia.is-result #mc-header-provador { display: none !important; }
            .mc-card-ia.is-result #mc-result-img-col { max-height: 42vh; border-radius: 0; }
            .mc-card-ia.is-result #mc-result-img-col img { max-height: 42vh; }
            .mc-card-ia.is-result #mc-result-actions-col { padding: 16px 20px 20px; gap: 10px; }
            .mc-card-ia.is-result .mc-result-product { padding: 14px 16px; }
            .mc-card-ia.is-result .mc-result-product-name { font-size: 15px; margin-bottom: 6px; }
            .mc-card-ia.is-result .mc-result-product-price { font-size: 27px; }
        }
        #mc-step-error { display: none; flex-direction: column; gap: 24px; align-items: center; text-align: center; padding: 52px 28px; }
        #mc-step-error h2 { font-family: var(--font-display); font-size: 22px; letter-spacing: 3px; text-transform: uppercase; margin: 0; font-weight: 400; }
        #mc-step-error p { font-size: 13px; color: var(--mc-text-light); margin: 0; line-height: 1.6; }

        /* ── Layout Editorial (30/10/2026) ── */
        #mc-modal-ia { background: rgba(17,17,17,0.55) !important; --font-display: 'Inter Tight', sans-serif; --font-body: 'Inter Tight', sans-serif; }
        #mc-modal-ia .mc-card-ia { border-radius: 4px !important; box-shadow: 0 30px 80px rgba(0,0,0,0.25) !important; }
        #mc-modal-ia .mc-content-scroll { padding: 0 0 6px !important; text-align: left !important; gap: 0 !important; }
        #mc-modal-ia .mc-close-ia { top: 11px !important; right: 14px !important; color: #111 !important; font-size: 24px !important; }
        #mc-modal-ia #mc-header-provador { flex-direction: row !important; justify-content: flex-start !important; align-items: center !important; gap: 14px !important; padding: 17px 56px 15px 24px !important; border-bottom: 1px solid #111 !important; }
        #mc-modal-ia .ed-logo { height: 15px; width: auto; display: block; }
        #mc-modal-ia .ed-tag { font-size: 10px; letter-spacing: .22em; text-transform: uppercase; color: #111; }
        #ed-prod { display: flex; gap: 12px; align-items: center; padding: 14px 24px; border-bottom: 1px solid #e6e6e6; }
        #ed-prod img { width: 44px; height: 58px; object-fit: cover; background: #f3f3f3; flex: none; }
        #ed-prod b { display: block; font-size: 13px; font-weight: 500; color: #111; }
        #ed-prod small { font-size: 11px; color: #777; }
        .mc-card-ia.is-result #ed-prod { display: none !important; }
        #mc-modal-ia #mc-step-upload { gap: 0 !important; padding: 0 24px; }
        #mc-modal-ia .mc-lead-form { gap: 0 !important; }
        #mc-modal-ia .ed-sec { padding-top: 20px; }
        #mc-modal-ia .ed-n { font-size: 10px; letter-spacing: .2em; color: #999; text-transform: uppercase; }
        #mc-modal-ia .ed-h { font-size: 15px; font-weight: 500; letter-spacing: .02em; margin: 4px 0 10px; text-transform: uppercase; color: #111; }
        #mc-modal-ia .mc-lead-form input.mc-input { height: 44px !important; padding: 0 !important; border: 0 !important; border-bottom: 1px solid #111 !important; border-radius: 0 !important; background: transparent !important; text-align: left !important; font-size: 16px !important; }
        #mc-modal-ia .mc-lead-form input.mc-input:focus { background: transparent !important; border-bottom-width: 2px !important; }
        #mc-modal-ia .mc-provas-msg { border-radius: 0 !important; font-size: 12px !important; text-align: left !important; }
        #mc-modal-ia .ed-foto { display: flex; gap: 12px; align-items: flex-start; flex-wrap: wrap; }
        #mc-modal-ia #mc-trigger-upload { width: 96px !important; height: 128px !important; border: 1px dashed #111 !important; border-radius: 0 !important; background: #fff !important; flex: none; }
        #mc-modal-ia #mc-trigger-upload i { font-size: 24px !important; color: #111 !important; margin-bottom: 6px !important; }
        #mc-modal-ia #mc-trigger-upload span { font-size: 9px !important; letter-spacing: .16em !important; }
        #mc-modal-ia #mc-pre-view { width: 96px !important; height: 128px !important; border: 1px solid #111 !important; border-radius: 0 !important; flex: none; }
        #mc-modal-ia #mc-pre-img { object-fit: cover !important; }
        #mc-modal-ia .ed-tips { margin: 0; padding: 2px 0 0; list-style: none; font-size: 12px; color: #555; line-height: 1.9; flex: 1; min-width: 130px; }
        #mc-modal-ia .ed-tips li::before { content: '— '; color: #111; }
        #mc-modal-ia .ed-aviso { font-size: 11px; color: #777; line-height: 1.5; margin: 10px 0 0; }
        #mc-modal-ia #mc-look-sub { font-size: 12px !important; color: #777 !important; margin: -4px 0 10px !important; }
        #mc-modal-ia #mc-look-list { gap: 8px !important; }
        .ed-card { flex: 0 0 96px; cursor: pointer; user-select: none; }
        .ed-card .im { position: relative; height: 128px; outline: 1px solid #e6e6e6; outline-offset: -1px; background: #f3f3f3; }
        .ed-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .ed-card .ck { position: absolute; top: 6px; right: 6px; width: 20px; height: 20px; border-radius: 50%; border: 1px solid #111; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #fff; }
        .ed-card.on .im { outline: 2px solid #111; outline-offset: -2px; }
        .ed-card.on .ck { background: #111; }
        .ed-card.on .ck::after { content: '✓'; }
        .ed-card p { margin: 6px 0 0; font-size: 11px; line-height: 1.3; color: #111; }
        #mc-modal-ia #mc-terms-row { text-align: left !important; font-size: 12px !important; margin: 18px 0 0 !important; color: #555 !important; }
        #mc-modal-ia #mc-terms-icon { font-size: 16px !important; }
        #mc-modal-ia #mc-btn-generate, #mc-modal-ia #mc-step-result #mc-btn-buy-result { border-radius: 0 !important; font-family: 'Inter Tight', sans-serif !important; font-size: 12px !important; font-weight: 500 !important; letter-spacing: .22em !important; text-transform: uppercase !important; padding: 17px !important; min-height: 52px !important; }
        #mc-modal-ia #mc-btn-generate { margin: 14px 0 18px !important; }
        #mc-modal-ia #mc-step-result .mc-btn-outline { border: 1px solid #111 !important; border-radius: 0 !important; font-family: 'Inter Tight', sans-serif !important; font-size: 11px !important; font-weight: 500 !important; letter-spacing: .16em !important; text-transform: uppercase !important; min-height: 46px !important; padding: 12px 10px !important; }
        #mc-modal-ia .ed-btns2 { display: flex; gap: 8px; }
        #mc-modal-ia .ed-btns2 > button { flex: 1; display: flex; align-items: center !important; justify-content: center !important; text-align: center !important; line-height: 1.2 !important; }
        #mc-modal-ia .ed-item .t s { color: #999; margin-left: 4px; }
        #mc-modal-ia .ed-ck { flex: none; width: 20px; height: 20px; border: 1px solid #111; background: #fff; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 12px; cursor: pointer; padding: 0; }
        #mc-modal-ia .ed-item.on .ed-ck { background: #111; }
        #mc-modal-ia .ed-item.on .ed-ck::after { content: '✓'; }
        #mc-modal-ia .ed-item:not(.on) img, #mc-modal-ia .ed-item:not(.on) .t { opacity: .4; }
        #mc-modal-ia #mc-loading-box { padding: 0 !important; min-height: 0 !important; flex-shrink: 0 !important; }
        #mc-modal-ia .ed-duo { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 100%; gap: 1px; background: #111; height: min(300px, 42vh); width: 100%; flex: none; overflow: hidden; }
        #mc-modal-ia .ed-duo.solo { grid-template-columns: 1fr; }
        #mc-modal-ia .ed-duo img { display: block; min-height: 0; width: 100%; height: 100%; object-fit: cover; object-position: top; filter: grayscale(1) contrast(1.05); background: #f3f3f3; }
        #mc-modal-ia .ed-load-tx { padding: 20px 24px 24px; text-align: left; width: 100%; box-sizing: border-box; }
        #mc-modal-ia .ed-load-tx b { display: block; font-size: 15px; font-weight: 500; text-transform: uppercase; letter-spacing: .04em; color: #111; }
        #mc-modal-ia .ed-load-tx small { display: block; font-size: 12px; color: #777; margin-top: 3px; }
        #mc-modal-ia .ed-prog { height: 2px; background: #eee; margin-top: 16px; position: relative; overflow: hidden; }
        #mc-modal-ia .ed-prog i { position: absolute; top: 0; left: 0; height: 100%; width: 30%; background: #111; animation: mc-slide 1.5s infinite linear; }
        #mc-modal-ia #mc-result-img-col { background: #f3f3f3 !important; }
        #mc-modal-ia #ed-look { border-top: 1px solid #111; }
        #mc-modal-ia .ed-lbl { font-size: 10px; letter-spacing: .2em; text-transform: uppercase; color: #999; padding: 12px 0 2px; }
        #mc-modal-ia .ed-item { display: flex; gap: 10px; align-items: center; padding: 9px 0; border-bottom: 1px solid #eee; }
        #mc-modal-ia .ed-item img { width: 40px; height: 52px; object-fit: cover; background: #f3f3f3; flex: none; }
        #mc-modal-ia .ed-item .t { flex: 1; min-width: 0; }
        #mc-modal-ia .ed-item b { display: block; font-size: 12.5px; font-weight: 500; color: #111; }
        #mc-modal-ia .ed-item small { font-size: 11.5px; color: #666; }
        #mc-modal-ia .ed-item select { width: 96px; flex: none; font: 400 12px 'Inter Tight', sans-serif; border: 1px solid #111; border-radius: 0; padding: 6px 8px; background: #fff; color: #111; }
        #mc-modal-ia .ed-total { display: flex; justify-content: space-between; font-size: 13px; padding: 10px 0 2px; color: #111; }
        #mc-modal-ia .ed-total b { font-weight: 600; }
        #mc-modal-ia .mc-powered-footer { background: #fff !important; border-top: 1px solid #eee !important; }
    `
    const stampImageHTML = `<img src="https://i.ibb.co/4wFQF9pb/provador-tag.webp" alt="Provador Virtual" style="width:100%;height:100%;object-fit:contain;">`;


    const html = `
        <div id="mc-modal-ia">
            <div class="mc-card-ia">
                <button type="button" class="mc-close-ia" id="mc-close-btn">&times;</button>
                <div class="mc-content-scroll">
                    <div id="mc-header-provador"><img class="ed-logo" src="${LOGO_URL}" alt="Laeva" onerror="this.style.display='none'"/><span class="ed-tag">Provador virtual</span></div>
                    <div id="ed-prod"><img id="ed-prod-img" alt=""><div><b id="ed-prod-nome"></b><small id="ed-prod-sub">voc&ecirc; est&aacute; provando</small></div></div>
                    <div id="mc-step-upload">
                        <div class="mc-lead-form ed-sec" style="margin-bottom:0;">
                            <div class="mc-group">
                                <div class="ed-n">01</div><div class="ed-h">Seu WhatsApp</div>
                                <input type="tel" id="mc-phone" class="mc-input" placeholder="(11) 99999-9999" maxlength="15">
                                <div id="mc-phone-error" class="mc-status-msg">Insira um n\u00famero v\u00e1lido</div>
                                <div id="mc-provas-restantes" class="mc-provas-msg"></div>
                            </div>
                            <!-- COLETA DE MEDIDAS DESATIVADA TEMPORARIAMENTE
                            <div id="mc-calca-fields">
                                <p style="margin:0 0 8px;font-size:10px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:var(--mc-text-light);text-align:center;">Suas medidas (recomenda\u00e7\u00e3o de tamanho)</p>
                                <div style="display:flex;gap:12px;">
                                    <div class="mc-group" style="flex:1;">
                                        <label style="font-size:11px;font-weight:600;margin-bottom:4px;display:block;">Cintura (cm)</label>
                                        <input type="number" id="mc-cin-val" class="mc-input" placeholder="Ex: 78" min="50" max="150" style="text-align:center;">
                                    </div>
                                    <div class="mc-group" style="flex:1;">
                                        <label style="font-size:11px;font-weight:600;margin-bottom:4px;display:block;">Quadril (cm)</label>
                                        <input type="number" id="mc-quad-val" class="mc-input" placeholder="Ex: 102" min="60" max="160" style="text-align:center;">
                                    </div>
                                </div>
                            </div>
                            <div id="mc-blusa-fields">
                                <div style="display:flex;gap:12px;">
                                    <div class="mc-group" style="flex:1;">
                                        <label style="font-size:11px;font-weight:600;margin-bottom:4px;display:block;">Altura (cm)</label>
                                        <input type="number" id="mc-blusa-h-val" class="mc-input" placeholder="Ex: 165" min="140" max="210" style="text-align:center;">
                                    </div>
                                    <div class="mc-group" style="flex:1;">
                                        <label style="font-size:11px;font-weight:600;margin-bottom:4px;display:block;">Peso (kg)</label>
                                        <input type="number" id="mc-blusa-w-val" class="mc-input" placeholder="Ex: 65" min="35" max="200" style="text-align:center;">
                                    </div>
                                </div>
                            </div>
                            -->

                        </div>
                        <div class="ed-sec"><div class="ed-n">02</div><div class="ed-h">Sua foto</div>
                            <div class="ed-foto">
                                <div id="mc-trigger-upload"><i class="ph ph-camera-plus"></i><span>Enviar foto</span><input type="file" id="mc-real-input" accept="image/*" style="display:none"></div>
                                <div id="mc-pre-view" style="display:none;"><img id="mc-pre-img"></div>
                                <ul class="ed-tips"><li>Corpo inteiro</li><li>Roupa justa ou leve</li><li>Boa luz, fundo limpo</li></ul>
                            </div>
                            <div class="ed-aviso">Se escolheu a foto de costas do produto, envie uma foto sua de costas tamb&eacute;m.</div>
                        </div>
                        <!-- 30/10/2026: COMBINE COM OUTRA PEÇA (look completo: a peça da página + 1 sugestão escolhida) -->
                        <div id="mc-look-row" class="ed-sec" style="display:none;text-align:left;">
                            <div class="ed-n">03 &middot; opcional</div><div class="ed-h">Combine com outra pe&ccedil;a</div>
                            <div id="mc-look-sub" style="font-size:12px;color:#666;margin:4px 0 10px;">Escolha uma e prove as duas juntas (opcional)</div>
                            <div id="mc-look-list" style="display:flex;gap:10px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:none;"></div>
                        </div>
                        <div id="mc-terms-row" style="display:block;margin:14px 0 0;font-size:13px;color:#444;text-align:center;line-height:1.6;cursor:pointer;opacity:0.6;user-select:none;">
                            <span id="mc-terms-icon" style="font-size:18px;vertical-align:middle;margin-right:6px;">&#9744;</span><span>Concordo com os <a href="https://provoulevou.com.br/termos.html" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="color:var(--mc-gold);text-decoration:underline;">Termos e Condi&#231;&#245;es</a></span>
                        </div>
                        <div id="mc-validation-hint" class="mc-validation-hint"></div>
                        <button class="mc-btn-black" id="mc-btn-generate" style="margin-bottom:24px;">Ver no meu corpo</button>
                    </div>

                    <!-- PASSO DE CONFIRMAÇÃO (oculto - mantido para compatibilidade) -->
                    <div id="mc-step-confirm" style="display:none !important;">
                        <button id="mc-btn-confirm-yes" style="display:none;"></button>
                        <button id="mc-btn-confirm-no" style="display:none;"></button>
                    </div>


                    <div id="mc-loading-box" style="display:none;flex-direction:column;">
                        <div id="ed-duo" class="ed-duo solo"><img id="ed-duo-1" alt=""><img id="ed-duo-2" alt="" style="display:none;"></div>
                        <div class="ed-load-tx"><b id="ed-load-tit">Vestindo a pe&ccedil;a em voc&ecirc;</b><small id="ed-load-sub"></small><div class="ed-prog"><i></i></div></div>
                    </div>
                    <div id="mc-step-result">
                        <span class="mc-res-title">Veja como ficou em voc&ecirc;</span>
                        <div id="mc-result-img-col">
                            <img id="mc-final-view-img">
                        </div>
                        <div id="mc-result-actions-col">
                            <div class="mc-result-product" id="mc-result-product" style="display:none;">
                                <div class="mc-result-product-name" id="mc-result-product-name"></div>
                                <div class="mc-result-product-price" id="mc-result-product-price"></div>
                                <div class="mc-result-product-installments" id="mc-result-product-installments"></div>
                            </div>
                            <div id="ed-look" style="display:none;"></div>
                            <!-- RECOMENDAÇÃO DE TAMANHO DESATIVADA TEMPORARIAMENTE
                            <div id="mc-size-recommendation" style="display:none;">
                                <p>Tamanho Recomendado</p>
                                <p id="mc-rec-size-label"></p>
                                <p id="mc-rec-size-desc"></p>
                            </div>
                            -->

                            <div id="mc-provas-restantes-result" class="mc-provas-msg" style="text-align:center;margin-bottom:8px;"></div>
                            <button class="mc-btn-black" id="mc-btn-buy-result" style="display:flex;align-items:center;justify-content:center;gap:8px;">
                                Adicionar &agrave; sacola
                            </button>
                            <div class="pl-rl-or" id="pl-rl-or">ou</div>
                            <button type="button" class="pl-rl-wa" id="pl-rl-wa">
                                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.24 9.43-9.45 9.43zm8.03-17.46A11.3 11.3 0 0 0 12.05.72C5.79.72.7 5.8.7 12.06c0 2 .52 3.95 1.52 5.67L.6 23.28l5.68-1.49a11.34 11.34 0 0 0 5.77 1.47h.01c6.25 0 11.34-5.09 11.35-11.35 0-3.03-1.18-5.88-3.33-8.02z"/></svg>
                                Comprar pelo WhatsApp
                            </button>
                            <div class="ed-btns2"><button class="mc-btn-outline mc-res-mobile-only" id="mc-retry-btn" style="display:flex !important;align-items:center;justify-content:center;">Outra foto</button><button type="button" class="mc-btn-outline" id="ed-trocar" style="display:none;">Trocar pe&ccedil;a</button></div>
                            <div id="mc-related-products" style="display:none;">
                                <h4>Veja tamb&eacute;m</h4>
                                <div class="mc-related-grid" id="mc-related-grid"></div>
                            </div>
                        </div>
                    </div>
                </div>
                <a href="https://provoulevou.com.br?utm_source=widget&utm_medium=lojista&utm_campaign=laeva" target="_blank" class="mc-powered-footer" style="text-decoration:none;">
                    <span style="font-size:9px;letter-spacing:1px;text-transform:uppercase;color:var(--mc-text-light);">Powered by</span>
                    <img src="https://i.ibb.co/MD3B4FQf/Logo-provou-preto-1.png" class="mc-quantic-logo" alt="Provou Levou">
                </a>
            </div>
        </div>
    `;

    // ─── INIT ─────────────────────────────────────────────────────────────────────

    function init() {
        LOG.info('Iniciando provador...');

        const fontLink = document.createElement('link');
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&display=swap';
        fontLink.rel = 'stylesheet';
        document.head.appendChild(fontLink);

        if (!window.phosphorIconsLoaded) {
            const ph = document.createElement('script');
            ph.src = 'https://unpkg.com/@phosphor-icons/web@2.1.2';
            document.head.appendChild(ph);
            window.phosphorIconsLoaded = true;
            LOG.info('Phosphor Icons carregado');
        }

        const styleTag = document.createElement('style');
        styleTag.innerHTML = styles;
        document.head.appendChild(styleTag);
        LOG.ok('Estilos injetados');

        const modalContainer = document.createElement('div');
        modalContainer.innerHTML = html;
        document.body.appendChild(modalContainer);
        LOG.ok('Modal HTML injetado no DOM');

        // ── Pop-up de erro bonito ──
        window.showErrorPopup = function () {
            if (document.getElementById('mc-error-popup')) return;
            const ov = document.createElement('div');
            ov.id = 'mc-error-popup';
            ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:1000000;display:flex;align-items:center;justify-content:center;padding:20px;font-family:Inter,sans-serif;';
            const box = document.createElement('div');
            box.style.cssText = 'background:#fff;max-width:380px;width:100%;padding:36px 28px;text-align:center;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,0.3);';
            box.innerHTML = '<div style="font-size:48px;margin-bottom:12px;">&#128679;</div><h2 style="margin:0 0 12px;font-size:18px;font-weight:700;color:#111;letter-spacing:0.5px;">ALTA DEMANDA</h2><p style="margin:0 0 24px;font-size:13px;color:#666;line-height:1.5;">Aguarde alguns segundos para tentar novamente.</p><button id="mc-error-close" style="background:#111;color:#fff;border:none;padding:12px 28px;font-size:12px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;border-radius:4px;">Fechar</button>';
            ov.appendChild(box);
            document.body.appendChild(ov);
            document.getElementById('mc-error-close').onclick = () => ov.remove();
            ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
        };

        // Pré-detecta tipo de produto para garantir que os campos corretos apareçam
        const _initProd = document.querySelector('h1.product-name, h1.product__title, .product-single__title, h1')?.innerText || document.title;
        applyProduct(detectProduct(_initProd));

        // ── Botão trigger acima da foto ──
        const openBtn = document.createElement('button');
        openBtn.className = 'mc-btn-trigger-ia';
        openBtn.id = 'mc-open-ia';
        openBtn.setAttribute('aria-label', 'Abrir Provador Virtual');
        openBtn.innerHTML = stampImageHTML;

        // Tema Horizon: o slide (.product-media-container) tem on:click que abre o zoom da
        // foto — o selo precisa ficar FORA dele, no container da galeria.
        const shopifyImgContainers = [
            '.product-information__media', 'media-gallery',
            '.product-media-container', '.product-gallery__media', '.product__media-item',
            '[data-media-id]', '.product__media', '.product__media-wrapper',
            '.product-gallery', '.media-gallery'
        ];

        function placeStamp() {
        let placed = false;
        for (const sel of shopifyImgContainers) {
            const el = document.querySelector(sel);
            if (el) {
                const isMobile = window.innerWidth < 768;
                const btnSize = isMobile ? '80px' : '70px';
                const elPosition = window.getComputedStyle(el).position;
                if (elPosition === 'static') el.style.position = 'relative';
                el.appendChild(openBtn);
                openBtn.style.position = 'absolute';
                openBtn.style.zIndex = '50';
                openBtn.style.width = btnSize;
                openBtn.style.height = btnSize;
                openBtn.style.top = isMobile ? '16px' : '24px';
                openBtn.style.right = isMobile ? '16px' : '24px';
                openBtn.style.left = 'auto';
                placed = true;
                LOG.ok('Botão ancorado (' + (isMobile ? 'mobile' : 'desktop') + ') na foto: "' + sel + '"');
                break;
            }
        }
        if (!placed) {
            document.body.appendChild(openBtn);
            openBtn.style.cssText = 'position:fixed;bottom:100px;left:20px;z-index:50;width:60px;height:60px;display:flex;align-items:center;justify-content:center;cursor:pointer;background:none;border:none;padding:0;';
            LOG.warn('Nenhum container encontrado — botão fixado no canto (fallback)');
        }
        }
        placeStamp();

        // Botão inline acima do Comprar
        function injectInlineBtn() {
            if (document.querySelector('.laeva-inline-trigger')) return;
            const target = document.querySelector('form[action*="/cart/add"] .product-form-buttons') ||
                document.querySelector('product-form-component .product-form-buttons') ||
                document.querySelector('form[action*="/cart/add"]');
            if (!target) return;
            const inline = document.createElement('button');
            inline.type = 'button';
            inline.className = 'laeva-inline-trigger';
            const ico = document.createElement('i');
            ico.className = 'ph ph-camera';
            ico.style.fontSize = '18px';
            const lbl = document.createElement('span');
            lbl.textContent = 'PROVADOR VIRTUAL';
            inline.appendChild(ico);
            inline.appendChild(lbl);
            inline.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:14px 18px;margin:0 0 12px 0;background:#fff;color:#000;border:1px solid #000;border-radius:0;cursor:pointer;font-family:inherit;font-size:13px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;transition:all .2s;';
            inline.onmouseover = () => { inline.style.background = '#000'; inline.style.color = '#fff'; };
            inline.onmouseout  = () => { inline.style.background = '#fff'; inline.style.color = '#000'; };
            inline.addEventListener('click', (e) => { e.preventDefault(); openBtn.click(); });
            target.parentNode.insertBefore(inline, target);
            LOG.ok('Botão inline injetado antes de ' + (target.className || target.tagName));
        }
        injectInlineBtn();

        // Trocar a variação faz o tema (Horizon) re-renderizar a galeria e o form,
        // apagando os botões injetados. Recoloca sempre que sumirem.
        let _plReplaceT = null;
        new MutationObserver(() => {
            if (_plReplaceT) return;
            _plReplaceT = setTimeout(() => {
                _plReplaceT = null;
                try {
                    if (!openBtn.isConnected) placeStamp();
                    if (!document.querySelector('.laeva-inline-trigger')) injectInlineBtn();
                } catch (_) {}
            }, 150);
        }).observe(document.body, { childList: true, subtree: true });

        // ── Combine com outra peça (30/10/2026) ───────────────────────────────────
        // Sugestões: bloco "Complete seu look" do tema + recomendações da Shopify, só do lado
        // oposto do corpo (top -> partes de baixo; legging/flare/short -> partes de cima). A cliente
        // escolhe uma (ou nenhuma); com uma escolhida, a prova veste as duas peças.
        let plLook = null, plLookOps = [], plLookTam = '';
        const plParte = (nome) => { const n = String(nome || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
            if (/vestido|macac(a|o)|macaquinho|body\b|jardineira/.test(n)) return 'inteira';
            if (/\b(calca|saia|short|shorts|bermuda|legging|ciclista|jogger|pantalona|flare|bike)\b/.test(n)) return 'baixo';
            return 'cima'; };
        const plImgUrl = (u, w) => { u = String(u || ''); if (u.indexOf('//') === 0) u = 'https:' + u; try { const x = new URL(u, location.href); x.searchParams.set('width', String(w || 300)); return x.href; } catch (_) { return u; } };
        const plCorKey = (c) => { const n = String(c || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
            const m = { black: 'preto', preta: 'preto', white: 'branco', branca: 'branco', offwhite: 'off white', 'off-white': 'off white', nude: 'bege', beige: 'bege', grey: 'cinza', gray: 'cinza', blue: 'azul', green: 'verde', pink: 'rosa', red: 'vermelho', vermelha: 'vermelho', brown: 'marrom', lilac: 'lilas', purple: 'roxo', roxa: 'roxo' };
            return m[n] || n; };
        const edTitulo = (s) => String(s || '').trim().toLowerCase().replace(/(^|[\s\-])(\S)/g, (m, a, b) => a + b.toUpperCase());
        async function plLookCarregar() {
            const atual = ((document.querySelector('h1.product-name, h1.product__title, .product-single__title, h1') || {}).innerText || '').trim();
            const lado = plParte(atual);
            const ops = [], vistos = {};
            const add = (o) => { if (!o || !o.handle || vistos[o.handle] || location.pathname.indexOf('/products/' + o.handle) >= 0) return; if (lado === 'inteira' || plParte(o.nome) === lado || plParte(o.nome) === 'inteira') return; vistos[o.handle] = 1; ops.push(o); };
            document.querySelectorAll('.complete-the-look__item').forEach(it => {
                const a = it.querySelector('a[href*="/products/"]'); if (!a) return;
                const img = it.querySelector('img'); const vEl = it.querySelector('[data-variant-id]');
                add({ handle: a.getAttribute('href').split('/products/')[1].split(/[?#/]/)[0], nome: ((it.querySelector('.complete-the-look__title') || a).textContent || '').trim(), img: img ? (img.currentSrc || img.src) : '', vid: vEl ? vEl.getAttribute('data-variant-id') : '' });
            });
            try {
                const pid = (window.ShopifyAnalytics && ShopifyAnalytics.meta && ShopifyAnalytics.meta.product && ShopifyAnalytics.meta.product.id) || (window.meta && window.meta.product && window.meta.product.id);
                if (pid && ops.length < 4) {
                    const rj = await fetch('/recommendations/products.json?product_id=' + pid + '&limit=10').then(r => r.json());
                    (rj.products || []).forEach(p => { if (ops.length < 4 && p.available !== false) add({ handle: p.handle, nome: p.title, img: p.featured_image || '', vid: '' }); });
                }
            } catch (_) {}
            return ops.slice(0, 4);
        }
        function plLookPintar() {
            const row = document.getElementById('mc-look-row'), list = document.getElementById('mc-look-list');
            if (!row || !list) return;
            if (!plLookOps.length) { row.style.display = 'none'; return; }
            row.style.display = 'block';
            list.textContent = '';
            plLookOps.forEach(o => {
                const sel = plLook && plLook.handle === o.handle;
                const c = document.createElement('div'); c.className = 'ed-card' + (sel ? ' on' : '');
                const box = document.createElement('div'); box.className = 'im';
                const im = document.createElement('img'); im.src = plImgUrl(o.img); im.alt = o.nome;
                const ck = document.createElement('span'); ck.className = 'ck';
                box.appendChild(im); box.appendChild(ck);
                const t = document.createElement('p'); t.textContent = edTitulo(o.nome);
                c.appendChild(box); c.appendChild(t);
                c.onclick = () => { plLook = (plLook && plLook.handle === o.handle) ? null : o; plLookPintar(); };
                list.appendChild(c);
            });
            const sub = document.getElementById('mc-look-sub');
            if (sub) sub.textContent = plLook ? ('Vamos provar junto: ' + edTitulo(plLook.nome)) : 'Escolha uma e prove as duas juntas';
            const gb = document.getElementById('mc-btn-generate'); if (gb) gb.textContent = plLook ? 'Ver o look no meu corpo' : 'Ver no meu corpo';
        }
        async function plLookRender() {
            const chave = location.pathname;
            if (plLookTam !== chave) { plLookTam = chave; plLook = null; plLookOps = []; try { plLookOps = await plLookCarregar(); } catch (_) { plLookOps = []; } }
            plLookPintar();
            // Foto da sugestão na mesma cor da peça da página (é a cor que a prova vai vestir)
            try {
                const v1 = await selectedVariantData(); const cor = plCorKey(v1 && v1.color);
                if (!cor) return;
                let mudou = false;
                await Promise.all(plLookOps.map(async o => {
                    if (o._cor === cor) return;
                    const pj = await fetch('/products/' + o.handle + '.js').then(r => r.json());
                    const i = (pj.options || []).findIndex(x => /cor|color/i.test(x.name || x));
                    const v = i >= 0 && (pj.variants || []).find(x => plCorKey(x['option' + (i + 1)]) === cor && x.featured_image);
                    if (v) { o.img = v.featured_image.src; o._cor = cor; mudou = true; }
                }));
                if (mudou) plLookPintar();
            } catch (_) {}
        }

        // ── Layout Editorial (30/10/2026): peça no topo, gerando com as peças, look no resultado ──
        let edImg1 = '';
        async function edPreencher() {
            try {
                const nm = ((document.querySelector('h1.product-name, h1.product__title, .product-single__title, h1') || {}).innerText || '').trim();
                document.getElementById('ed-prod-nome').textContent = edTitulo(nm);
                let cor = '';
                edImg1 = '';
                try { const v = await selectedVariantData(); if (v) { edImg1 = v.image || ''; cor = v.color || ''; } } catch (_) {}
                if (!edImg1) { const og = document.querySelector('meta[property="og:image"]'); edImg1 = og ? og.content : ''; }
                const im = document.getElementById('ed-prod-img');
                if (edImg1) { im.src = plImgUrl(edImg1, 200); im.style.display = ''; } else im.style.display = 'none';
                document.getElementById('ed-prod-sub').textContent = (cor ? edTitulo(cor) + ' · ' : '') + 'você está provando';
            } catch (_) {}
        }
        function edLoading() {
            try {
                const duo = document.getElementById('ed-duo'), i1 = document.getElementById('ed-duo-1'), i2 = document.getElementById('ed-duo-2');
                const nome1 = document.getElementById('ed-prod-nome').textContent;
                if (edImg1) i1.src = plImgUrl(edImg1, 700);
                if (plLook) {
                    i2.src = plImgUrl(plLook.img, 700); i2.style.display = ''; duo.classList.remove('solo');
                    document.getElementById('ed-load-tit').textContent = 'Vestindo as 2 peças em você';
                    document.getElementById('ed-load-sub').textContent = nome1 + ' + ' + edTitulo(plLook.nome);
                } else {
                    i2.style.display = 'none'; duo.classList.add('solo');
                    document.getElementById('ed-load-tit').textContent = 'Vestindo a peça em você';
                    document.getElementById('ed-load-sub').textContent = nome1;
                }
            } catch (_) {}
        }
        // Monta as linhas do look (peça + cor + preço + tamanho). Sem peça 2: some e fica o preço normal.
        async function edResultadoLook() {
            const box = document.getElementById('ed-look'), pBox = document.getElementById('mc-result-product'), tro = document.getElementById('ed-trocar');
            const buyBtn = document.getElementById('mc-btn-buy-result');
            if (!box) return;
            box.textContent = ''; box.style.display = 'none'; if (tro) tro.style.display = 'none';
            if (buyBtn) buyBtn.textContent = 'Adicionar à sacola';
            if (!plLook) return;
            try {
                if (!productJsonPromise) productJsonPromise = fetch(window.location.pathname + '.js', { credentials: 'same-origin' }).then(r => r.json());
                const p1 = await productJsonPromise;
                const p2 = await fetch('/products/' + plLook.handle + '.js').then(r => r.json());
                const v1 = await selectedVariantData();
                const cor = plCorKey(v1 && v1.color);
                const optIdx = (p, re) => (p.options || []).findIndex(o => re.test(o.name || o));
                const tamDe = (p, v) => { const i = optIdx(p, /tam|size/i); return i >= 0 ? v['option' + (i + 1)] : v.title; };
                const corDe = (p, v) => { const i = optIdx(p, /cor|color/i); return i >= 0 ? v['option' + (i + 1)] : ''; };
                const daCor = (p, vidPref) => { const i = optIdx(p, /cor|color/i); const vs = p.variants || []; if (i < 0) return vs;
                    const k = (v) => plCorKey(v['option' + (i + 1)]);
                    let f = cor ? vs.filter(v => k(v) === cor) : [];
                    if (!f.length) { const ref = vs.find(v => String(v.id) === String(vidPref)) || vs.find(v => v.available) || vs[0]; f = ref ? vs.filter(v => k(v) === k(ref)) : vs; }
                    return f.length ? f : vs; };
                const vs1 = daCor(p1), vs2 = daCor(p2, plLook.vid);
                // A loja mostra o preço com desconto aplicado por um app (Black: -20%), não o da Shopify.
                // Usa o mesmo fator da peça da página nas duas peças, para bater com o que a cliente vê.
                const _pt = ((document.querySelector('product-price .price') || document.querySelector('product-price') || {}).innerText || '');
                const _pm = _pt.match(/R\$\s*([\d.]+,\d{2})/);
                const _pag = _pm ? Math.round(Number(_pm[1].replace(/\./g, '').replace(',', '.')) * 100) : 0;
                const _v1 = v1 && vs1.find(v => String(v.id) === String(v1.id));
                const sel1 = (_v1 && _v1.available ? _v1 : null) || vs1.find(v => v.available) || vs1[0];   // nunca começa num tamanho esgotado
                const tam1 = sel1 ? tamDe(p1, sel1) : '';
                const _b1 = sel1 ? Number(sel1.price) : 0;
                const fator = (_pag && _b1 && _pag < _b1 && _pag / _b1 > 0.3) ? _pag / _b1 : 1;
                const precoDe = (v) => v ? Math.round(Number(v.price) * fator) : 0;
                const total = document.createElement('div'); total.className = 'ed-total';
                const linhas = [];
                const sel2 = vs2.find(v => v.available && tamDe(p2, v) === tam1) || vs2.find(v => v.available) || vs2[0];
                const lbl = document.createElement('div'); lbl.className = 'ed-lbl'; lbl.textContent = 'Seu look · desmarque o que não quiser levar'; box.appendChild(lbl);
                const linha = (p, vs, sel, img) => {
                    const row = document.createElement('div'); row.className = 'ed-item on';
                    const ck = document.createElement('button'); ck.type = 'button'; ck.className = 'ed-ck'; ck.setAttribute('aria-label', 'Levar esta peça');
                    ck.onclick = () => { const on = linhas.filter(r => r.classList.contains('on')); if (row.classList.contains('on') && on.length === 1) return; row.classList.toggle('on'); somar(); };
                    const im = document.createElement('img'); im.src = plImgUrl((sel && sel.featured_image && sel.featured_image.src) || img || p.featured_image, 200); im.alt = '';
                    const t = document.createElement('div'); t.className = 't';
                    const b = document.createElement('b'); b.textContent = edTitulo(p.title);
                    const s = document.createElement('small');
                    const ss = document.createElement('select');
                    vs.forEach(v => { const o = document.createElement('option'); o.value = v.id; o.textContent = tamDe(p, v) + (v.available ? '' : ' · esgotado'); o.disabled = !v.available; if (sel && v.id === sel.id) o.selected = true; ss.appendChild(o); });
                    const info = () => {
                        const v = vs.find(x => String(x.id) === ss.value) || sel;
                        s.textContent = [edTitulo(corDe(p, v)), v ? moneyBRL(precoDe(v)) : ''].filter(Boolean).join(' · ');
                        if (v && fator < 1) { const o = document.createElement('s'); o.textContent = moneyBRL(v.price); s.appendChild(o); }
                    };
                    ss.onchange = () => { info(); somar(); };
                    row._preco = () => precoDe(vs.find(x => String(x.id) === ss.value));
                    linhas.push(row);
                    info();
                    t.appendChild(b); t.appendChild(s); row.appendChild(ck); row.appendChild(im); row.appendChild(t); row.appendChild(ss);
                    box.appendChild(row);
                    return row;
                };
                function somar() { const on = linhas.filter(r => r.classList.contains('on')); total.textContent = ''; const a = document.createElement('span'); a.textContent = on.length === 2 ? 'Total do look' : 'Total'; const z = document.createElement('b'); z.textContent = moneyBRL(on.reduce((x, r) => x + r._preco(), 0)); total.appendChild(a); total.appendChild(z);
                    const bb = document.getElementById('mc-btn-buy-result'); if (bb && !bb.disabled) bb.textContent = on.length === 2 ? 'Adicionar o look à sacola' : 'Adicionar à sacola'; }
                linha(p1, vs1, sel1, edImg1); linha(p2, vs2, sel2, plLook.img);
                somar(); box.appendChild(total);
                box.style.display = 'block';
                if (pBox) pBox.style.display = 'none';
                if (tro) tro.style.display = 'flex';
                somar();
            } catch (e) { LOG.warn('Look no resultado indisponível: ' + e.message); box.textContent = ''; box.style.display = 'none'; }
        }
        const plBlobB64 = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onloadend = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(b); });

        const modal = document.getElementById('mc-modal-ia');
        const genBtn = document.getElementById('mc-btn-generate');
        const confirmStep = document.getElementById('mc-step-confirm');
        const confirmBtnYes = document.getElementById('mc-btn-confirm-yes');
        const confirmBtnNo = document.getElementById('mc-btn-confirm-no');
        const confirmImg = document.getElementById('mc-confirm-img');
        const uploadStep = document.getElementById('mc-step-upload');

        const closeBtn = document.getElementById('mc-close-btn');
        const buyResultBtn = document.getElementById('mc-btn-buy-result');
        const retryBtn = document.getElementById('mc-retry-btn');
        const realInput = document.getElementById('mc-real-input');
        const triggerUpload = document.getElementById('mc-trigger-upload');
        const phoneInput = document.getElementById('mc-phone');

        // ── Pré-preenche último número usado (localStorage) ──
        const _PL_LAST_PHONE = 'pl_last_phone';
        try {
            const saved = localStorage.getItem(_PL_LAST_PHONE);
            if (saved && /^\d{10,11}$/.test(saved)) {
                const m = saved.match(/(\d{2})(\d{4,5})(\d{4})/);
                if (m) phoneInput.value = '(' + m[1] + ') ' + m[2] + '-' + m[3];
            }
        } catch (_) {}
        function _savePhoneIfValid() {
            const nums = phoneInput.value.replace(/\D/g, '');
            if (/^\d{10,11}$/.test(nums)) {
                try { localStorage.setItem(_PL_LAST_PHONE, nums); } catch (_) {}
            }
        }
        phoneInput.addEventListener('blur', _savePhoneIfValid);

        let userPhoto = null;
        let productJsonPromise = null;

        function selectedVariantId() {
            const inputs = Array.from(document.querySelectorAll('.product-information form[action*="/cart/add"] [name="id"], product-form-component form[action*="/cart/add"] [name="id"], form[action*="/cart/add"] [name="id"], [name="id"]'));
            const selected = inputs.find(el => !el.closest('.payment-terms') && (el.checked || el.tagName === 'SELECT' || el.type === 'hidden'));
            if (selected && selected.value) return String(selected.value);
            try { return new URLSearchParams(window.location.search).get('variant') || ''; } catch (_) { return ''; }
        }

        // Cor marcada na página (radio/select da opção "Cor"), p/ quando o id da variante não vier.
        function selectedColorFromPage(product) {
            const opts = (product.options || []).map(o => (typeof o === 'string' ? o : o.name) || '');
            const idx = opts.findIndex(n => /cor|color|colour|estampa/i.test(n));
            if (idx < 0) return { idx: -1, value: '' };
            const name = opts[idx];
            const scope = document.querySelector('.product-information, product-form-component, form[action*="/cart/add"]') || document;
            const checked = Array.from(scope.querySelectorAll('input[type="radio"]:checked')).find(el =>
                (el.name || '').toLowerCase().indexOf(name.toLowerCase()) !== -1 || (el.closest('fieldset')?.textContent || '').toLowerCase().indexOf(name.toLowerCase()) !== -1);
            if (checked && checked.value) return { idx: idx, value: checked.value };
            const sel = Array.from(scope.querySelectorAll('select')).find(el => (el.name || '').toLowerCase().indexOf(name.toLowerCase()) !== -1);
            return { idx: idx, value: sel ? sel.value : '' };
        }
        async function selectedVariantData() {
            if (!productJsonPromise) {
                productJsonPromise = fetch(window.location.pathname + '.js', { credentials: 'same-origin' }).then(r => {
                    if (!r.ok) throw new Error('Produto Shopify indisponível');
                    return r.json();
                });
            }
            const product = await productJsonPromise;
            const vars = product.variants || [];
            let v = null;
            const color = selectedColorFromPage(product);
            if (color.value) v = vars.find(x => String(x['option' + (color.idx + 1)] || '').toLowerCase() === color.value.toLowerCase()) || null;
            if (!v) { const id = selectedVariantId(); v = vars.find(x => String(x.id) === id) || null; }
            if (!v) return null;
            let img = (v.featured_image && v.featured_image.src) || (v.featured_media && v.featured_media.preview_image && v.featured_media.preview_image.src) || '';
            if (img && img.indexOf('//') === 0) img = 'https:' + img;
            const colorVal = color.idx >= 0 ? (v['option' + (color.idx + 1)] || '') : '';
            return { id: v.id, title: v.title, color: colorVal, image: img };
        }

        function moneyBRL(cents) {
            return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(cents || 0) / 100);
        }

        function installmentTextFromPage() {
            const candidates = document.querySelectorAll('.precoParcela, .textoContSemValor, [class*="installment"], [class*="parcel"]');
            for (const el of candidates) {
                if (el.closest('#mc-modal-ia')) continue;
                const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
                const match = text.match(/(?:em\s+at[eé]\s+)?\d+x\s+de\s+R\$\s*[\d.,]+(?:\s+sem\s+juros)?/i);
                if (match) return match[0];
            }
            return '';
        }

        async function populateResultProduct() {
            const box = document.getElementById('mc-result-product');
            const nameEl = document.getElementById('mc-result-product-name');
            const priceEl = document.getElementById('mc-result-product-price');
            const installmentsEl = document.getElementById('mc-result-product-installments');
            if (!box || !nameEl || !priceEl || !installmentsEl) return;

            const name = (document.querySelector('h1.product-name, h1.product__title, .product-single__title, h1')?.innerText || document.title || '').trim();
            let priceCents = 0, compareCents = 0;
            try {
                if (!productJsonPromise) {
                    productJsonPromise = fetch(window.location.pathname + '.js', { credentials: 'same-origin' }).then(r => {
                        if (!r.ok) throw new Error('Produto Shopify indisponível');
                        return r.json();
                    });
                }
                const product = await productJsonPromise;
                const variantId = selectedVariantId();
                const variant = (product.variants || []).find(v => String(v.id) === variantId) || (product.variants || [])[0];
                priceCents = Number(variant?.price || product.price || 0);
                compareCents = Number(variant?.compare_at_price || 0);
            } catch (e) {
                LOG.warn('Preço via Shopify indisponível: ' + e.message);
            }

            let price = priceCents ? moneyBRL(priceCents) : '';
            if (!price) {
                const priceNode = document.querySelector('product-price .price, .price-item--sale, .price__sale .price-item, .price-item--regular, .product__price .price, span.price');
                price = (priceNode?.textContent || '').replace(/\s+/g, ' ').trim();
            }

            let installments = installmentTextFromPage();
            if (!installments && priceCents) installments = 'ou 3x de ' + moneyBRL(Math.round(priceCents / 3));

            nameEl.textContent = name;
            // Padrão das óticas: "de" riscado + preço grande + selo -% (só quando há preço "de")
            priceEl.textContent = '';
            if (compareCents > priceCents && priceCents > 0) {
                const _old = document.createElement('div'); _old.className = 'pl-rl-old'; _old.textContent = moneyBRL(compareCents);
                const _line = document.createElement('div'); _line.className = 'pl-rl-line';
                const _big = document.createElement('span'); _big.textContent = price;
                const _tag = document.createElement('span'); _tag.className = 'pl-rl-tag'; _tag.textContent = '-' + Math.round((1 - priceCents / compareCents) * 100) + '%';
                _line.appendChild(_big); _line.appendChild(_tag);
                priceEl.appendChild(_old); priceEl.appendChild(_line);
            } else {
                priceEl.textContent = price;
            }
            if (installments && !/sem juros/i.test(installments) && /^ou\s+\d+x/i.test(installments)) installments += ' sem juros';
            installmentsEl.textContent = installments;
            installmentsEl.style.display = installments ? 'block' : 'none';
            box.style.display = (name || price) ? 'block' : 'none';
        }

        function openModal() {

            LOG.info('Modal aberto');
            populateResultProduct();
            edPreencher();
            try { plLookRender(); } catch (_) {}
            modal.style.display = 'flex';
            lockBodyScroll();
        }

        function closeModal() {
            LOG.info('Modal fechado');
            modal.style.display = 'none';
            unlockBodyScroll();
        }

        function applyProduct(product) {
            currentProduct = product;
            marianaType = product.fit === 'mariana_calca' ? 'calca' : product.fit === 'mariana_blusa' ? 'blusa' : null;
            const calcaFields = document.getElementById('mc-calca-fields');
            const blusaFields = document.getElementById('mc-blusa-fields');
            if (calcaFields) calcaFields.style.display = marianaType === 'calca' ? 'block' : 'none';
            if (blusaFields) blusaFields.style.display = marianaType === 'blusa' ? 'block' : 'none';
            LOG.info('Categoria: ' + product.category + ' | Fit: ' + product.fit + ' | marianaType: ' + marianaType);
        }


        openBtn.onclick = (e) => {

            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }

            const prodName = document.querySelector('h1.product-name, h1.product__title, .product-single__title, h1')?.innerText || document.title;
            LOG.info('Botão clicado — produto: "' + prodName + '"');
            applyProduct(detectProduct(prodName));
            populateResultProduct();
            openModal();
            plTrackOpen();
        };

        closeBtn.onclick = () => { LOG.info('Botão fechar clicado'); closeModal(); };

        buyResultBtn.onclick = async () => {
            const variantId = selectedVariantId();
            if (!variantId) {
                LOG.warn('Não foi possível identificar a variante para compra.');
                window.location.href = '/cart';
                return;
            }
            const edSels = Array.from(document.querySelectorAll('#ed-look .ed-item.on select'));
            const edItens = (plLook && edSels.length >= 1 && document.getElementById('ed-look').style.display !== 'none')
                ? edSels.map(s => ({ id: Number(s.value), quantity: 1 })) : [{ id: Number(variantId), quantity: 1 }];
            const originalHtml = buyResultBtn.innerHTML;
            buyResultBtn.disabled = true;
            buyResultBtn.textContent = 'Adicionando...';
            try {
                const response = await fetch('/cart/add.js', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({ items: edItens })
                });
                if (!response.ok) {
                    let _msg = '';
                    try { const _j = await response.json(); _msg = String(_j.description || _j.message || ''); } catch (_) {}
                    LOG.warn('Carrinho recusou: ' + response.status + ' ' + _msg);
                    buyResultBtn.disabled = false;
                    buyResultBtn.textContent = /estoque|stock|esgot|sold out|available|dispon/i.test(_msg) || response.status === 422 ? 'Tamanho esgotado: escolha outro' : 'Não deu certo, tente de novo';
                    setTimeout(() => { buyResultBtn.innerHTML = originalHtml; }, 3500);
                    return;
                }
                window.location.href = '/cart';
            } catch (e) {
                LOG.error(e.message);
                buyResultBtn.disabled = false;
                buyResultBtn.innerHTML = originalHtml;
                window.showErrorPopup();
            }
        };

        // Rastreio do clique em comprar (mesmo webhook da frota) — canal site/whatsapp
        function plTrackBuy(canal) {
            try {
                const _nm = (document.getElementById('mc-result-product-name') || {}).textContent || document.title;
                fetch('https://n8n.segredosdodrop.com/webhook/pl-provador-buy-click', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: (phoneInput && phoneInput.value) || '', origin: location.origin, produto: _nm, canal: canal }) }).catch(() => {});
            } catch (_) {}
        }
        buyResultBtn.addEventListener('click', () => plTrackBuy('site'), true);
        const PL_WA_LAEVA = '5511989346227'; // WhatsApp do site da Laeva
        const waBtn = document.getElementById('pl-rl-wa');
        if (waBtn) waBtn.onclick = async () => {
            plTrackBuy('whatsapp');
            let variante = '';
            try { const _v = await selectedVariantData(); variante = (_v && _v.title) || ''; } catch (_) {}
            const nome = ((document.getElementById('mc-result-product-name') || {}).textContent || '').trim();
            const msg = 'Olá! Provei no provador virtual e quero comprar: ' + nome + (variante ? ' (' + variante + ')' : '') + ' ' + location.href.split('#')[0];
            window.open('https://wa.me/' + PL_WA_LAEVA + '?text=' + encodeURIComponent(msg), '_blank');
        };
        modal.addEventListener('click', (e) => {
            if (e.target === modal) { LOG.info('Clique fora do card — fechando modal'); closeModal(); }
        });

        retryBtn.onclick = () => {
            LOG.info('Tentar outra foto — resetando fluxo');
            document.getElementById('mc-step-result').style.display = 'none';
            document.getElementById('mc-step-upload').style.display = 'block';
            document.querySelector('.mc-card-ia').classList.remove('is-result');
            const recBox = document.getElementById('mc-size-recommendation');
            if (recBox) recBox.style.display = 'none';
            userPhoto = null;
            document.getElementById('mc-pre-view').style.display = 'none';
            checkFields();
        };

        const edTrocar = document.getElementById('ed-trocar');
        if (edTrocar) edTrocar.onclick = () => {
            document.getElementById('mc-step-result').style.display = 'none';
            document.getElementById('mc-step-upload').style.display = 'block';
            document.querySelector('.mc-card-ia').classList.remove('is-result');
            checkFields();
            const r = document.getElementById('mc-look-row'); if (r) setTimeout(() => r.scrollIntoView({ block: 'center' }), 50);
        };

        triggerUpload.onclick = () => { LOG.info('Abrindo seletor de arquivo...'); realInput.click(); };

        phoneInput.addEventListener('input', function (e) {
            let x = e.target.value.replace(/\D/g, '').match(/(\d{0,2})(\d{0,5})(\d{0,4})/);
            e.target.value = !x[2] ? x[1] : '(' + x[1] + ') ' + x[2] + (x[3] ? '-' + x[3] : '');
            checkFields();
        });

        // ── Contador de provas restantes (debounced) ──
        let _mcProvasDebounce;
        async function _mcCheckProvasRestantes() {
            const _mcEls = document.querySelectorAll('.mc-provas-msg');
            if (!_mcEls.length) return;
            const nums = phoneInput.value.replace(/\D/g, '');
            const phoneOk = isValidBRPhone(nums);
            if (!phoneOk) { _mcEls.forEach(el => { el.textContent = ''; el.classList.remove('is-warn'); }); return; }
            try {
                const phone = '55' + nums;
                const r = await fetch(WEBHOOK_LIMITE, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ phone, body: { phone } })
                });
                const d = await r.json();
                const used = Math.max(d.count || 0, d.phone_count || 0, d.ip_count || 0);
                const restantes = Math.max(0, DAILY_LIMIT - used);
                // Provas restantes ocultas pra Laeva (sem limite)
                _mcEls.forEach(el => { el.textContent = ''; el.classList.remove('is-warn'); });
            } catch(_) { _mcEls.forEach(el => el.textContent = ''); _mcEls.forEach(el => el.classList.remove('is-warn')); }
        }

        phoneInput.addEventListener('input', () => {
            clearTimeout(_mcProvasDebounce);
            _mcProvasDebounce = setTimeout(_mcCheckProvasRestantes, 600);
        });


        function checkFields() {
            const nums = phoneInput.value.replace(/\D/g, '');
            const phoneOk = isValidBRPhone(nums);
            document.getElementById('mc-phone-error').style.display = (phoneInput.value.length > 0 && !phoneOk) ? 'block' : 'none';
            phoneInput.style.borderColor = (phoneInput.value.length > 0 && !phoneOk) ? '#ef4444' : 'var(--mc-border)';
            // Botão fica SEMPRE clicável — validação real acontece no onclick
            LOG.info('Validação campos — phone:' + phoneOk + ' foto:' + !!userPhoto + ' termos:' + !!window._mcTerms);
        }

        function flashError(targetEl, hintMsg) {
            const hint = document.getElementById('mc-validation-hint');
            if (hint) {
                hint.textContent = '⚠️ ' + hintMsg;
                hint.classList.add('is-visible');
            }
            if (targetEl) {
                targetEl.classList.add('is-error', 'mc-shake');
                setTimeout(() => targetEl.classList.remove('mc-shake'), 600);
                try { targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
                if (targetEl.focus) setTimeout(() => targetEl.focus(), 350);
            }
        }
        function clearValidationHints() {
            const hint = document.getElementById('mc-validation-hint');
            if (hint) hint.classList.remove('is-visible');
            phoneInput.classList.remove('is-error');
            const up = document.getElementById('mc-trigger-upload');
            if (up) up.classList.remove('is-error');
            const tr = document.getElementById('mc-terms-row');
            if (tr) tr.classList.remove('is-error');
        }

        ['mc-h-val', 'mc-w-val', 'mc-cin-val', 'mc-quad-val', 'mc-blusa-h-val', 'mc-blusa-w-val'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('input', checkFields);
        });

        // Terms row click — toggle e revalida
        const termsRow = document.getElementById('mc-terms-row');
        if (termsRow) {
            termsRow.addEventListener('click', (e) => {
                if (e.target.tagName === 'A') return; // não toggle se clicar no link de termos
                window._mcTerms = !window._mcTerms;
                const icon = document.getElementById('mc-terms-icon');
                if (icon) icon.textContent = window._mcTerms ? '☑' : '☐';
                termsRow.style.opacity = window._mcTerms ? '1' : '0.6';
                LOG.info('Termos: ' + window._mcTerms);
                checkFields();
            });
        }


        realInput.onchange = (e) => {
            userPhoto = e.target.files[0];
            window._mcPhoto = userPhoto;
            if (userPhoto) {
                LOG.ok('Foto selecionada: "' + userPhoto.name + '" (' + (userPhoto.size / 1024).toFixed(0) + 'KB, ' + userPhoto.type + ')');
                const rd = new FileReader();
                rd.onload = ev => {
                    document.getElementById('mc-pre-img').src = ev.target.result;
                    document.getElementById('mc-pre-view').style.display = 'block';
                    checkFields();
                };
                rd.readAsDataURL(userPhoto);
            }
        };

        genBtn.onclick = () => {
            LOG.info('Botão "Ver no meu corpo" clicado');
            const _gNums = (phoneInput.value || '').replace(/\D/g, '');
            const _gPhoneOk = isValidBRPhone(_gNums);
            if (!_gPhoneOk) {
                flashError(phoneInput, 'Preencha seu WhatsApp para continuar');
                return;
            }
            if (!userPhoto) {
                const up = document.getElementById('mc-trigger-upload');
                flashError(up, 'Envie ou tire sua foto para continuar');
                return;
            }
            if (!window._mcTerms) {
                const tr = document.getElementById('mc-terms-row');
                flashError(tr, 'Aceite os termos para continuar');
                return;
            }
            clearValidationHints();
            edLoading();
            // Pula a etapa de confirmação e dispara o gerar diretamente
            if (confirmBtnYes) confirmBtnYes.click();
        };



        confirmBtnNo.onclick = () => {
            LOG.info('Botão "Não, quero trocar" clicado');
            if (confirmStep) confirmStep.style.display = 'none';
            if (uploadStep) uploadStep.style.display = 'block';
        };


        confirmBtnYes.onclick = async () => {



            if (window._provouLevouBusy) return;



            window._provouLevouBusy = true;



            try {
                LOG.info('Botão "Sim, gerar foto" clicado');
                // Mostra a tela de geração NA HORA do clique (antes esperava a consulta de limite → no 4G parecia travado).
                try {
                    if (confirmStep) confirmStep.style.display = 'none';
                    if (uploadStep) uploadStep.style.display = 'none';
                    const _lb0 = document.getElementById('mc-loading-box'); if (_lb0) _lb0.style.display = 'flex';
                } catch (_) {}

                // 🚨 LIMITE DE USO DIÁRIO — Supabase + localStorage 🚨
                const today = new Date().toISOString().slice(0, 10);
                const storageKey = 'pl_usage_' + today;
                const localUsed = parseInt(localStorage.getItem(storageKey) || '0', 10);

                // Consulta servidor para contar provas do telefone hoje (sem expor credenciais)
                let dbUsed = 0;
                let bypassActive = false;
                const phoneNorm = phoneInput.value.replace(/\D/g, '');
                try {
                    const dbRes = await fetch(WEBHOOK_LIMITE, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            telefone: phoneNorm,
                            origin: window.location.hostname
                        })
                    });
                    if (dbRes.ok) {
                        const data = await dbRes.json();
                        dbUsed = data.count || 0;
                        bypassActive = data.bypass === true;
                        LOG.info('Provas no banco hoje: ' + dbUsed + (bypassActive ? ' (bypass IP)' : ''));
                        if (bypassActive) {
                            // limpa contador local também
                            localStorage.removeItem(storageKey);
                        }
                    }
                } catch (e) {
                    LOG.warn('Falha ao consultar limite no servidor — usando localStorage');
                }

                const usedToday = bypassActive ? 0 : Math.max(localUsed, dbUsed);
                if (usedToday >= DAILY_LIMIT) {
                    if (confirmStep) confirmStep.style.display = 'none';
                    if (uploadStep) uploadStep.style.display = 'none';
                    document.getElementById('mc-loading-box').style.display = 'none';
                    document.getElementById('mc-step-result').style.display = 'none';

                    let limitMsg = document.getElementById('mc-limit-msg');
                    if (!limitMsg) {
                        limitMsg = document.createElement('div');
                        limitMsg.id = 'mc-limit-msg';
                        limitMsg.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:60px 30px;';

                        const icon = document.createElement('i');
                        icon.className = 'ph ph-clock';
                        icon.style.cssText = 'font-size:48px;color:var(--mc-primary);margin-bottom:20px;';

                        const title = document.createElement('h2');
                        title.style.cssText = 'margin:0 0 12px;font-size:18px;font-weight:700;letter-spacing:2px;text-transform:uppercase;';
                        title.textContent = 'Limite atingido';

                        const desc = document.createElement('p');
                        desc.style.cssText = 'margin:0 0 30px;font-size:12px;color:var(--mc-text-light);letter-spacing:0.5px;line-height:1.6;';
                        desc.textContent = 'Voc\u00ea j\u00e1 usou suas ' + DAILY_LIMIT + ' provas virtuais de hoje. Volte amanh\u00e3 para experimentar mais looks!';

                        const btn = document.createElement('button');
                        btn.className = 'mc-btn-outline';
                        btn.id = 'mc-limit-close';
                        btn.style.maxWidth = '280px';
                        btn.textContent = 'Voltar ao Produto';
                        btn.onclick = () => {
                            modal.style.display = 'none';
                            unlockBodyScroll();
                            limitMsg.style.display = 'none';
                            if (uploadStep) uploadStep.style.display = 'block';
                        };

                        limitMsg.appendChild(icon);
                        limitMsg.appendChild(title);
                        limitMsg.appendChild(desc);
                        limitMsg.appendChild(btn);
                        document.querySelector('.mc-content-scroll').appendChild(limitMsg);
                    }
                    limitMsg.style.display = 'flex';
                    return;
                }

                if (confirmStep) confirmStep.style.display = 'none';
                if (uploadStep) uploadStep.style.display = 'none';
                const loadingBox = document.getElementById('mc-loading-box');
                if (loadingBox) loadingBox.style.display = 'block';


                // 🚨 VALIDAÇÃO BÁSICA NO FRONT 🚨
                const keyToUse = window.PROVOU_LEVOU_API_KEY;
                if (!keyToUse || keyToUse.includes("COLOQUE_A_CHAVE_AQUI")) {
                    window.showErrorPopup();
                    return;
                }

                const prodImgTag = document.querySelector(
                    '[data-media-id]:not([hidden]) img, ' +
                    '.product-information__media img, ' +
                    '.product__media img, ' +
                    '.product-gallery img, ' +
                    'img[data-product-media]'
                );
                let prodImg = prodImgTag
                    ? (prodImgTag.dataset.src || prodImgTag.dataset.lazy || prodImgTag.src)
                    : (document.querySelector('meta[property="og:image"]')?.content || '');
                let prodName = document.querySelector('h1.product-name, h1.product__title, .product-single__title, h1')?.innerText || document.title;
                // Variação (cor) escolhida na página: usa a foto DELA, não a 1ª da galeria.
                try {
                    const _v = await selectedVariantData();
                    if (_v && _v.image) prodImg = _v.image;
                    if (_v && _v.color && prodName.toLowerCase().indexOf(_v.color.toLowerCase()) === -1) prodName = prodName.trim() + ' - ' + _v.color;
                    LOG.info('Variação: ' + ((_v && _v.title) || '(padrão)'));
                } catch (_vErr) { LOG.warn('Variação não identificada: ' + _vErr.message); }



                LOG.group('Enviando para webhook');
                LOG.info('Produto: ' + prodName);
                LOG.info('Imagem do produto: ' + (prodImg || '(não encontrada)'));
                LOG.info('WhatsApp: informado');
                LOG.info('Categoria: ' + currentProduct.category + '  |  Fit: ' + currentProduct.fit);

                document.getElementById('mc-step-upload').style.display = 'none';
                document.getElementById('mc-loading-box').style.display = 'flex';

                try {
                    // Guard: re-valida telefone antes de submeter (evita whatsapp vazio)
                    const _finalNums = (phoneInput.value || '').replace(/\D/g, '');
                    if (typeof isValidBRPhone === 'function' && !isValidBRPhone(_finalNums)) {
                        try { document.getElementById('q-loading-box').style.display = 'none'; } catch(_) {}
                        try { uploadStep.style.display = 'block'; } catch(_) {}
                        try { genBtn.disabled = false; } catch(_) {}
                        try { phoneInput.focus(); } catch(_) {}
                        return;
                    }
const fd = new FormData();
                    fd.append('person_image', await toJpeg(userPhoto));
                    fd.append('whatsapp', '55' + phoneInput.value.replace(/\D/g, ''));
                    fd.append('phone_raw', phoneInput.value);
                    fd.append('product_name', prodName);
                    fd.append('product_url', window.location.href);
                    fd.append('product_type', currentProduct.category);
                    fd.append('product_fit', currentProduct.fit);

                    // 👉 INJETA A CHAVE NO FORM DATA PRO N8N LER
                    fd.append('api_key', keyToUse);

                    if (marianaType === 'calca') {
                        const cinVal = document.getElementById('mc-cin-val')?.value || '';
                        const quadVal = document.getElementById('mc-quad-val')?.value || '';
                        fd.append('height', '');
                        fd.append('weight', '');
                        fd.append('cintura', cinVal);
                        fd.append('quadril', quadVal);
                        LOG.info('Medidas calça: cintura=' + cinVal + ' quadril=' + quadVal);
                    } else if (marianaType === 'blusa') {
                        const hVal = document.getElementById('mc-blusa-h-val')?.value || '';
                        const wVal = document.getElementById('mc-blusa-w-val')?.value || '';
                        fd.append('height', hVal);
                        fd.append('weight', wVal);
                        fd.append('cintura', '');
                        fd.append('quadril', '');
                        LOG.info('Medidas blusa: altura=' + hVal + ' peso=' + wVal);
                    } else {
                        fd.append('height', '');
                        fd.append('weight', '');
                        fd.append('cintura', '');
                        fd.append('quadril', '');
                        LOG.info('Produto sem tabela Laeva — medidas enviadas vazias');
                    }

                    if (prodImg) {
                        try {
                            try {
                                if (prodImg.indexOf('//') === 0) prodImg = 'https:' + prodImg;
                                const _u = new URL(prodImg, location.href);
                                if (/cdn\.shopify\.com|\/cdn\/shop\/|\/s\/files\//.test(_u.href)) { _u.searchParams.set('width', '1200'); prodImg = _u.href; }
                            } catch (_) {}
                            LOG.info('Baixando imagem do produto para anexar...');
                            const b = await fetch(prodImg).then(r => r.blob());
                            fd.append('product_image', b, 'p.png');
                            LOG.ok('Imagem do produto anexada (' + (b.size / 1024).toFixed(0) + 'KB)');
                        } catch (imgErr) {
                            LOG.warn('Não foi possível baixar imagem do produto: ' + imgErr.message);
                        }
                    } else {
                        LOG.warn('Imagem do produto não encontrada no DOM — enviando sem ela');
                    }

                    // Look completo: manda a peça do "Complete seu look" como peça 2 (só a foto da cor mostrada no bloco)
                    if (plLook && prodImg) {
                        try {
                            const pj = await fetch('/products/' + plLook.handle + '.js').then(r => r.json());
                            // Mesma cor da peça 1 (cropped Black -> legging Black). Uma foto só: misturar cores confunde a IA.
                            let corAtual = '';
                            try { const _sv = await selectedVariantData(); corAtual = plCorKey(_sv && _sv.color); } catch (_) {}
                            const iCor = (pj.options || []).findIndex(o => /cor|color/i.test(o.name || o));
                            const vars = pj.variants || [];
                            const v = (corAtual && iCor >= 0 && vars.find(x => plCorKey(x['option' + (iCor + 1)]) === corAtual && x.featured_image))
                                || vars.find(x => String(x.id) === String(plLook.vid) && x.featured_image) || null;
                            const urls = [];
                            if (v && v.featured_image && v.featured_image.src) urls.push(v.featured_image.src);
                            else if (plLook.img) urls.push(plLook.img);
                            else if (pj.images && pj.images[0]) urls.push(pj.images[0]);
                            if (v && iCor >= 0) plLook.cor = v['option' + (iCor + 1)] || '';
                            const b64s = [];
                            for (const u0 of urls.slice(0, 2)) {
                                let u = u0.indexOf('//') === 0 ? 'https:' + u0 : u0;
                                try { const _u = new URL(u, location.href); _u.searchParams.set('width', '1200'); u = _u.href; } catch (_) {}
                                const b = await fetch(u).then(r => r.blob());
                                if (b && /^image\//.test(b.type)) b64s.push(await plBlobB64(b));
                            }
                            if (b64s.length) {
                                b64s.forEach((x, i) => fd.append('product_image_' + (i + 2) + '_b64', x));
                                const nome2 = plLook.nome + (plLook.cor ? ' - ' + plLook.cor : '');
                                fd.append('kit_json', JSON.stringify([{ nome: prodName.trim(), imgs: 1 }, { nome: nome2, imgs: b64s.length }]));
                                fd.set('product_name', prodName.trim() + ' + ' + nome2);
                                LOG.ok('Look completo: + ' + plLook.nome + ' (' + b64s.length + ' foto)');
                            }
                        } catch (lookErr) { LOG.warn('Look completo indisponível, prova só a peça: ' + lookErr.message); }
                    }

                    calculateFinalSize();
                    LOG.info('Enviando POST para webhook: ' + WEBHOOK_PROVA);
                    const t0 = Date.now();

                    const res = await window.__plFetchProva(WEBHOOK_PROVA, fd, true);
                    const elapsed = Date.now() - t0;
                    LOG.info('Resposta recebida em ' + elapsed + 'ms — status: ' + res.status + ' ' + res.statusText);

                    const contentType = res.headers.get("content-type") || "";
                    if (contentType.includes("application/json")) {
                        const data = await res.json();
                        if (data.error) {
                            LOG.error('Erro da API retornado via JSON:', data.error);
                            LOG.end();
                            document.getElementById('mc-loading-box').style.display = 'none';
                            document.getElementById('mc-step-upload').style.display = 'block';
                            if (data.error === "Chave invalida, vencida ou inativa." || data.error.includes("vencida ou inativa")) {
                                window.showErrorPopup();
                            } else {
                                window.showErrorPopup();
                            }
                            return;
                        }
                    }

                    if (res.ok) {
                        // Incrementa contador de uso diário
                        localStorage.setItem(storageKey, String(usedToday + 1));
                        plTrackProved(phoneInput.value); // marca essa sessão como "provou"

                        const blob = await res.blob();
                        LOG.ok('Imagem gerada com sucesso! (' + (blob.size / 1024).toFixed(0) + 'KB, ' + blob.type + ')');
                        LOG.end();

                        document.getElementById('mc-loading-box').style.display = 'none';
                        document.getElementById('mc-final-view-img').src = URL.createObjectURL(blob);

                        // Exibe recomendação de tamanho se for calça e medidas foram informadas
                        const recSize = calculateFinalSize();
                        const recBox = document.getElementById('mc-size-recommendation');
                        if (recSize && recBox) {
                            document.getElementById('mc-rec-size-label').textContent = recSize;
                            document.getElementById('mc-rec-size-desc').textContent = marianaType === 'calca' ? 'Baseado nas suas medidas de cintura e quadril' : 'Baseado no seu peso e altura';
                            recBox.style.display = 'block';
                        } else if (recBox) {
                            recBox.style.display = 'none';
                        }

                        await populateResultProduct();
                        await edResultadoLook();
                        document.querySelector('.mc-card-ia').classList.add('is-result');
                        document.getElementById('mc-step-result').style.display = 'flex';
                        if (typeof _mcCheckProvasRestantes === 'function') _mcCheckProvasRestantes();
                        loadRelatedProducts();
                        LOG.ok('Resultado exibido.' + (recSize ? ' Tamanho recomendado: ' + recSize : ''));

                    } else if (res.status === 401 || res.status === 403) {
                        LOG.error('Webhook retornou erro de permissão: ' + res.status);
                        LOG.end();
                        document.getElementById('mc-loading-box').style.display = 'none';
                        document.getElementById('mc-step-upload').style.display = 'block';
                        window.showErrorPopup();
                    } else {
                        LOG.error('Webhook retornou erro: ' + res.status);
                        LOG.end();
                        throw new Error('HTTP ' + res.status);
                    }
                } catch (e) {
                    console.error('------- ERRO DETALHADO capturado no CATCH -------');
                    console.error('Nome:', e.name);
                    console.error('Mensagem:', e.message);
                    console.error('Stack:', e.stack);
                    console.error('-------------------------------------------------');
                    LOG.error('Falha no fluxo de geração: ' + e.message, e);
                    LOG.end();
                    document.getElementById('mc-loading-box').style.display = 'none';
                    document.getElementById('mc-step-upload').style.display = 'block';
                    window.showErrorPopup();
                }
        



            } finally {



                window._provouLevouBusy = false;



            }}



        ;

        // Funcionalidade de adicionar ao carrinho removida conforme solicitado




        function loadRelatedProducts() {
            var grid = document.getElementById('mc-related-grid');
            var section = document.getElementById('mc-related-products');
            if (!grid || !section) return;

            // Produtos relacionados do tema Shopify Atelier.
            var items = document.querySelectorAll('product-card, .product-card, [data-product-card]');
            if (!items.length) {
                LOG.warn('Nenhum produto relacionado encontrado');
                return;
            }

            var products = [];
            items.forEach(function(item) {
                if (products.length >= 3) return;
                try {
                    var imgEl = item.querySelector('img[data-src], img[src]');
                    var nameEl = item.querySelector('.product-card__title, [data-product-title], h3, h4');
                    var priceOff = item.querySelector('.price, [data-product-price]');
                    var priceLine = item.querySelector('.price-item');
                    var linkEl = item.querySelector('a[href*="/products/"]');

                    var img = imgEl ? (imgEl.getAttribute('data-src') || imgEl.src) : '';
                    var name = nameEl ? nameEl.textContent.trim() : (imgEl && imgEl.alt ? imgEl.alt.trim() : '');
                    var price = '';
                    if (priceOff) price = priceOff.textContent.trim().replace(/\s+/g, ' ');
                    else if (priceLine) price = priceLine.textContent.trim().replace(/\s+/g, ' ');
                    var link = linkEl ? linkEl.getAttribute('href') : '';

                    if (img && (name || price)) {
                        products.push({ name: name, img: img, price: price, link: link });
                    }
                } catch(e) {}
            });

            if (!products.length) return;
            while (grid.firstChild) grid.removeChild(grid.firstChild);
            products.forEach(function(p) {
                var a = document.createElement('a');
                a.className = 'mc-related-card';
                a.href = p.link || '#';
                a.target = '_blank';
                var img = document.createElement('img');
                img.src = p.img;
                img.alt = p.name;
                img.loading = 'lazy';
                var nameEl = document.createElement('span');
                nameEl.className = 'mc-related-card-name';
                nameEl.textContent = p.name;
                a.appendChild(img);
                a.appendChild(nameEl);
                if (p.price) {
                    var priceEl = document.createElement('span');
                    priceEl.className = 'mc-related-card-price';
                    priceEl.textContent = p.price;
                    a.appendChild(priceEl);
                }
                grid.appendChild(a);
            });
            section.style.display = 'block';
            LOG.ok('Related products carregados: ' + products.length);
        }

        LOG.ok('Provador inicializado com sucesso!');
    }

    // ─── DETECÇÃO DE PÁGINA DE PRODUTO ───────────────────────────────────────────

    // ── Detecção sempre dentro do DOMContentLoaded para garantir que
    // os elementos existam no DOM (script pode ser carregado async)
    function runWhenReady() {
        const path = window.location.pathname;
        const hasProductMeta = !!document.querySelector('meta[property="og:type"][content="product"]');
        const isProductPage = window.__MC_FORCE_INIT__ === true ||
            (hasProductMeta && /^\/products\/[^/]+\/?$/.test(path));

        LOG.info('Página atual: "' + path + '"  →  é página de produto: ' + isProductPage);

        if (isProductPage) {
            init();
        } else {
            LOG.warn('Página não é de produto — script não inicializado');
        }
    }

    if (document.readyState === 'loading') {
        LOG.info('DOM ainda carregando — aguardando DOMContentLoaded...');
        document.addEventListener('DOMContentLoaded', runWhenReady);
    } else {
        runWhenReady();
    }

})();
