/*
 * Komponenty pro hru Kybernetický firewall.
 */

var NASTAVENI_RYCHLOSTI = {
  pomala:  { nazev: 'POMALA',  rychlost: 2.2, interval: 1550 },
  stredni: { nazev: 'STREDNI', rychlost: 3.2, interval: 1250 },
  rychla:  { nazev: 'RYCHLA',  rychlost: 4.6, interval: 950 }
};

// Řídí stav hry, skóre, stabilitu serveru, herní mód, rychlost a ovládací pult.
AFRAME.registerComponent('game-manager', {
  init: function () {
    var self = this;
    this.skore = 0;
    this.stabilita = 100;
    this.konecHry = false;
    this.mod = 'zakladni';          // 'zakladni' | 'pokrocily'
    this.urovenRychlosti = 'stredni'; // 'pomala' | 'stredni' | 'rychla'
    this.docasnaZpravaTimer = null;

    // HUD a server
    this.hudStav = document.querySelector('#hud-stav');
    this.hudZprava = document.querySelector('#hud-zprava');
    this.serverValec = document.querySelector('#server-valec');
    this.serverText = document.querySelector('#server-text');
    this.pultInfo = document.querySelector('#pult-info');

    // Tlačítka ovládacího pultu
    this.btnModZakladni = document.querySelector('#btn-mod-zakladni');
    this.btnModPokrocily = document.querySelector('#btn-mod-pokrocily');
    this.btnRychlostPomala = document.querySelector('#btn-rychlost-pomala');
    this.btnRychlostStredni = document.querySelector('#btn-rychlost-stredni');
    this.btnRychlostRychla = document.querySelector('#btn-rychlost-rychla');
    this.tlacitkoRestart = document.querySelector('#tlacitko-restart');
    this.restartText = document.querySelector('#restart-text');

    // Události pro změnu herního módu
    if (this.btnModZakladni) {
      this.btnModZakladni.addEventListener('dotyk', function () {
        self.nastavMod('zakladni');
      });
    }
    if (this.btnModPokrocily) {
      this.btnModPokrocily.addEventListener('dotyk', function () {
        self.nastavMod('pokrocily');
      });
    }

    // Události pro změnu rychlosti
    if (this.btnRychlostPomala) {
      this.btnRychlostPomala.addEventListener('dotyk', function () {
        self.nastavRychlost('pomala');
      });
    }
    if (this.btnRychlostStredni) {
      this.btnRychlostStredni.addEventListener('dotyk', function () {
        self.nastavRychlost('stredni');
      });
    }
    if (this.btnRychlostRychla) {
      this.btnRychlostRychla.addEventListener('dotyk', function () {
        self.nastavRychlost('rychla');
      });
    }

    // Událost pro restart
    if (this.tlacitkoRestart) {
      this.tlacitkoRestart.addEventListener('dotyk', function () {
        self.restartujHru();
      });
    }

    this.aktualizujTlacitkaPultu();
    this.aktualizujUI();
  },

  ziskejRychlostPaketu: function () {
    return NASTAVENI_RYCHLOSTI[this.urovenRychlosti].rychlost;
  },

  ziskejIntervalSpawnu: function () {
    return NASTAVENI_RYCHLOSTI[this.urovenRychlosti].interval;
  },

  nastavMod: function (novyMod) {
    if (this.mod === novyMod && !this.konecHry) { return; }
    this.mod = novyMod;
    this.aktualizujTlacitkaPultu();
    this.restartujHru();
  },

  nastavRychlost: function (novaRychlost) {
    this.urovenRychlosti = novaRychlost;
    this.aktualizujTlacitkaPultu();
    this.aktualizujUI();
  },

  aktualizujTlacitkaPultu: function () {
    var aktivniBarva = '#00f3ff';
    var neaktivniBarva = '#1e325c';

    if (this.btnModZakladni) {
      this.btnModZakladni.setAttribute('color', this.mod === 'zakladni' ? aktivniBarva : neaktivniBarva);
    }
    if (this.btnModPokrocily) {
      this.btnModPokrocily.setAttribute('color', this.mod === 'pokrocily' ? '#ff8800' : neaktivniBarva);
    }
    if (this.btnRychlostPomala) {
      this.btnRychlostPomala.setAttribute('color', this.urovenRychlosti === 'pomala' ? aktivniBarva : neaktivniBarva);
    }
    if (this.btnRychlostStredni) {
      this.btnRychlostStredni.setAttribute('color', this.urovenRychlosti === 'stredni' ? aktivniBarva : neaktivniBarva);
    }
    if (this.btnRychlostRychla) {
      this.btnRychlostRychla.setAttribute('color', this.urovenRychlosti === 'rychla' ? aktivniBarva : neaktivniBarva);
    }
  },

  pridejBody: function (body) {
    if (this.konecHry) { return; }
    this.skore += body;
    this.aktualizujUI();
  },

  odeberPolovinuBodu: function () {
    if (this.konecHry) { return; }
    this.skore = Math.floor(this.skore / 2);
    this.zobrazDocasnouZpravu('BOMBA! Prisel jsi o polovinu bodu!', '#ff00cc');
    this.aktualizujUI();
  },

  upravStabilitu: function (zmena) {
    if (this.konecHry) { return; }
    this.stabilita = Math.max(0, Math.min(100, this.stabilita + zmena));

    if (this.stabilita <= 0) {
      this.konecHry = true;
      if (this.docasnaZpravaTimer) {
        clearTimeout(this.docasnaZpravaTimer);
        this.docasnaZpravaTimer = null;
      }
      if (this.hudZprava) {
        this.hudZprava.setAttribute('value', 'KONEC HRY! Otoc se vpravo a stiskni RESTART');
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

  zobrazDocasnouZpravu: function (text, barva) {
    var self = this;
    if (!this.hudZprava || this.konecHry) { return; }

    this.hudZprava.setAttribute('value', text);
    this.hudZprava.setAttribute('color', barva);

    if (this.docasnaZpravaTimer) {
      clearTimeout(this.docasnaZpravaTimer);
    }
    this.docasnaZpravaTimer = setTimeout(function () {
      self.docasnaZpravaTimer = null;
      if (!self.konecHry) {
        self.obnovVychoziNapovedu();
      }
    }, 1800);
  },

  obnovVychoziNapovedu: function () {
    if (!this.hudZprava) { return; }
    if (this.mod === 'zakladni') {
      this.hudZprava.setAttribute('value', 'Cervena: znic (+10)   |   Zelena: nech proletet (+5)');
      this.hudZprava.setAttribute('color', '#8be9fd');
    } else {
      this.hudZprava.setAttribute('value', 'Cervena +10 | Oranz. +20 | Zlata +15/+10% | BOMBA -50% bodu');
      this.hudZprava.setAttribute('color', '#ffd700');
    }
  },

  aktualizujUI: function () {
    var nazevModu = this.mod === 'zakladni' ? 'ZAKLADNI' : 'NOVY MOD';
    var nazevRychlosti = NASTAVENI_RYCHLOSTI[this.urovenRychlosti].nazev;

    if (this.hudStav) {
      this.hudStav.setAttribute('value', 'SKORE: ' + this.skore + '  |  STABILITA: ' + this.stabilita + ' %  |  MOD: ' + nazevModu);
    }
    if (this.pultInfo) {
      this.pultInfo.setAttribute('value', 'OVLADANI SYSTEMU\nMOD: ' + nazevModu + '  |  RYCHLOST: ' + nazevRychlosti);
    }
    if (this.serverText) {
      this.serverText.setAttribute('value', 'SERVER CORE\nSTABILITA: ' + this.stabilita + ' %');
    }

    // Aktualizace výšky a barvy zářícího válce serverového jádra podle zbývající stability
    if (this.serverValec) {
      var pomer = Math.max(0.01, this.stabilita / 100);
      this.serverValec.object3D.scale.set(1, pomer, 1);
      this.serverValec.object3D.visible = this.stabilita > 0;

      var barva = '#00f3ff';
      if (this.stabilita <= 20) {
        barva = '#ff2a55';
      } else if (this.stabilita <= 50) {
        barva = '#ffaa00';
      }
      this.serverValec.setAttribute('material', 'color', barva);
    }
  },

  restartujHru: function () {
    this.skore = 0;
    this.stabilita = 100;
    this.konecHry = false;

    if (this.docasnaZpravaTimer) {
      clearTimeout(this.docasnaZpravaTimer);
      this.docasnaZpravaTimer = null;
    }

    this.obnovVychoziNapovedu();

    if (this.tlacitkoRestart) {
      this.tlacitkoRestart.setAttribute('color', '#00f3ff');
    }
    if (this.restartText) {
      this.restartText.setAttribute('color', '#00f3ff');
    }

    this.aktualizujUI();
    this.el.emit('restart-hry');
  }
});

// Generuje pakety podle zvoleného módu (základní vs. nový mód s bombou, ransomwarem a antivirem).
AFRAME.registerComponent('packet-spawner', {
  schema: {
    zStart: { default: -12 }
  },

  init: function () {
    var self = this;
    this.casOdSpawnu = 600;
    this.gameManager = this.el.components['game-manager'];

    this.el.addEventListener('konec-hry', function () {
      self.vymazVsechnyPakety();
    });
    this.el.addEventListener('restart-hry', function () {
      self.vymazVsechnyPakety();
      self.casOdSpawnu = 600;
    });
  },

  tick: function (t, dt) {
    if (!this.gameManager) {
      this.gameManager = this.el.components['game-manager'];
    }
    if (!this.gameManager || this.gameManager.konecHry) { return; }

    var aktualniInterval = this.gameManager.ziskejIntervalSpawnu();
    this.casOdSpawnu += dt;
    if (this.casOdSpawnu >= aktualniInterval) {
      this.casOdSpawnu = 0;
      this.vytvorPaket();
    }
  },

  vyberTypPaketu: function () {
    var r = Math.random();
    if (this.gameManager.mod === 'zakladni') {
      return r < 0.5 ? 'malware' : 'data';
    }

    // Nový mód: malware (30 %), data (25 %), oranžový ransomware (20 %), bomba (15 %), zlatý antivirus (10 %)
    if (r < 0.30) { return 'malware'; }
    if (r < 0.55) { return 'data'; }
    if (r < 0.75) { return 'ransomware'; }
    if (r < 0.90) { return 'bomba'; }
    return 'antivirus';
  },

  vytvorPaket: function () {
    var typ = this.vyberTypPaketu();
    var x = (Math.random() * 2.4) - 1.2;
    var y = 1.0 + Math.random() * 0.8;
    var z = this.data.zStart;

    var objekt;

    if (typ === 'malware') {
      // Červený virus (krychle)
      objekt = document.createElement('a-box');
      objekt.setAttribute('width', 0.3);
      objekt.setAttribute('height', 0.3);
      objekt.setAttribute('depth', 0.3);
      objekt.setAttribute('material', { color: '#ff2a55', emissive: '#ff2a55', emissiveIntensity: 0.35 });
    } else if (typ === 'data') {
      // Zelený bezpečný paket (krychle)
      objekt = document.createElement('a-box');
      objekt.setAttribute('width', 0.3);
      objekt.setAttribute('height', 0.3);
      objekt.setAttribute('depth', 0.3);
      objekt.setAttribute('material', { color: '#00ff88', emissive: '#00ff88', emissiveIntensity: 0.35 });
    } else if (typ === 'ransomware') {
      // Oranžový ransomware (osmistěn - silnější hrozba)
      objekt = document.createElement('a-octahedron');
      objekt.setAttribute('radius', 0.2);
      objekt.setAttribute('material', { color: '#ff8800', emissive: '#ff8800', emissiveIntensity: 0.45 });
    } else if (typ === 'bomba') {
      // Tmavá bomba s neonovým prstencem (koule)
      objekt = document.createElement('a-sphere');
      objekt.setAttribute('radius', 0.17);
      objekt.setAttribute('material', { color: '#141422', emissive: '#ff00cc', emissiveIntensity: 0.25 });

      var prstenec = document.createElement('a-torus');
      prstenec.setAttribute('radius', 0.21);
      prstenec.setAttribute('radius-tubular', 0.015);
      prstenec.setAttribute('material', { shader: 'flat', color: '#ff00cc' });
      objekt.appendChild(prstenec);
    } else {
      // Zlatý antivirus patch (dvanáctistěn - opraví stabilitu a přidá body)
      objekt = document.createElement('a-dodecahedron');
      objekt.setAttribute('radius', 0.18);
      objekt.setAttribute('material', { color: '#ffd700', emissive: '#ffaa00', emissiveIntensity: 0.45 });
    }

    objekt.classList.add('paket');
    objekt.setAttribute('position', { x: x, y: y, z: z });
    objekt.setAttribute('dotyk', '');
    objekt.setAttribute('packet-mover', { typ: typ });
    objekt.setAttribute('hand-interactor', { typ: typ });

    this.el.sceneEl.appendChild(objekt);
  },

  vymazVsechnyPakety: function () {
    var pakety = this.el.sceneEl.querySelectorAll('.paket');
    for (var i = 0; i < pakety.length; i++) {
      if (pakety[i].parentNode) {
        pakety[i].parentNode.removeChild(pakety[i]);
      }
    }
  }
});

// Pohybuje objekty směrem k serveru (z = 2.5) a vyhodnocuje jejich průlet za hráče.
AFRAME.registerComponent('packet-mover', {
  schema: {
    typ: { default: 'malware' }, // 'malware' | 'data' | 'ransomware' | 'bomba' | 'antivirus'
    cilZ: { default: 2.5 }
  },

  init: function () {
    this.rotX = (Math.random() - 0.5) * 1.6;
    this.rotY = (Math.random() - 0.5) * 1.6;
    var hraEl = document.querySelector('#hra');
    this.gameManager = hraEl ? hraEl.components['game-manager'] : null;
  },

  tick: function (t, dt) {
    if (this.el.dataset.vyhodnoceno === 'true') { return; }

    if (!this.gameManager) {
      var hraEl = document.querySelector('#hra');
      this.gameManager = hraEl ? hraEl.components['game-manager'] : null;
    }
    if (!this.gameManager || this.gameManager.konecHry) {
      this.odstranObjekt();
      return;
    }

    var deltaSekundy = dt / 1000;
    var rychlost = this.gameManager.ziskejRychlostPaketu();
    var pos = this.el.object3D.position;
    pos.z += rychlost * deltaSekundy;

    this.el.object3D.rotation.x += this.rotX * deltaSekundy;
    this.el.object3D.rotation.y += this.rotY * deltaSekundy;

    // Vyhodnocení průletu za hráče do serveru
    if (pos.z >= this.data.cilZ) {
      this.el.dataset.vyhodnoceno = 'true';
      if (this.data.typ === 'data') {
        this.gameManager.pridejBody(5);
      } else if (this.data.typ === 'malware') {
        this.gameManager.upravStabilitu(-10);
      } else if (this.data.typ === 'ransomware') {
        this.gameManager.upravStabilitu(-20);
        this.gameManager.zobrazDocasnouZpravu('RANSOMWARE PRONIKL DO SERVERU! (-20 % stability)', '#ff8800');
      }
      // Bomba a nesebraný antivirus při průletu za hráče neublíží
      this.odstranObjekt();
    }
  },

  odstranObjekt: function () {
    if (this.el.parentNode) {
      this.el.parentNode.removeChild(this.el);
    }
  }
});

// Detekuje dotyk prstem nebo namíření a štípnutí na objekt a vyhodnotí zásah či penalizaci.
AFRAME.registerComponent('hand-interactor', {
  schema: {
    typ: { default: 'malware' } // 'malware' | 'data' | 'ransomware' | 'bomba' | 'antivirus'
  },

  init: function () {
    var self = this;
    var zpracuj = function () {
      self.zpracujZasah();
    };

    this.el.addEventListener('dotyk', zpracuj);
    this.el.addEventListener('click', zpracuj);
  },

  zpracujZasah: function () {
    if (this.el.dataset.vyhodnoceno === 'true') { return; }
    this.el.dataset.vyhodnoceno = 'true';

    var hraEl = document.querySelector('#hra');
    var gameManager = hraEl ? hraEl.components['game-manager'] : null;

    if (gameManager && !gameManager.konecHry) {
      if (this.data.typ === 'malware') {
        gameManager.pridejBody(10);
      } else if (this.data.typ === 'ransomware') {
        gameManager.pridejBody(20);
        gameManager.zobrazDocasnouZpravu('RANSOMWARE ZNESKODNEN! (+20 bodu)', '#ff8800');
      } else if (this.data.typ === 'bomba') {
        gameManager.odeberPolovinuBodu();
      } else if (this.data.typ === 'antivirus') {
        gameManager.pridejBody(15);
        gameManager.upravStabilitu(10);
        gameManager.zobrazDocasnouZpravu('ANTIVIRUS PATCH! (+15 bodu, +10 % stability)', '#ffd700');
      } else if (this.data.typ === 'data') {
        gameManager.upravStabilitu(-10);
      }
    }

    if (this.el.parentNode) {
      this.el.parentNode.removeChild(this.el);
    }
  }
});
