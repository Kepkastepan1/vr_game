/*
 * Komponenty pro VR hru Kybernetický firewall.
 */

// 1. Procedurální zvukový syntezátor přes nativní Web Audio API (bez externích souborů)
AFRAME.registerComponent('audio-synth', {
  init: function () {
    this.ctx = null;
  },

  ziskejCtx: function () {
    if (!this.ctx) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  },

  // Zničení viru: kombinace retro zásahu a ženského vokálního formantového zvuku
  playVirusDestroy: function () {
    var ctx = this.ziskejCtx();
    if (!ctx) { return; }
    var now = ctx.currentTime;

    // Krátký retro laserový zásah
    var ping = ctx.createOscillator();
    var pingGain = ctx.createGain();
    ping.type = 'triangle';
    ping.frequency.setValueAtTime(680, now);
    ping.frequency.exponentialRampToValueAtTime(1240, now + 0.11);
    pingGain.gain.setValueAtTime(0.14, now);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    ping.connect(pingGain);
    pingGain.connect(ctx.destination);
    ping.start(now);
    ping.stop(now + 0.13);

    // Ženský hlasový efekt pomocí vokálních formantů (F0 ~245-310 Hz + formanty F1, F2, F3)
    var zdroj = ctx.createOscillator();
    zdroj.type = 'sawtooth';
    zdroj.frequency.setValueAtTime(245, now + 0.02);
    zdroj.frequency.linearRampToValueAtTime(310, now + 0.16);
    zdroj.frequency.exponentialRampToValueAtTime(275, now + 0.34);

    // Jemné hlasové vibráto
    var vibrato = ctx.createOscillator();
    var vibratoGain = ctx.createGain();
    vibrato.frequency.setValueAtTime(6.5, now);
    vibratoGain.gain.setValueAtTime(4.5, now);
    vibrato.connect(vibratoGain);
    vibratoGain.connect(zdroj.frequency);

    var hlasGain = ctx.createGain();
    hlasGain.gain.setValueAtTime(0.001, now);
    hlasGain.gain.linearRampToValueAtTime(0.28, now + 0.06);
    hlasGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    // Tři pásmové filtry naladěné na ženské samohláskové formanty
    var formanty = [
      { freq: 820, q: 6.5, zisk: 1.0 },
      { freq: 1320, q: 7.5, zisk: 0.75 },
      { freq: 2850, q: 9.0, zisk: 0.45 }
    ];

    for (var i = 0; i < formanty.length; i++) {
      var filtr = ctx.createBiquadFilter();
      filtr.type = 'bandpass';
      filtr.frequency.setValueAtTime(formanty[i].freq, now);
      filtr.Q.setValueAtTime(formanty[i].q, now);

      var fGain = ctx.createGain();
      fGain.gain.setValueAtTime(formanty[i].zisk, now);

      zdroj.connect(filtr);
      filtr.connect(fGain);
      fGain.connect(hlasGain);
    }

    hlasGain.connect(ctx.destination);
    zdroj.start(now + 0.02);
    vibrato.start(now + 0.02);
    zdroj.stop(now + 0.37);
    vibrato.stop(now + 0.37);
  },

  // První zásah obrněného malwaru (kovový odraz pancíře)
  playArmorHit: function () {
    var ctx = this.ziskejCtx();
    if (!ctx) { return; }
    var now = ctx.currentTime;

    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.16);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  },

  // Exploze / Tlaková vlna
  playExplosion: function () {
    var ctx = this.ziskejCtx();
    if (!ctx) { return; }
    var now = ctx.currentTime;

    // Šumová složka exploze
    var delka = Math.floor(ctx.sampleRate * 0.45);
    var buffer = ctx.createBuffer(1, delka, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < delka; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / delka);
    }

    var sum = ctx.createBufferSource();
    sum.buffer = buffer;

    var filtr = ctx.createBiquadFilter();
    filtr.type = 'lowpass';
    filtr.frequency.setValueAtTime(950, now);
    filtr.frequency.exponentialRampToValueAtTime(110, now + 0.45);

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    sum.connect(filtr);
    filtr.connect(gain);
    gain.connect(ctx.destination);
    sum.start(now);

    // Sub-basový ráz
    var sub = ctx.createOscillator();
    var subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.4);
    subGain.gain.setValueAtTime(0.35, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.43);
  },

  // Úspěšný průlet bezpečných dat do serveru
  playDataSuccess: function () {
    var ctx = this.ziskejCtx();
    if (!ctx) { return; }
    var now = ctx.currentTime;

    var tony = [523.25, 783.99];
    for (var i = 0; i < tony.length; i++) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(tony[i], now + i * 0.07);
      gain.gain.setValueAtTime(0.14, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.17);
    }
  },

  // Varovný alarm při poškození serveru nebo zásahu laserem
  playAlarm: function () {
    var ctx = this.ziskejCtx();
    if (!ctx) { return; }
    var now = ctx.currentTime;

    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.setValueAtTime(280, now + 0.12);
    osc.frequency.setValueAtTime(420, now + 0.24);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.39);
  },

  // Zpomalení času a oprava serveru (Zlatý Patch)
  playSlowMo: function () {
    var ctx = this.ziskejCtx();
    if (!ctx) { return; }
    var now = ctx.currentTime;

    var tony = [880, 659.25, 440, 329.63];
    for (var i = 0; i < tony.length; i++) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(tony[i], now + i * 0.08);
      gain.gain.setValueAtTime(0.16, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.32);
    }
  }
});

