import * as Phaser from "phaser";
import { InventaireUI } from "./inventaire.js";
import { CarteUI } from "./carte.js";
import { TachesUI, ajouterTache, terminerTache, estTacheTerminee } from "./taches.js";
import { DialogueUI } from "./dialogue.js";
import { ReglagesUI } from "./reglage.js";


var player;
var cursors;
var dialogueIndex = 0;
var dialoguesActuels = [];

/* ============================================================
 *  TEXTES
 * ============================================================ */
var introMonologue = [
  { texte: "Violette : Mais oui ! Je devrais aller parler à Cunégonde, elle doit en savoir plus.", moi: "moi_heureuse", perso: false },
];

var dialogueCunegonde = [
  { texte: "Cunégonde : Je crois que vous vous trompez sur Grégoire.", moi: "moi_triste", perso: "cunegonde_hereuse" },
  { texte: "Violette : Pourquoi ?", moi: "moi_colere", perso: "cunegonde_triste" },
  { texte: "Cunégonde : Parce qu'il n'était pas avec Adrien ce soir-là.", moi: "moi_colere", perso: "cunegonde_hereuse" },
  { texte: "Violette : Comment le savez-vous ?", moi: "moi_colere", perso: "cunegonde_triste" },
  { texte: "Cunégonde : Parce qu'il était avec quelqu'un d'autre.", moi: "moi_triste", perso: "cunegonde_hereuse" },
  // dernière réplique : Violette pense à voix haute (portrait de Cunégonde caché)
  { texte: "Violette : Je ne comprends pas... Il faut que j'aille voir Grégoire pour mieux comprendre la situation.", moi: "moi_triste", perso: false },
];

var dialogueCunegondeRepete = [
  { texte: "Cunégonde : Allez donc voir Grégoire, ma petite. Moi, je n'ai rien dit !", moi: "moi_hereuse", perso: "cunegonde_hereuse" },
];

const CLE_INTRO = "intro_gendarmerie4_joue";

export default class couloir extends Phaser.Scene {
  constructor() {
    super({ key: "couloir" });
  }

  preload() {}

