/*
 * Komponenty pro hru Kybernetický firewall.
 */

// Řídí stav hry, skóre, stabilitu serveru, aktualizaci HUD a restart.
AFRAME.registerComponent('game-manager', {
  init: function () {
    var self = this;
    this.skore = 0;
    this.stabilita = 100;
    this.konecHry = false;

    this.hudStav = document.querySelector('#hud-stav');
    this.hudZprava = document.querySelector('#hud-zprava');
    this.serverValec = document.querySelector('#server-valec');
    this.serverText = document.querySelector('#server-text');
    this.tlacitkoRestart = document.querySelector('#tlacitko-restart');
    this.restartText = document.querySelector('#restart-text');

    // Napojení restartovacího tlačítka naboku (reaguje na dotyk prstem, paprsek i myš)
    if (this.tlacitkoRestart) {
      this.tlacitkoRestart.addEventListener('dotyk', function () {
        self.restartujHru();
      });
    }

    this.aktualizujUI();
  },

  pridejBody: function (body) {
    if (this.konecHry) { return; }
    this.skore += body;
    this.aktualizujUI();
  },

  snizStabilitu: function (hodnota) {
    if (this.konecHry) { return; }
    this.stabilita = Math.max(0, this.stabilita - hodnota);

    if (this.stabilita <= 0) {
      this.konecHry = true;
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

  aktualizujUI: function () {
    if (this.hudStav) {
      this.hudStav.setAttribute('value', 'SKORE: ' + this.skore + '   |   STABILITA: ' + this.stabilita + ' %');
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

    if (this.hudZprava) {
      this.hudZprava.setAttribute('value', 'Nic cervene viry (+10), nech zelene pakety (+5)');
      this.hudZprava.setAttribute('color', '#8be9fd');
    }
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

// V pravidelných intervalech generuje červené (malware) a zelené (bezpečné) krychle v tunelu.
AFRAME.registerComponent('packet-spawner', {
  schema: {
    interval: { default: 1300 }, // ms mezi jednotlivými pakety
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

    this.casOdSpawnu += dt;
    if (this.casOdSpawnu >= this.data.interval) {
      this.casOdSpawnu = 0;
      this.vytvorPaket();
    }
  },

  vytvorPaket: function () {
    var jeMalware = Math.random() < 0.5;
    var typ = jeMalware ? 'malware' : 'data';
    var barva = jeMalware ? '#ff2a55' : '#00ff88';

    // Náhodné souřadnice v rozměrech tunelu: x (-1.2 až 1.2), y (1.0 až 1.8), z = -12
    var x = (Math.random() * 2.4) - 1.2;
    var y = 1.0 + Math.random() * 0.8;
    var z = this.data.zStart;

    var krychle = document.createElement('a-box');
    krychle.classList.add('paket');
    krychle.setAttribute('position', { x: x, y: y, z: z });
    krychle.setAttribute('width', 0.3);
    krychle.setAttribute('height', 0.3);
    krychle.setAttribute('depth', 0.3);
    krychle.setAttribute('material', {
      color: barva,
      emissive: barva,
      emissiveIntensity: 0.35
    });

    // Atribut dotyk zajistí detekci prstu i kliknutí paprskem / myší
    krychle.setAttribute('dotyk', '');
    krychle.setAttribute('packet-mover', { typ: typ });
    krychle.setAttribute('hand-interactor', { typ: typ });

    this.el.sceneEl.appendChild(krychle);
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

// Pohybuje krychlemi směrem k serveru (z = 2.5) a vyhodnocuje jejich průlet za hráče.
AFRAME.registerComponent('packet-mover', {
  schema: {
    typ: { default: 'malware' }, // 'malware' | 'data'
    rychlost: { default: 3.2 },  // m/s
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
      this.odstranKrychli();
      return;
    }

    var deltaSekundy = dt / 1000;
    var pos = this.el.object3D.position;
    pos.z += this.data.rychlost * deltaSekundy;

    this.el.object3D.rotation.x += this.rotX * deltaSekundy;
    this.el.object3D.rotation.y += this.rotY * deltaSekundy;

    // Vyhodnocení průletu do serveru za hráčem
    if (pos.z >= this.data.cilZ) {
      this.el.dataset.vyhodnoceno = 'true';
      if (this.data.typ === 'data') {
        this.gameManager.pridejBody(5);
      } else {
        this.gameManager.snizStabilitu(10);
      }
      this.odstranKrychli();
    }
  },

  odstranKrychli: function () {
    if (this.el.parentNode) {
      this.el.parentNode.removeChild(this.el);
    }
  }
});

// Detekuje dotyk prstem nebo namíření a štípnutí na krychli a vyhodnotí zásah či penalizaci.
AFRAME.registerComponent('hand-interactor', {
  schema: {
    typ: { default: 'malware' } // 'malware' | 'data'
  },

  init: function () {
    var self = this;
    var zpracuj = function () {
      self.zpracujZasah();
    };

    // 'dotyk' reaguje na dotek prstem ve VR (i klik myší na PC), 'click' na paprsek + štípnutí ve VR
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
      } else {
        gameManager.snizStabilitu(10);
      }
    }

    if (this.el.parentNode) {
      this.el.parentNode.removeChild(this.el);
    }
  }
});
