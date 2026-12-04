import * as Phaser from "phaser";
import { InventaireUI, ObjetRamassable, ajouterObjet, afficherMessage } from "./inventaire.js";
import { CarteUI } from "./carte.js";
import { TachesUI } from "./taches.js";
import { DialogueUI } from "./dialogue.js";
import { ReglagesUI } from "./reglage.js";


var player;
var cursors;

/* ============================================================
 *  CODE SECRET : chaque objet porte un chiffre
 * ============================================================ */
const NUM_PHOTO = 1;
const NUM_BRACELET = 4;
const NUM_BROSSE = 6;
const CODE_SECRET = `${NUM_PHOTO}${NUM_BRACELET}${NUM_BROSSE}`;

const INDICE_CODE =
  "Un mot est glissé entre les livres : « Dans l'ordre : ce qui se regarde, ce qui se porte, ce qui se coiffe. »";

/* ============================================================
 *  TEXTES
 * ============================================================ */
// NOUVEAU : Victor est présent à l'arrivée -> il accueille Violette, puis
// part chercher de quoi manger (laissant le champ libre pour l'exploration)
var dialogueVictorArrivee = [
  { texte: "Victor : Entre. Tu as l'air épuisée.", moi: "moi_triste", perso: "victor_triste" },
  { texte: "Violette : Merci de m'avoir proposé de venir.", moi: "moi_triste", perso: "victor_triste" },
  { texte: "Victor : Je descends chercher de quoi manger. Dix minutes. Fais comme chez toi.", moi: "moi_heureuse", perso: "victor_hereuse" },
];

var monologueBracelet = [
  { texte: "Violette : Wow... Ce bracelet, je le cherche depuis si longtemps !", moi: "moi_hereuse", perso: false },
  { texte: "Violette : Mais pourquoi est-il chez lui ?", moi: "moi_colere", perso: false },
];

var monologueBrosse = [
  { texte: "Violette : C'est bizarre... C'est ma brosse aussi.", moi: "moi_triste", perso: false },
];

// NOUVEAU : les 2 fins possibles de la scène, selon que la pièce secrète (la
// bibliothèque déplacée) a été découverte ou non pendant que Victor était sorti.
var finPieceTrouvee = [
  { texte: "Victor : Je t'avais dit de faire comme chez toi.", moi: "moi_colere", perso: "victor_colere" },
  { texte: "Violette (voix off) : Il n'a rien ajouté.", moi: "moi_triste", perso: false },
];

var finPieceNonTrouvee = [
  { texte: "Victor : Désolé, j'ai été long. Tu as trouvé ce que tu cherchais ?", moi: "moi_triste", perso: "victor_hereuse" },
  { texte: "Violette (voix off) : Je ne lui avais pas dit que je cherchais quelque chose.", moi: "moi_triste", perso: false },
];

// NOUVEAU : commune aux deux fins -> Violette sait qui est le coupable et
// part voir les gendarmes
var monologueDepartCommissariat = [
  { texte: "Violette : Ça y est. Je sais qui a fait ça. Il faut que j'aille voir les gendarmes.", moi: "moi_colere", perso: false },
];

// NOUVEAU : durée (en ms) avant que Victor ne revienne -> ajuste si besoin
const DUREE_ABSENCE_VICTOR = 400000;

/* ============================================================
 *  PAVÉ DE CODE (petite interface cliquable)
 * ============================================================ */