  create() {
          this.reglagesUI = new ReglagesUI(this);

    this.monologue = null;
    dialogueIndex = 0;

    this.dialogueUI = new DialogueUI(this, {
      moiParDefaut: "moi_hereuse",
      persoParDefaut: "cunegonde_hereuse",
    });

    this.inventaireUI = new InventaireUI(this);

    // À REMPLACER par la carte du couloir quand elle sera prête
    const carteDuNiveau = this.add.tilemap("carte6");
    this.carteUI = new CarteUI(this);
    this.tachesUI = new TachesUI(this);

    const tileset = carteDuNiveau.addTilesetImage("tileset_couloir", "Phaser_tuilesdejeu6");
    carteDuNiveau.createLayer("sol", tileset);
    const surlesol = carteDuNiveau.createLayer("surlesol", tileset);
    const mur = carteDuNiveau.createLayer("mur", tileset);
    const surlemur = carteDuNiveau.createLayer("surlemur", tileset);
    const objet = carteDuNiveau.createLayer("objet", tileset);
    const surobjet = carteDuNiveau.createLayer("surobjet", tileset);
    const fond = carteDuNiveau.createLayer("fond", tileset);
    const contourmur = carteDuNiveau.createLayer("contourmur", tileset);

    /***************************
     *  OBJETS *
     ****************************/
    player = this.physics.add.sprite(350, 400, "img_perso");

    // portes vers l'appartement (invisibles)
    this.porte_ville = this.physics.add.staticSprite(300, 570, "img_porte1").setAlpha(0);
    this.porte_ville1 = this.physics.add.staticSprite(350, 570, "img_porte1").setAlpha(0);
    this.porte_ville2 = this.physics.add.staticSprite(400, 570, "img_porte1").setAlpha(0);
    this.porte_ville3 = this.physics.add.staticSprite(450, 570, "img_porte1").setAlpha(0);

    // Cunégonde (image "cunegonde" si elle est chargée, sinon img_perso2 en attendant)
    const textureCunegonde = this.textures.exists("cunegonde") ? "cunegonde" : "cunegonde";
    this.cunegonde = this.physics.add.sprite(300, 500, "cunegonde");
    if (!this.anims.exists("cunegonde_respire")) {
      this.anims.create({
        key: "cunegonde_respire",
        frames: this.anims.generateFrameNumbers("cunegonde", { start: 0, end: 3 }),
        frameRate: 4, // vitesse de la respiration (plus petit = plus lent)
        repeat: -1,
      });
    }
    this.cunegonde.anims.play("cunegonde_respire");

    // le "E" au-dessus de Cunégonde
    this.indiceCunegonde = this.add
      .text(this.cunegonde.x, this.cunegonde.y - this.cunegonde.displayHeight / 2 - 12, "E", {
        font: "bold 16px Arial",
        color: "#ffffff",
        backgroundColor: "#000000",
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(50)
      .setVisible(false);

    /***************************
     *  COLLISIONS *
     ****************************/

    mur.setCollisionByProperty({ estSolide: true });
    surlemur.setCollisionByProperty({ estSolide: true });
    objet.setCollisionByProperty({ estSolide: true });
    surobjet.setCollisionByProperty({ estSolide: true });
    fond.setCollisionByProperty({ estSolide: true });
    contourmur.setCollisionByProperty({ estSolide: true });

    this.physics.add.collider(player, mur);
    this.physics.add.collider(player, surlemur);
    this.physics.add.collider(player, objet);
    this.physics.add.collider(player, surobjet);
    this.physics.add.collider(player, fond);
    this.physics.add.collider(player, contourmur);

    player.setCollideWorldBounds(true);

    /***************************
     *  TOUCHE E
     ****************************/
    this.input.keyboard.on("keydown-E", () => {
            if (this.dialogueUI.visible && this.dialogueUI.completerSiEnCours()) return;

      if (this.monologue) {
        this.avancerMonologue();
        return;
      }

      const dist = Phaser.Math.Distance.Between(player.x, player.y, this.cunegonde.x, this.cunegonde.y);

      if (dist < 125) {
        if (dialogueIndex === 0) {
          dialoguesActuels = this.obtenirDialogueCunegonde();
        }

        if (dialogueIndex < dialoguesActuels.length) {
          this.dialogueUI.afficherLigne(dialoguesActuels[dialogueIndex]);
          dialogueIndex++;
          this.physics.pause();
        } else {
          this.dialogueUI.masquer();
          dialogueIndex = 0;
          this.physics.resume();
          this.apresDialogueCunegonde();
        }
      }
    });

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

    // MONOLOGUE D'ARRIVÉE (une seule fois) -> objectif "Parler à Cunégonde"
    if (!this.registry.get(CLE_INTRO)) {
      this.lancerMonologue(introMonologue, () => {
        this.registry.set(CLE_INTRO, true);
        ajouterTache(this, "parler_cunegonde", "Parler à Cunégonde");
      });
    }
  }

  update() {
    if (this.scene.isPaused()) return;

    if (this.monologue) {
      player.setVelocity(0, 0);
      player.anims.play("turn");
      this.indiceCunegonde.setVisible(false);
      return;
    }

    const dist = Phaser.Math.Distance.Between(player.x, player.y, this.cunegonde.x, this.cunegonde.y);
    this.indiceCunegonde.setVisible(dist < 125 && !this.dialogueUI.visible);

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

  obtenirDialogueCunegonde() {
    return estTacheTerminee(this, "parler_cunegonde") ? dialogueCunegondeRepete : dialogueCunegonde;
  }

  // Fin de la conversation : on valide l'objectif, on lance le suivant et on part chez Grégoire
  apresDialogueCunegonde() {
    if (estTacheTerminee(this, "parler_cunegonde")) return;

    ajouterTache(this, "parler_cunegonde", "Parler à Cunégonde"); // sécurité
    terminerTache(this, "parler_cunegonde");
    ajouterTache(this, "parler_gregoire", "Parler à Grégoire");

    this.scene.start("entreprise_gregoire2");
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