// 2. Správce vizuálních efektů (částicové exploze krychlí a tlaková vlna)
AFRAME.registerComponent('vfx-manager', {
  init: function () {
    this.castice = [];
    this.vlny = [];
  },

  // Rozpad zničeného objektu na 5 menších odlétajících krychliček
  vytvorExplozi: function (pozice, barva) {
    var pocet = 5;
    for (var i = 0; i < pocet; i++) {
      var ulomek = document.createElement('a-box');
      ulomek.setAttribute('width', 0.08);
      ulomek.setAttribute('height', 0.08);
      ulomek.setAttribute('depth', 0.08);
      ulomek.setAttribute('material', {
        shader: 'flat',
        color: barva
      });
      ulomek.setAttribute('position', {
        x: pozice.x + (Math.random() - 0.5) * 0.12,
        y: pozice.y + (Math.random() - 0.5) * 0.12,
        z: pozice.z + (Math.random() - 0.5) * 0.12
      });

      this.el.sceneEl.appendChild(ulomek);

      this.castice.push({
        el: ulomek,
        vx: (Math.random() - 0.5) * 3.4,
        vy: (Math.random() * 2.2) + 0.4,
        vz: (Math.random() - 0.5) * 3.4,
        rx: (Math.random() - 0.5) * 10,
        ry: (Math.random() - 0.5) * 10,
        zivot: 0.55,
        maxZivot: 0.55
      });
    }
  },

  // Vizuální efekt tlakové vlny letící tunelem od hráče
  vytvorTlakovouVlnu: function (startPozice) {
    var prstenec = document.createElement('a-torus');
    prstenec.setAttribute('radius', 0.35);
    prstenec.setAttribute('radius-tubular', 0.035);
    prstenec.setAttribute('position', {
      x: startPozice.x,
      y: startPozice.y,
      z: startPozice.z
    });
    prstenec.setAttribute('material', {
      shader: 'flat',
      color: '#00f3ff',
      opacity: 0.9,
      transparent: true
    });

    this.el.sceneEl.appendChild(prstenec);
    this.vlny.push({
      el: prstenec,
      zivot: 0.65,
      maxZivot: 0.65
    });
  },

  tick: function (t, dt) {
    var s = dt / 1000;

    // Aktualizace odlétajících úlomků
    for (var i = this.castice.length - 1; i >= 0; i--) {
      var c = this.castice[i];
      c.zivot -= s;
      if (c.zivot <= 0) {
        if (c.el.parentNode) { c.el.parentNode.removeChild(c.el); }
        this.castice.splice(i, 1);
        continue;
      }

      var pos = c.el.object3D.position;
      c.vy -= 5.5 * s; // jemná gravitace úlomků
      pos.x += c.vx * s;
      pos.y += c.vy * s;
      pos.z += c.vz * s;

      c.el.object3D.rotation.x += c.rx * s;
      c.el.object3D.rotation.y += c.ry * s;

      var meritko = Math.max(0.05, c.zivot / c.maxZivot);
      c.el.object3D.scale.set(meritko, meritko, meritko);
    }

    // Aktualizace tlakové vlny
    for (var j = this.vlny.length - 1; j >= 0; j--) {
      var v = this.vlny[j];
      v.zivot -= s;
      if (v.zivot <= 0) {
        if (v.el.parentNode) { v.el.parentNode.removeChild(v.el); }
        this.vlny.splice(j, 1);
        continue;
      }

      var progres = 1 - (v.zivot / v.maxZivot);
      v.el.object3D.position.z -= 16 * s;
      var r = 1 + progres * 4.5;
      v.el.object3D.scale.set(r, r, 1);
      v.el.setAttribute('material', 'opacity', (1 - progres) * 0.9);
    }
  }
});