class CodeUI {
  constructor(scene, { indice, code, onReussite }) {
    this.scene = scene;
    this.code = code;
    this.onReussite = onReussite;
    this.saisie = "";
    this.bloque = false;

    const L = scene.cameras.main.width;
    const H = scene.cameras.main.height;
    const cx = L / 2;
    const cy = H / 2;

    this.conteneur = scene.add.container(0, 0).setScrollFactor(0).setDepth(3000).setVisible(false);

    const voile = scene.add.rectangle(cx, cy, L, H, 0x000000, 0.7).setScrollFactor(0).setInteractive();
    const panneau = scene.add
      .rectangle(cx, cy, 400, 480, 0x1c1c1e)
      .setStrokeStyle(2, 0xffffff, 0.3)
      .setScrollFactor(0);
    const titre = scene.add
      .text(cx, cy - 215, "Code à " + code.length + " chiffres", { font: "bold 18px Arial", color: "#ffffff" })
      .setOrigin(0.5)
      .setScrollFactor(0);
    const texteIndice = scene.add
      .text(cx, cy - 185, indice, {
        font: "italic 13px Arial",
        color: "#cccccc",
        align: "center",
        wordWrap: { width: 350 },
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0);
    this.affichage = scene.add
      .text(cx, cy - 95, "", { font: "bold 36px Arial", color: "#ffffff" })
      .setOrigin(0.5)
      .setScrollFactor(0);
    this.retour = scene.add
      .text(cx, cy + 195, "", { font: "14px Arial", color: "#ff6b6b" })
      .setOrigin(0.5)
      .setScrollFactor(0);

    this.conteneur.add([voile, panneau, titre, texteIndice, this.affichage, this.retour]);

    const touches = [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["⌫", "0", ""]];
    touches.forEach((ligne, r) =>
      ligne.forEach((t, c) => {
        if (!t) return;
        this.creerBouton(cx + (c - 1) * 80, cy - 40 + r * 54, t, 70, 44, () =>
          t === "⌫" ? this.effacer() : this.ajouter(t)
        );
      })
    );

    this.creerBouton(cx + 175, cy - 215, "✕", 34, 30, () => this.fermer());
    this.rafraichir();
  }

  creerBouton(x, y, label, l, h, action) {
    const fond = this.scene.add.rectangle(x, y, l, h, 0x3a3a3c).setScrollFactor(0).setInteractive({ useHandCursor: true });
    const txt = this.scene.add
      .text(x, y, label, { font: "bold 20px Arial", color: "#ffffff" })
      .setOrigin(0.5)
      .setScrollFactor(0);
    fond.on("pointerdown", action);
    fond.on("pointerover", () => fond.setFillStyle(0x5a5a5e));
    fond.on("pointerout", () => fond.setFillStyle(0x3a3a3c));
    this.conteneur.add([fond, txt]);
  }

  rafraichir() {
    this.affichage.setText(
      Array.from({ length: this.code.length }, (_, i) => this.saisie[i] || "_").join(" ")
    );
  }

  ajouter(chiffre) {
    if (this.bloque || this.saisie.length >= this.code.length) return;
    this.saisie += chiffre;
    this.retour.setText("");
    this.rafraichir();
    if (this.saisie.length === this.code.length) this.valider();
  }

  effacer() {
    if (this.bloque) return;
    this.saisie = this.saisie.slice(0, -1);
    this.rafraichir();
  }

  valider() {
    this.bloque = true;
    if (this.saisie === this.code) {
      this.retour.setColor("#4caf50").setText("Déclic... quelque chose a bougé.");
      this.scene.time.delayedCall(900, () => {
        this.bloque = false;
        this.fermer();
        this.retour.setColor("#ff6b6b");
        this.onReussite();
      });
    } else {
      this.retour.setColor("#ff6b6b").setText("Ce n'est pas le bon code.");
      this.scene.time.delayedCall(700, () => {
        this.saisie = "";
        this.bloque = false;
        this.rafraichir();
      });
    }
  }

  ouvrir() {
    this.saisie = "";
    this.retour.setText("");
    this.rafraichir();
    this.conteneur.setVisible(true);
  }

  fermer() {
    this.conteneur.setVisible(false);
  }

  get visible() {
    return this.conteneur.visible;
  }
}

/* ============================================================
 *  SCÈNE
 * ============================================================ */
export default class victor_maison extends Phaser.Scene {
  constructor() {
    super({ key: "victor_maison" });
  }

  preload() {}

  create() {
          this.reglagesUI = new ReglagesUI(this);

    this.monologue = null;
    this.porteOuverte = this.registry.get("victor_porte_ouverte") || false;
    // NOUVEAU : empêche de relancer deux fois la fin de scène
    this.finEnCours = false;

    const carteDuNiveau = this.add.tilemap("carte17");
    this.carteUI = new CarteUI(this);
    this.inventaireUI = new InventaireUI(this);

    this.dialogueUI = new DialogueUI(this, {
      moiParDefaut: "moi_heureuse",
      persoParDefaut: "perso_triste",
    });





const donneesCarte = this.cache.tilemap.get("carte17");

console.log("DONNÉES JSON :", donneesCarte);
console.log("CALQUES JSON :", donneesCarte.layers);
    const tileset = carteDuNiveau.addTilesetImage("tilesetmaisonvic", "Phaser_tuilesdejeu17");


carteDuNiveau.createLayer("fond", tileset);
carteDuNiveau.createLayer("sol", tileset);

const mur = carteDuNiveau.createLayer("mur", tileset);
const chaise = carteDuNiveau.createLayer("chaise", tileset);
const surlesol = carteDuNiveau.createLayer("surlesol", tileset);
const surlemur = carteDuNiveau.createLayer("surlemur", tileset);
const objet = carteDuNiveau.createLayer("objet", tileset);
const surobjet = carteDuNiveau.createLayer("surobjet", tileset);
const contourmur = carteDuNiveau.createLayer("contourmur", tileset);

    /***************************
     *  OBJETS DE LA PIÈCE *
     ****************************/
    // la porte secrète est créée AVANT la bibliothèque : elle est cachée dessous
    this.porteSecrete = this.physics.add.staticSprite(300, 500, "img_porte1");

    this.bibliotheque = this.add.image(this.porteOuverte ? 650 : 640, 150, "bibliotheque_victor").setScale(0.1);
    this.bureau = this.add.image(340, 350, "bureau_victor").setScale(0.2);

    // alias de texture pour la photo (évite le conflit de clé avec la lettre d'accueil)
    if (!this.textures.exists("photo_victor") && this.textures.exists("lettre")) {
      try {
        this.textures.addImage("photo_victor", this.textures.get("lettre").getSourceImage());
      } catch (e) {
        console.warn("Alias photo_victor non créé :", e);
      }
    }

    this.photo = this.registry.get("victor_photo_prise")
      ? null
      : new ObjetRamassable(
          this, 200, 500, "photo_victor", "Photo",
          `Une photo d'Adrien et Victor, souriants. Au dos, un chiffre est écrit au stylo : ${NUM_PHOTO}.`,
          {
            taille: 40,
            message: "Photo récupérée",
            perimetre: 60,
            onRamasse: () => this.registry.set("victor_photo_prise", true),
          }
        );

    this.bracelet = this.registry.get("victor_bracelet_pris")
      ? null
      : new ObjetRamassable(
          this, 240, 700, "bracelet", "Bracelet",
          `Un bracelet que Violette cherchait depuis longtemps. Pour une raison inconnue, un chiffre est gravé à l'intérieur : ${NUM_BRACELET}.`,
          {
            taille: 40,
            message: "Bracelet récupéré",
            perimetre: 60,
            onRamasse: () => {
              this.registry.set("victor_bracelet_pris", true);
              this.lancerMonologue(monologueBracelet);
            },
          }
        );

    // les "E" (photo et bracelet gèrent le leur)
    const creerIndice = (x, y) =>
      this.add
        .text(x, y, "E", {
          font: "bold 16px Arial",
          color: "#ffffff",
          backgroundColor: "#000000",
          padding: { x: 7, y: 3 },
        })
        .setOrigin(0.5)
        .setDepth(50)
        .setVisible(false);

    this.indiceBureau = creerIndice(this.bureau.x, this.bureau.y - 26);
    this.indiceBibliotheque = creerIndice(500, 200 - 40);
    this.indicePorte = creerIndice(this.porteSecrete.x, this.porteSecrete.y - 26);

    // pavé de code de la bibliothèque
    this.codeUI = new CodeUI(this, {
      indice: INDICE_CODE,
      code: CODE_SECRET,
      onReussite: () => this.ouvrirBibliotheque(),
    });

    /***************************
     *  JOUEUR + COLLISIONS *
     ****************************/
    player = this.physics.add.sprite(300, 650, "img_perso");



    mur.setCollisionByProperty({ estSolide: true });
    chaise.setCollisionByProperty({ estSolide: true });
    surlesol.setCollisionByProperty({ estSolide: true });
    surlemur.setCollisionByProperty({ estSolide: true });
    objet.setCollisionByProperty({ estSolide: true });
    surobjet.setCollisionByProperty({ estSolide: true });
    contourmur.setCollisionByProperty({ estSolide: true });

    this.physics.add.collider(player, mur);
    this.physics.add.collider(player, chaise);
    this.physics.add.collider(player, surlesol);
    this.physics.add.collider(player, surlemur);
    this.physics.add.collider(player, objet);
    this.physics.add.collider(player, surobjet);
    this.physics.add.collider(player, contourmur);

    player.setCollideWorldBounds(true);

    this.tachesUI = new TachesUI(this);

    /***************************
     *  ANIMATIONS *
     ****************************/
    const creerAnim = (config) => {
      if (!this.anims.exists(config.key)) this.anims.create(config);
    };
    creerAnim({ key: "left", frames: this.anims.generateFrameNumbers("img_perso", { start: 0, end: 3 }), frameRate: 10, repeat: -1 });
    creerAnim({ key: "turn", frames: [{ key: "img_perso", frame: 4 }], frameRate: 20 });
    creerAnim({ key: "right", frames: this.anims.generateFrameNumbers("img_perso", { start: 5, end: 8 }), frameRate: 10, repeat: -1 });
    creerAnim({ key: "haut", frames: this.anims.generateFrameNumbers("img_perso", { start: 12, end: 14 }), frameRate: 10, repeat: -1 });
    creerAnim({ key: "bas", frames: this.anims.generateFrameNumbers("img_perso", { start: 9, end: 11 }), frameRate: 10, repeat: -1 });

    cursors = this.input.keyboard.createCursorKeys();

    this.physics.world.setBounds(0, 0, 1024, 1024);
    this.cameras.main.setBounds(0, 0, 1024, 1024);
    this.cameras.main.startFollow(player);

    /***************************
     *  TOUCHE E
     ****************************/
    this.input.keyboard.on("keydown-E", () => {
            if (this.dialogueUI.visible && this.dialogueUI.completerSiEnCours()) return;

      if (this.codeUI.visible) return; // pavé ouvert

      if (this.monologue) {
        this.avancerMonologue();
        return;
      }

      // ramassage de la photo / du bracelet
      if (
        (this.photo && this.photo.tenterRamassage(player)) ||
        (this.bracelet && this.bracelet.tenterRamassage(player))
      ) {
        return;
      }

      const PERIMETRE = 70;
      const dist = (o) => Phaser.Math.Distance.Between(player.x, player.y, o.x, o.y);

      // la porte secrète (une fois la bibliothèque déplacée)
      if (this.porteOuverte && dist(this.porteSecrete) < PERIMETRE) {
        this.scene.start("victor_secret");
        return;
      }

      // le bureau -> la brosse à cheveux
      if (dist(this.bureau) < PERIMETRE) {
        if (!this.registry.get("victor_brosse_prise")) {
          this.prendreBrosse();
        } else {
          afficherMessage(this, "Il n'y a plus rien d'utile dans ce bureau.", 3000);
        }
        return;
      }

      // la bibliothèque -> le pavé de code
      if (!this.porteOuverte && dist(this.bibliotheque) < PERIMETRE) {
        this.codeUI.ouvrir();
        return;
      }
    });

    // NOUVEAU : Victor accueille Violette (une seule fois), puis part chercher
    // à manger -> le champ est libre pour l'exploration jusqu'à son retour.
    if (!this.registry.get("victor_maison_intro_joue")) {
      this.registry.set("victor_maison_intro_joue", true);
      this.fairearriverVictor();
    }
  }