// 3. Hlavní správce hry (skóre, stabilita, kombo x1-x4, vlny, barvy prostředí, Top 5 žebříček)
AFRAME.registerComponent('game-manager', {
  init: function () {
    var self = this;
    this.klicZebricku = 'kyber_firewall_top5';

    this.skore = 0;
    this.stabilita = 100;
    this.kombo = 1;
    this.komboSeria = 0;
    this.vlna = 1;
    this.casVeVlne = 0;
    this.delkaVlny = 22; // sekundy na jednu vlnu (posledních 5 s je DDoS roj)
    this.ddosAktivni = false;
    this.zpomaleniCasuDo = 0;
    this.konecHry = false;
    this.zpravaTimer = null;

    // UI a prvky scény
    this.hudStav = document.querySelector('#hud-stav');
    this.hudZprava = document.querySelector('#hud-zprava');
    this.hudTop5 = document.querySelector('#hud-top5');
    this.hudListaHorni = document.querySelector('#hud-lista-horni');
    this.hudListaDolni = document.querySelector('#hud-lista-dolni');
    this.serverValec = document.querySelector('#server-valec');
    this.serverText = document.querySelector('#server-text');
    this.serverPrstence = document.querySelectorAll('.server-prstenec');
    this.mrizkaHlavni = document.querySelectorAll('.mrizka-hlavni');
    this.mrizkaVedlejsi = document.querySelectorAll('.mrizka-vedlejsi');
    this.tlacitkoRestart = document.querySelector('#tlacitko-restart');
    this.restartText = document.querySelector('#restart-text');

    if (this.tlacitkoRestart) {
      this.tlacitkoRestart.addEventListener('dotyk', function () {
        self.restartujHru();
      });
    }

    this.vykresliZebricek();
    this.aktualizujBarvyProstredi();
    this.aktualizujUI();
  },

  tick: function (t, dt) {
    // Pulzování serverového jádra podle zbývající stability
    if (this.serverValec && this.stabilita > 0) {
      var zakladY = Math.max(0.05, this.stabilita / 100);
      var rychlostPulzu = this.stabilita <= 25 ? 0.012 : 0.005;
      var pulz = 1 + Math.sin(t * rychlostPulzu) * 0.06;
      this.serverValec.object3D.scale.set(pulz, zakladY, pulz);
    }

    if (this.konecHry) { return; }

    var s = dt / 1000;
    this.casVeVlne += s;

    // Posledních 5 sekund každé vlny spouští hustý DDoS roj
    var maBytDdos = this.casVeVlne >= (this.delkaVlny - 5);
    if (maBytDdos && !this.ddosAktivni) {
      this.ddosAktivni = true;
      this.zobrazZpravu('POZOR! DDoS ROJ NA KONCI VLNY ' + this.vlna + '!', '#ff2a55', 3500);
    }

    // Přechod na další vlnu
    if (this.casVeVlne >= this.delkaVlny) {
      this.vlna += 1;
      this.casVeVlne = 0;
      this.ddosAktivni = false;
      this.zobrazZpravu('VLNA ' + this.vlna + ' ZAHÁJENA! Rychlost utoku stoupa!', '#00d2ff', 2500);
      this.aktualizujUI();
    }
  },

  jeZpomalenyCas: function () {
    return performance.now() < this.zpomaleniCasuDo;
  },

  aktivujZpomaleniCasu: function (sekundy) {
    this.zpomaleniCasuDo = performance.now() + sekundy * 1000;
    this.zobrazZpravu('ZLATY PATCH! +15 % stability a ZPOMALENI CASU (3 s)!', '#ffd700', 3000);
  },

  zvysKombo: function () {
    if (this.konecHry) { return; }
    var predchoziKombo = this.kombo;
    this.komboSeria += 1;

    if (this.komboSeria >= 9) {
      this.kombo = 4;
    } else if (this.komboSeria >= 6) {
      this.kombo = 3;
    } else if (this.komboSeria >= 3) {
      this.kombo = 2;
    } else {
      this.kombo = 1;
    }

    if (this.kombo === 4 && predchoziKombo < 4) {
      this.zobrazZpravu('KOMBO x4! SPOJ OBE RUCE K SOBE PRO TLAKOVOU VLNU!', '#00f3ff', 3500);
    }
  },

  vynulujKombo: function () {
    this.komboSeria = 0;
    this.kombo = 1;
  },

  pridejBody: function (zakladniBody, pouzitKombo) {
    if (this.konecHry) { return; }
    var nasobic = pouzitKombo ? this.kombo : 1;
    this.skore += zakladniBody * nasobic;
    this.aktualizujUI();
  },

  upravStabilitu: function (zmena) {
    if (this.konecHry) { return; }
    this.stabilita = Math.max(0, Math.min(100, this.stabilita + zmena));
    this.aktualizujBarvyProstredi();

    if (this.stabilita <= 0) {
      this.konecHry = true;
      this.ulozSkoreDoZebricku(this.skore);
      this.vykresliZebricek();

      if (this.zpravaTimer) {
        clearTimeout(this.zpravaTimer);
        this.zpravaTimer = null;
      }
      if (this.hudZprava) {
        this.hudZprava.setAttribute('value', 'KONEC HRY! Skore: ' + this.skore + ' | Otoc se vpravo a stiskni RESTART');
        this.hudZprava.setAttribute('color', '#ff2a55');
      }
      if (this.tlacitkoRestart) {
        this.tlacitkoRestart.setAttribute('color', '#ff2a55');
      }
      if (this.restartText) {
        this.restartText.setAttribute('color', '#ff2a55');
      }
      this.el.emit('konec-hry');
    }

    this.aktualizujUI();
  },

  // Mění barvu neonové mřížky tunelu a serverového jádra podle stability (azurová -> oranžová -> červená)
  aktualizujBarvyProstredi: function () {
    var hlavniBarva = '#00d2ff';
    var vedlejsiBarva = '#0a4f70';

    if (this.stabilita <= 25) {
      hlavniBarva = '#ff2a55';
      vedlejsiBarva = '#6e0d22';
    } else if (this.stabilita <= 60) {
      hlavniBarva = '#ff8800';
      vedlejsiBarva = '#6b3800';
    }

    for (var i = 0; i < this.mrizkaHlavni.length; i++) {
      this.mrizkaHlavni[i].setAttribute('material', 'color', hlavniBarva);
    }
    for (var j = 0; j < this.mrizkaVedlejsi.length; j++) {
      this.mrizkaVedlejsi[j].setAttribute('material', 'color', vedlejsiBarva);
    }
    for (var k = 0; k < this.serverPrstence.length; k++) {
      this.serverPrstence[k].setAttribute('material', 'color', hlavniBarva);
    }

    if (this.hudListaHorni) { this.hudListaHorni.setAttribute('material', 'color', hlavniBarva); }
    if (this.hudListaDolni) { this.hudListaDolni.setAttribute('material', 'color', hlavniBarva); }

    if (this.serverValec) {
      this.serverValec.object3D.visible = this.stabilita > 0;
      this.serverValec.setAttribute('material', 'color', hlavniBarva);
    }
    if (this.serverText) {
      this.serverText.setAttribute('color', hlavniBarva);
    }
  },

  zobrazZpravu: function (text, barva, trvaniMs) {
    var self = this;
    if (!this.hudZprava || this.konecHry) { return; }

    this.hudZprava.setAttribute('value', text);
    this.hudZprava.setAttribute('color', barva);

    if (this.zpravaTimer) {
      clearTimeout(this.zpravaTimer);
    }
    this.zpravaTimer = setTimeout(function () {
      self.zpravaTimer = null;
      if (!self.konecHry) {
        self.obnovVychoziZpravu();
      }
    }, trvaniMs || 2000);
  },

  obnovVychoziZpravu: function () {
    if (!this.hudZprava || this.konecHry) { return; }
    if (this.kombo === 4) {
      this.hudZprava.setAttribute('value', 'ULTIMATKA PRIPRAVENA: Spoj obe ruce (nebo Mezernik)!');
      this.hudZprava.setAttribute('color', '#00f3ff');
    } else {
      this.hudZprava.setAttribute('value', 'Nic viry, sleduj Trojany u z=-4, uhybej laserum!');
      this.hudZprava.setAttribute('color', '#8be9fd');
    }
  },

  aktualizujUI: function () {
    if (this.hudStav) {
      this.hudStav.setAttribute(
        'value',
        'SKORE: ' + this.skore +
        '  |  KOMBO: x' + this.kombo +
        '  |  VLNA: ' + this.vlna + (this.ddosAktivni ? ' [DDoS]' : '') +
        '  |  STABILITA: ' + this.stabilita + ' %'
      );
    }
    if (this.serverText) {
      this.serverText.setAttribute('value', 'SERVER CORE\nSTABILITA: ' + this.stabilita + ' %');
    }
  },

  nactiZebricek: function () {
    try {
      var ulozeno = localStorage.getItem(this.klicZebricku);
      if (ulozeno) {
        var seznam = JSON.parse(ulozeno);
        if (Array.isArray(seznam)) { return seznam; }
      }
    } catch (e) {}
    return [];
  },

  ulozSkoreDoZebricku: function (noveSkore) {
    if (noveSkore <= 0) { return; }
    var seznam = this.nactiZebricek();
    seznam.push(noveSkore);
    seznam.sort(function (a, b) { return b - a; });
    seznam = seznam.slice(0, 5);
    try {
      localStorage.setItem(this.klicZebricku, JSON.stringify(seznam));
    } catch (e) {}
  },

  vykresliZebricek: function () {
    if (!this.hudTop5) { return; }
    var seznam = this.nactiZebricek();
    var radky = [];
    for (var i = 0; i < 5; i++) {
      if (i < seznam.length) {
        radky.push((i + 1) + '.  ' + seznam[i] + ' b.');
      } else {
        radky.push((i + 1) + '.  ---');
      }
    }
    this.hudTop5.setAttribute('value', radky.join('\n'));
  },

  restartujHru: function () {
    if (!this.konecHry && this.skore > 0) {
      this.ulozSkoreDoZebricku(this.skore);
      this.vykresliZebricek();
    }

    this.skore = 0;
    this.stabilita = 100;
    this.kombo = 1;
    this.komboSeria = 0;
    this.vlna = 1;
    this.casVeVlne = 0;
    this.ddosAktivni = false;
    this.zpomaleniCasuDo = 0;
    this.konecHry = false;

    if (this.zpravaTimer) {
      clearTimeout(this.zpravaTimer);
      this.zpravaTimer = null;
    }

    if (this.tlacitkoRestart) {
      this.tlacitkoRestart.setAttribute('color', '#00d2ff');
    }
    if (this.restartText) {
      this.restartText.setAttribute('color', '#00d2ff');
    }

    this.aktualizujBarvyProstredi();
    this.obnovVychoziZpravu();
    this.aktualizujUI();
    this.el.emit('restart-hry');
  }
});

// 4. Generátor objektů podle aktuální vlny a fáze DDoS roje
AFRAME.registerComponent('packet-spawner', {
  schema: {
    zStart: { default: -12 }
  },

  init: function () {
    var self = this;
    this.casOdSpawnu = 500;
    this.pocetSpawnu = 0;
    this.gameManager = this.el.components['game-manager'];

    this.el.addEventListener('konec-hry', function () {
      self.vymazVsechnyObjekty();
    });
    this.el.addEventListener('restart-hry', function () {
      self.vymazVsechnyObjekty();
      self.casOdSpawnu = 500;
      self.pocetSpawnu = 0;
    });
  },

  tick: function (t, dt) {
    if (!this.gameManager) {
      this.gameManager = this.el.components['game-manager'];
    }
    if (!this.gameManager || this.gameManager.konecHry) { return; }

    var vlna = this.gameManager.vlna;
    var ddos = this.gameManager.ddosAktivni;

    // Interval se zkracuje s vyšší vlnou a zrychlí během DDoS roje
    var interval = Math.max(480, 1300 - (vlna - 1) * 140);
    if (ddos) {
      interval = Math.max(360, interval * 0.55);
    }

    this.casOdSpawnu += dt;
    if (this.casOdSpawnu >= interval) {
      this.casOdSpawnu = 0;
      this.vytvorObjekt();
    }
  },

  vyberTypObjektu: function () {
    var vlna = this.gameManager.vlna;
    var ddos = this.gameManager.ddosAktivni;
    var r = Math.random();

    // Během DDoS roje na konci vlny letí převážně malware a trojani
    if (ddos) {
      if (r < 0.55) { return 'malware'; }
      if (r < 0.80) { return 'trojan'; }
      if (r < 0.92) { return 'data'; }
      return 'armored';
    }

    if (vlna === 1) {
      if (r < 0.45) { return 'malware'; }
      if (r < 0.80) { return 'data'; }
      if (r < 0.92) { return 'laser'; }
      return 'patch';
    }

    // Od 2. vlny se zapojují všechny druhy hrozeb a bonusů
    if (r < 0.30) { return 'malware'; }
    if (r < 0.52) { return 'data'; }
    if (r < 0.70) { return 'trojan'; }
    if (r < 0.83) { return 'armored'; }
    if (r < 0.93) { return 'laser'; }
    return 'patch';
  },

  vytvorObjekt: function () {
    this.pocetSpawnu += 1;
    var typ = this.vyberTypObjektu();
    var x = (Math.random() * 2.4) - 1.2;
    var y = 1.0 + Math.random() * 0.8;
    var z = this.data.zStart;
    var rychlost = Math.min(6.2, 3.1 + (this.gameManager.vlna - 1) * 0.35);

    var el;

    if (typ === 'malware') {
      // Běžný Malware (#ff2a55): Červená krychle 0.3 m
      el = document.createElement('a-box');
      el.setAttribute('width', 0.3);
      el.setAttribute('height', 0.3);
      el.setAttribute('depth', 0.3);
      el.setAttribute('material', { color: '#ff2a55', emissive: '#ff2a55', emissiveIntensity: 0.35 });
      el.setAttribute('dotyk', '');
      el.setAttribute('hand-interactor', { typ: 'malware', zivoty: 1 });

    } else if (typ === 'data') {
      // Bezpečná data (#00ff88): Zelená krychle 0.3 m
      el = document.createElement('a-box');
      el.setAttribute('width', 0.3);
      el.setAttribute('height', 0.3);
      el.setAttribute('depth', 0.3);
      el.setAttribute('material', { color: '#00ff88', emissive: '#00ff88', emissiveIntensity: 0.35 });
      el.setAttribute('dotyk', '');
      el.setAttribute('hand-interactor', { typ: 'data', zivoty: 1 });

    } else if (typ === 'trojan') {
      // Šifrovaný Trojan: Jehlan, startuje jako zelený a v z = -4 se přebarví na fialovo-červený (#a855f7)
      el = document.createElement('a-cone');
      el.setAttribute('radius-bottom', 0.21);
      el.setAttribute('radius-top', 0);
      el.setAttribute('height', 0.34);
      el.setAttribute('segments-radial', 4);
      el.setAttribute('material', { color: '#00ff88', emissive: '#00ff88', emissiveIntensity: 0.35 });
      el.setAttribute('dotyk', '');
      el.setAttribute('hand-interactor', { typ: 'trojan', zivoty: 1 });

    } else if (typ === 'armored') {
      // Obrněný Malware (#990022): Větší krychle 0.45 m vyžadující 2 zásahy nebo obě ruce
      el = document.createElement('a-box');
      el.setAttribute('width', 0.45);
      el.setAttribute('height', 0.45);
      el.setAttribute('depth', 0.45);
      el.setAttribute('material', { color: '#990022', emissive: '#660015', emissiveIntensity: 0.45 });
      el.setAttribute('dotyk', '');
      el.setAttribute('hand-interactor', { typ: 'armored', zivoty: 2 });

    } else if (typ === 'patch') {
      // Zlatý Patch (#ffd700): Vzácný osmistěn 0.25 m pro opravu serveru a zpomalení času
      el = document.createElement('a-octahedron');
      el.setAttribute('radius', 0.14);
      el.setAttribute('material', { color: '#ffd700', emissive: '#ffaa00', emissiveIntensity: 0.5 });
      el.setAttribute('dotyk', '');
      el.setAttribute('hand-interactor', { typ: 'patch', zivoty: 1 });

    } else {
      // Firewallová závora: Horizontální nebo vertikální červený laserový kvádr přes část tunelu
      var jeHoriz = Math.random() < 0.5;
      el = document.createElement('a-box');

      if (jeHoriz) {
        // Horizontální závora ve výšce hlavy (hráč musí podřepnout)
        x = 0;
        y = 1.32;
        el.setAttribute('width', 2.6);
        el.setAttribute('height', 0.14);
        el.setAttribute('depth', 0.14);
        el.dataset.orientace = 'horizontal';
      } else {
        // Vertikální závora v jednom ze 3 pruhů (hráč musí uhnout do strany)
        var pruhy = [-0.55, 0, 0.55];
        x = pruhy[Math.floor(Math.random() * pruhy.length)];
        y = 1.05;
        el.setAttribute('width', 0.24);
        el.setAttribute('height', 2.1);
        el.setAttribute('depth', 0.14);
        el.dataset.orientace = 'vertical';
      }

      el.setAttribute('material', {
        shader: 'flat',
        color: '#ff1133',
        opacity: 0.85,
        transparent: true
      });
    }

    el.classList.add('herni-objekt');
    if (typ === 'malware' || typ === 'trojan' || typ === 'armored') {
      el.classList.add('aktivni-virus');
    }

    el.setAttribute('position', { x: x, y: y, z: z });
    el.setAttribute('packet-mover', {
      typ: typ,
      rychlost: rychlost,
      cilZ: 2.5
    });

    this.el.sceneEl.appendChild(el);
  },

  vymazVsechnyObjekty: function () {
    var objekty = this.el.sceneEl.querySelectorAll('.herni-objekt');
    for (var i = 0; i < objekty.length; i++) {
      if (objekty[i].parentNode) {
        objekty[i].parentNode.removeChild(objekty[i]);
      }
    }
  }
});