  update() {
    if (this.codeUI.visible || this.monologue) {
      player.setVelocity(0, 0);
      player.anims.play("turn");
      this.indiceBureau.setVisible(false);
      this.indiceBibliotheque.setVisible(false);
      this.indicePorte.setVisible(false);
      return;
    }

    if (this.photo) this.photo.update(player);
    if (this.bracelet) this.bracelet.update(player);

    const dist = (o) => Phaser.Math.Distance.Between(player.x, player.y, o.x, o.y);
    this.indiceBureau.setVisible(!this.registry.get("victor_brosse_prise") && dist(this.bureau) < 70);
    this.indiceBibliotheque.setVisible(!this.porteOuverte && dist(this.bibliotheque) < 70);
    this.indicePorte.setVisible(this.porteOuverte && dist(this.porteSecrete) < 70);

    if (cursors.up.isDown) {
      player.setVelocityY(-160);
      player.anims.play("bas", true);
    } else if (cursors.down.isDown) {
      player.setVelocityY(160);
      player.anims.play("haut", true);
    } else {
      player.setVelocityY(0);
    }

    if (cursors.left.isDown) {
      player.setVelocityX(-160);
      player.anims.play("left", true);
    } else if (cursors.right.isDown) {
      player.setVelocityX(160);
      player.anims.play("right", true);
    } else {
      player.setVelocityX(0);
    }

    if (!cursors.up.isDown && !cursors.down.isDown && !cursors.left.isDown && !cursors.right.isDown) {
      player.anims.play("turn");
    }
  }