// 5. Pohyb objektů, transformace Trojana v z = -4, kolize laserů s hlavou a průlet do serveru
AFRAME.registerComponent('packet-mover', {
  schema: {
    typ: { default: 'malware' },
    rychlost: { default: 3.2 },
    cilZ: { default: 2.5 }
  },

  init: function () {
    this.rotX = this.data.typ === 'laser' ? 0 : (Math.random() - 0.5) * 1.7;
    this.rotY = this.data.typ === 'laser' ? 0 : (Math.random() - 0.5) * 1.7;
    this.trojanOdhalen = false;
    this.zavoraZasahla = false;
    this.hlavaPozice = new THREE.Vector3();

    var hraEl = document.querySelector('#hra');
    this.gameManager = hraEl ? hraEl.components['game-manager'] : null;
    this.audioSynth = hraEl ? hraEl.components['audio-synth'] : null;
    this.vfxManager = hraEl ? hraEl.components['vfx-manager'] : null;
    this.kameraEl = document.querySelector('#kamera');
  },

  tick: function (t, dt) {
    if (this.el.dataset.vyhodnoceno === 'true') { return; }

    if (!this.gameManager) {
      var hraEl = document.querySelector('#hra');
      this.gameManager = hraEl ? hraEl.components['game-manager'] : null;
      this.audioSynth = hraEl ? hraEl.components['audio-synth'] : null;
      this.vfxManager = hraEl ? hraEl.components['vfx-manager'] : null;
    }
    if (!this.gameManager || this.gameManager.konecHry) {
      this.odstranObjekt();
      return;
    }

    var s = dt / 1000;
    var nasobicZpomaleni = this.gameManager.jeZpomalenyCas() ? 0.45 : 1.0;
    var pos = this.el.object3D.position;
    pos.z += this.data.rychlost * nasobicZpomaleni * s;

    if (this.data.typ !== 'laser') {
      this.el.object3D.rotation.x += this.rotX * nasobicZpomaleni * s;
      this.el.object3D.rotation.y += this.rotY * nasobicZpomaleni * s;
    }

    // Odhalení šifrovaného Trojana ve vzdálenosti z = -4
    if (this.data.typ === 'trojan' && !this.trojanOdhalen && pos.z >= -4) {
      this.trojanOdhalen = true;
      this.el.dataset.odhalen = 'true';
      this.el.setAttribute('material', {
        color: '#a855f7',
        emissive: '#ff2a55',
        emissiveIntensity: 0.6
      });
      this.el.object3D.scale.set(1.18, 1.18, 1.18);
      if (this.vfxManager) {
        this.vfxManager.vytvorExplozi(pos, '#a855f7');
      }
    }

    // Kontrola kolize Firewallové závory s hlavou hráče (#kamera)
    if (this.data.typ === 'laser' && !this.zavoraZasahla && this.kameraEl) {
      this.kameraEl.object3D.getWorldPosition(this.hlavaPozice);
      if (Math.abs(pos.z - this.hlavaPozice.z) < 0.22) {
        var zasah = false;
        if (this.el.dataset.orientace === 'horizontal') {
          // Závora ve výšce hlavy -> hráč musí podřepnout
          if (Math.abs(this.hlavaPozice.y - pos.y) < 0.20) {
            zasah = true;
          }
        } else {
          // Vertikální sloup -> hráč musí uhnout vlevo nebo vpravo
          if (Math.abs(this.hlavaPozice.x - pos.x) < 0.26) {
            zasah = true;
          }
        }

        if (zasah) {
          this.zavoraZasahla = true;
          this.gameManager.vynulujKombo();
          this.gameManager.upravStabilitu(-15);
          this.gameManager.zobrazZpravu('ZASAH LASEROVOU ZAVOROU! -15 % stability a ztrata komba!', '#ff2a55', 2200);
          if (this.audioSynth) { this.audioSynth.playAlarm(); }
        }
      }
    }

    // Průlet objektu za hráče do serverového jádra (z = 2.5)
    if (pos.z >= this.data.cilZ) {
      this.el.dataset.vyhodnoceno = 'true';

      if (this.data.typ === 'data') {
        this.gameManager.pridejBody(5, false);
        if (this.audioSynth) { this.audioSynth.playDataSuccess(); }
      } else if (this.data.typ === 'malware' || this.data.typ === 'trojan' || this.data.typ === 'armored') {
        this.gameManager.vynulujKombo();
        this.gameManager.upravStabilitu(-10);
        if (this.audioSynth) { this.audioSynth.playAlarm(); }
      }
      // Zlatý patch a laserová závora při průletu za hráče server nepoškodí
      this.odstranObjekt();
    }
  },

  odstranObjekt: function () {
    if (this.el.parentNode) {
      this.el.parentNode.removeChild(this.el);
    }
  }
});

// 6. Interakce rukou s objekty (zásahy, dvouruční úder na obrněný malware, sběr patche)
AFRAME.registerComponent('hand-interactor', {
  schema: {
    typ: { default: 'malware' }, // 'malware' | 'data' | 'trojan' | 'armored' | 'patch'
    zivoty: { default: 1 }
  },

  init: function () {
    var self = this;
    this.aktualniZivoty = this.data.zivoty;
    this.posledniZasahMs = 0;
    this.box = new THREE.Box3();
    this.bod = new THREE.Vector3();

    var zpracuj = function () {
      self.zpracujDotyk();
    };

    this.el.addEventListener('dotyk', zpracuj);
    this.el.addEventListener('click', zpracuj);
  },

  // Zjistí, zda se obrněného malwaru dotýkají obě ruce současně
  jsouObeRuceUObjektu: function () {
    var ruce = this.el.sceneEl.querySelectorAll('[hand-tracking-grab-controls]');
    var zasazeneRuce = 0;
    var spicky = [4, 9, 14, 19, 24];
    this.box.setFromObject(this.el.object3D).expandByScalar(0.045);

    for (var i = 0; i < ruce.length; i++) {
      var ovladani = ruce[i].components['hand-tracking-controls'];
      if (!ovladani || !ovladani.hasPoses) { continue; }
      var klouby = ovladani.jointPoses;
      for (var j = 0; j < spicky.length; j++) {
        var o = spicky[j] * 16 + 12;
        this.bod.set(klouby[o], klouby[o + 1], klouby[o + 2]);
        ruce[i].object3D.localToWorld(this.bod);
        if (this.box.distanceToPoint(this.bod) <= 0.03) {
          zasazeneRuce += 1;
          break;
        }
      }
    }
    return zasazeneRuce >= 2;
  },

  zpracujDotyk: function () {
    if (this.el.dataset.vyhodnoceno === 'true') { return; }

    var ted = performance.now();
    if (ted - this.posledniZasahMs < 180) { return; }
    this.posledniZasahMs = ted;

    var hraEl = document.querySelector('#hra');
    var gameManager = hraEl ? hraEl.components['game-manager'] : null;
    var audioSynth = hraEl ? hraEl.components['audio-synth'] : null;
    var vfxManager = hraEl ? hraEl.components['vfx-manager'] : null;

    if (!gameManager || gameManager.konecHry) { return; }

    var pos = this.el.object3D.position;

    // Zlatý Patch: +15 % stability a zpomalení času na 3 s
    if (this.data.typ === 'patch') {
      this.el.dataset.vyhodnoceno = 'true';
      gameManager.upravStabilitu(15);
      gameManager.aktivujZpomaleniCasu(3);
      if (audioSynth) { audioSynth.playSlowMo(); }
      if (vfxManager) { vfxManager.vytvorExplozi(pos, '#ffd700'); }
      this.odstran();
      return;
    }

    // Bezpečná data nebo ještě neodhalený (zelený) Trojan -> penalizace
    if (this.data.typ === 'data' || (this.data.typ === 'trojan' && this.el.dataset.odhalen !== 'true')) {
      this.el.dataset.vyhodnoceno = 'true';
      gameManager.vynulujKombo();
      gameManager.upravStabilitu(-10);
      gameManager.zobrazZpravu('CHYBA! Znicil jsi bezpecna data! -10 % stability', '#ff2a55', 2000);
      if (audioSynth) { audioSynth.playAlarm(); }
      if (vfxManager) { vfxManager.vytvorExplozi(pos, '#00ff88'); }
      this.odstran();
      return;
    }

    // Obrněný Malware: vyžaduje 2 dotyky nebo současný úder oběma rukama
    if (this.data.typ === 'armored') {
      var poskozeni = this.jsouObeRuceUObjektu() ? 2 : 1;
      this.aktualniZivoty -= poskozeni;

      if (this.aktualniZivoty > 0) {
        // Poškození pancíře: zmenšení a změna barvy
        this.el.object3D.scale.set(0.72, 0.72, 0.72);
        this.el.setAttribute('material', {
          color: '#ff5500',
          emissive: '#ff2a55',
          emissiveIntensity: 0.65
        });
        if (audioSynth) { audioSynth.playArmorHit(); }
        if (vfxManager) { vfxManager.vytvorExplozi(pos, '#ff5500'); }
        return;
      }

      // Druhý zásah nebo dvouruční úder -> zničení
      this.el.dataset.vyhodnoceno = 'true';
      gameManager.zvysKombo();
      gameManager.pridejBody(25, true);
      if (audioSynth) {
        audioSynth.playExplosion();
        audioSynth.playVirusDestroy();
      }
      if (vfxManager) { vfxManager.vytvorExplozi(pos, '#990022'); }
      this.odstran();
      return;
    }

    // Běžný Malware nebo odhalený Trojan
    this.el.dataset.vyhodnoceno = 'true';
    var barvaExploze = this.data.typ === 'trojan' ? '#a855f7' : '#ff2a55';
    gameManager.zvysKombo();
    gameManager.pridejBody(10, true);
    if (audioSynth) { audioSynth.playVirusDestroy(); }
    if (vfxManager) { vfxManager.vytvorExplozi(pos, barvaExploze); }
    this.odstran();
  },

  odstran: function () {
    if (this.el.parentNode) {
      this.el.parentNode.removeChild(this.el);
    }
  }
});