  /* ============================================================
   *  OUTILS
   * ============================================================ */
  prendreBrosse() {
    this.registry.set("victor_brosse_prise", true);
    ajouterObjet(
      this,
      "brosse",
      "Brosse à cheveux",
      `Une brosse à cheveux. Un chiffre est gravé sur le manche : ${NUM_BROSSE}.`
    );
    afficherMessage(this, "Brosse à cheveux récupérée", 4000);
    this.lancerMonologue(monologueBrosse);
  }

  // Code juste : la bibliothèque glisse et révèle la porte
  ouvrirBibliotheque() {
    this.porteOuverte = true;
    this.registry.set("victor_porte_ouverte", true);
    afficherMessage(this, "La bibliothèque a bougé : un passage est apparu.", 4000);

    this.tweens.add({
      targets: this.bibliotheque,
      x: this.bibliotheque.x + 120,
      duration: 800,
      ease: "Cubic.easeInOut",
    });
  }

  /* ============================================================
   *  NOUVEAU : ARRIVÉE DE VICTOR -> IL PART -> IL REVIENT (2 FINS)
   * ============================================================ */
  fairearriverVictor() {
    const textureVictor = this.textures.exists("victor") ? "victor" : "img_perso2";
    // NOUVEAU : position d'accueil -> ajuste selon l'entrée de l'appartement de Victor
    this.victor = this.physics.add.sprite(250, 620, textureVictor, 5);
    this.victor.setScale(0.8);

    this.lancerMonologue(dialogueVictorArrivee, () => {
      this.victorPart();
    });
  }

  victorPart() {
    if (!this.victor) {
      this.demarrerAbsenceVictor();
      return;
    }

    this.tweens.add({
      targets: this.victor,
      alpha: 0,
      duration: 600,
      onComplete: () => {
        if (this.victor) {
          this.victor.destroy();
          this.victor = null;
        }
        this.demarrerAbsenceVictor();
      },
    });
  }

  // Lance le minuteur de retour de Victor. Si le joueur part explorer la
  // pièce secrète entre-temps (scène "victor_secret"), ce minuteur est
  // automatiquement annulé par Phaser puisque la scène s'arrête.
  demarrerAbsenceVictor() {
    this.time.delayedCall(DUREE_ABSENCE_VICTOR, () => {
      this.victorRevient();
    });
  }

  // Victor revient : une des 2 fins selon que la pièce secrète (bibliothèque
  // déplacée) a été découverte ou non, puis Violette part voir les gendarmes.
  victorRevient() {
    if (this.finEnCours) return;
    this.finEnCours = true;

    const textureVictor = this.textures.exists("victor") ? "victor" : "img_perso2";
    this.victor = this.physics.add.sprite(450, 600, textureVictor);
    this.victor.setAlpha(0);

    this.tweens.add({
      targets: this.victor,
      alpha: 1,
      duration: 500,
      onComplete: () => {
        const finChoisie = this.porteOuverte ? finPieceTrouvee : finPieceNonTrouvee;

        this.lancerMonologue(finChoisie, () => {
          this.lancerMonologue(monologueDepartCommissariat, () => {
            this.partirAuCommissariat();
          });
        });
      },
    });
  }

  partirAuCommissariat() {
    this.cameras.main.once("camerafadeoutcomplete", () => {
      this.scene.start("gendarmerie2");
    });
    this.cameras.main.fadeOut(1500, 0, 0, 0);
  }

  lancerMonologue(lignes, onFin) {
    this.monologue = { lignes, index: 1, onFin };
    this.dialogueUI.afficherLigne(lignes[0]);
  }

  avancerMonologue() {
    const m = this.monologue;
    if (m.index < m.lignes.length) {
      this.dialogueUI.afficherLigne(m.lignes[m.index]);
      m.index++;
    } else {
      this.dialogueUI.masquer();
      this.monologue = null;
      if (m.onFin) m.onFin();
    }
  }
}