// 7. Gesto spojení obou rukou k sobě (< 0.15 m) při kombu x4 pro spuštění Tlakové vlny
AFRAME.registerComponent('rukavice-gesta', {
  init: function () {
    var self = this;
    this.levaRukaPos = new THREE.Vector3();
    this.pravaRukaPos = new THREE.Vector3();
    this.hlavaPos = new THREE.Vector3();
    this.posledniVlnaMs = 0;

    // Fallback pro testování na PC pomocí klávesy Mezerník
    window.addEventListener('keydown', function (e) {
      if (e.code === 'Space') {
        self.zkusSpustitTlakovouVlnu();
      }
    });
  },

  ziskejPoziciRuky: function (selektor, cilovyVektor) {
    var rukaEl = document.querySelector(selektor);
    if (!rukaEl) { return false; }
    var ovladani = rukaEl.components['hand-tracking-controls'];
    if (!ovladani || !ovladani.hasPoses) { return false; }

    // Kloub 9 = špička ukazováčku, kloub 0 = zápěstí -> průměr dá střed dlaně
    var klouby = ovladani.jointPoses;
    var wx = klouby[12], wy = klouby[13], wz = klouby[14];
    var ix = klouby[9 * 16 + 12], iy = klouby[9 * 16 + 13], iz = klouby[9 * 16 + 14];
    cilovyVektor.set((wx + ix) * 0.5, (wy + iy) * 0.5, (wz + iz) * 0.5);
    rukaEl.object3D.localToWorld(cilovyVektor);
    return true;
  },

  tick: function () {
    var gameManager = this.el.components['game-manager'];
    if (!gameManager || gameManager.konecHry || gameManager.kombo < 4) { return; }

    if (this.ziskejPoziciRuky('#leva-ruka', this.levaRukaPos) &&
        this.ziskejPoziciRuky('#prava-ruka', this.pravaRukaPos)) {
      var vzdalenost = this.levaRukaPos.distanceTo(this.pravaRukaPos);
      if (vzdalenost < 0.15) {
        this.zkusSpustitTlakovouVlnu();
      }
    }
  },

  zkusSpustitTlakovouVlnu: function () {
    var ted = performance.now();
    if (ted - this.posledniVlnaMs < 1000) { return; }

    var gameManager = this.el.components['game-manager'];
    var audioSynth = this.el.components['audio-synth'];
    var vfxManager = this.el.components['vfx-manager'];
    if (!gameManager || gameManager.konecHry || gameManager.kombo < 4) { return; }

    this.posledniVlnaMs = ted;

    // Zničí všechny aktivní viry v tunelu
    var viry = this.el.sceneEl.querySelectorAll('.aktivni-virus');
    var zniceno = 0;

    for (var i = 0; i < viry.length; i++) {
      var vir = viry[i];
      if (vir.dataset.vyhodnoceno === 'true') { continue; }
      vir.dataset.vyhodnoceno = 'true';
      zniceno += 1;

      if (vfxManager) {
        vfxManager.vytvorExplozi(vir.object3D.position, '#00f3ff');
      }
      if (vir.parentNode) {
        vir.parentNode.removeChild(vir);
      }
    }

    if (zniceno > 0) {
      gameManager.pridejBody(zniceno * 15, true);
    }

    // Spotřebuje nabití komba x4
    gameManager.vynulujKombo();
    gameManager.aktualizujUI();
    gameManager.zobrazZpravu('TLAKOVA VLNA! Zniceno viru: ' + zniceno + '!', '#00f3ff', 2500);

    var kameraEl = document.querySelector('#kamera');
    if (kameraEl && vfxManager) {
      kameraEl.object3D.getWorldPosition(this.hlavaPos);
      vfxManager.vytvorTlakovouVlnu(this.hlavaPos);
    }

    if (audioSynth) {
      audioSynth.playExplosion();
      if (zniceno > 0) {
        audioSynth.playVirusDestroy();
      }
    }
  }
});
