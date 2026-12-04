import * as Phaser from "phaser";
import { CarteUI } from "./carte.js";
import { TachesUI, ajouterTache, terminerTache, estTacheTerminee } from "./taches.js";
import { DialogueUI } from "./dialogue.js";
import { ReglagesUI } from "./reglage.js";
import { InventaireUI, possedeObjet, retirerObjet } from "./inventaire.js";


var player;
var cursors;
var dialogueIndex = 0;
var dialoguesActuels = [];

/* ============================================================
 *  TEXTES
 * ============================================================ */
// NOUVEAU : réaction de Violette en voyant Victor, juste avant qu'il ne
// s'approche. Monologue solo -> perso: false.
var monologueDecouvreVictor = [
  { texte: "Violette : Oh... Victor ?", moi: "moi_triste", perso: false },
  { texte: "Violette : Qu'est-ce qu'il fait là ?", moi: "moi_colere", perso: false },
];

// NOUVEAU : le dialogue avec Victor, à 2 portraits (comme dans maison.js)
var dialogueVictor = [
  { texte: "Victor : Violette. Je passais dans le coin.", moi: "moi_triste", perso: "victor_hereuse" },
  { texte: "Violette : Dans le coin ? Tu habites à l'autre bout de la ville.", moi: "moi_colere", perso: "victor_hereuse" },
  {
    texte: "Victor : (sourire) J'avais besoin de marcher. Tiens, je t'ai pris un café. Tu n'as pas dû dormir beaucoup.",
    moi: "moi_colere",
    perso: "victor_hereue",
  },
  { texte: "Violette : Merci.", moi: "moi_triste", perso: "victor_hereuse" },
  { texte: "Victor : Tu avances ? Dans… ce que tu fais ?", moi: "moi_triste", perso: "victor_triste" },
  { texte: "Violette : Un peu.", moi: "moi_triste", perso: "victor_triste" },
  {
    texte: "Victor : Si tu veux que je t'accompagne, tu me le dis. Je ne veux pas que tu sois seule avec tout ça.",
    moi: "moi_triste",
    perso: "victor_triste",
  },
  { texte: "Violette : Je préfère y aller seule pour l'instant.", moi: "moi_colere", perso: "victor_colere" },
  {
    texte: "Victor : D'accord. (un temps) Dis à Marguerite que je ne lui en veux pas, pour l'autre fois.",
    moi: "moi_colere",
    perso: "victor_colere",
  },
  { texte: "Violette : Elle s'en remettra.", moi: "moi_colere", perso: "victor_colere" },
  { texte: "Victor : Appelle-moi. N'importe quand.", moi: "moi_triste", perso: "victor_hereuse" },
];

var introMonologue = [
  { texte: "Violette : Ah oui c'est vrai, il y a Martin qui est toujours là.", moi: "moi_triste", perso: false },
  { texte: "Violette : Peut-être qu'il a déjà vu quelque chose...", moi: "moi_triste", perso: false },
];

var dialogueMartin = [
  { texte: "Violette : Vous connaissiez Adrien ?", moi: "moi_heureuse", perso: "martin_heureuse" },
  { texte: "Martin : Tout le monde connaissait Adrien ici.", moi: "moi_heureuse", perso: "martin_heureuse" },
  { texte: "Violette : Je cherche à comprendre ce qui lui est arrivé.", moi: "moi_colere", perso: "martin_heureuse" },
  { texte: "Martin : Vous devriez peut-être demander à Grégoire.", moi: "moi_heureuse", perso: "martin_heureuse" },
  { texte: "Violette : Grégoire ?", moi: "moi_colere", perso: "martin_heureuse" },
  { texte: "Martin : Ils se disputaient beaucoup ces derniers temps.", moi: "moi_colere", perso: "martin_heureuse" },
  { texte: "Martin : Il y avait aussi Victor qui l'accompagnait.", moi: "moi_colere", perso: "martin_heureuse" },
  { texte: "Martin : Et puis Adrien se plaignait des freins de sa voiture, ces derniers temps.", moi: "moi_triste", perso: "martin_heureuse" },  
  { texte: "Martin : Il n'en avait parlé qu'à moi. Il avait honte de ne pas pouvoir les faire réparer.", moi: "moi_triste", perso: "martin_heureuse" },
  { texte: "Martin : Si la police a récupéré les vidéos de surveillance de l'immeuble, elles pourraient vous aider.", moi: "moi_heureuse", perso: "martin_heureuse" },
];

var dialogueMartinRepete = [
  { texte: "Martin : Je vous ai dit tout ce que je savais.", moi: "moi_heureuse", perso: "martin_heureuse" },
];

var monologueApresMartin = [
  { texte: "Violette : Je ne savais pas qu'Adrien avait des problèmes avec les freins de sa voiture.", moi: "moi_triste", perso: false },
  { texte: "Violette : Pourtant sa voiture a passé le contrôle technique il n'y a pas longtemps.", moi: "moi_colere", perso: false },
  { texte: "Violette : Si, dans le dossier, les policiers ont récupéré les vidéos de surveillance de l'immeuble, elles sont sur mon ordinateur.", moi: "moi_heureuse", perso: false },
  { texte: "Violette : Il faut que je rentre chez moi pour les regarder.", moi: "moi_heureuse", perso: false },
];
var jessyDebut = [
  { texte: "Jessy : Oh non... je ne retrouve plus mon ticket pour « Labyrinthe 8 » !" },
  { texte: "Jessy : Je crois l'avoir fait tomber dans l'entreprise, mais je ne sais pas où. Si tu le vois..." },
];
var jessyCherche = [{ texte: "Jessy : Tu as retrouvé mon ticket ? Je pense l'avoir perdu dans l'entreprise." }];
var jessyInventaire = [{ texte: "Jessy : Vérifie dans ton inventaire, je crois que tu l'as !" }];
var jessyMerci = [
  { texte: "Jessy : Merci ! C'était la seule séance disponible ce lundi à 13h, après il n'y en aura plus jamais." },
  { texte: "Jessy : Je suis tellement contente que tu l'aies retrouvé, merci !" },
];
var jessyFin = [{ texte: "Jessy : Merci encore pour le ticket !" }];
const CLE_INTRO = "intro_gendarmerie3_joue";
// NOUVEAU : Victor ne vient qu'une seule fois dans cette scène
const CLE_VICTOR = "victor_rue_rencontre_joue";

// ============================================================
//  VICTOR : sens de marche + parcours
// ============================================================
const VITESSE_VICTOR = 120; // pixels par seconde
// NOUVEAU : la frame de victor.png fait ~58 x 288 px (bien plus grande que le joueur,
// qui fait 40 x 60) -> on la réduit. Ajuste cette valeur pour sa taille à l'écran.
const ECHELLE_VICTOR = 0.8;

const DIRECTIONS_VICTOR = {
  gauche: { axe: "x", anim: "victor_gauche", idle: "victor_idle_gauche" },
  droite: { axe: "x", anim: "victor_droite", idle: "victor_idle_droite" },
  haut:   { axe: "y", anim: "victor_haut",   idle: "victor_idle_dos" },
  bas:    { axe: "y", anim: "victor_bas",    idle: "victor_idle_face" }, // "tout droit" = vers l'avant
};

export default class rue extends Phaser.Scene {
  constructor() {
    super({ key: "rue" });
  }

  preload() {}

  create() {
          this.reglagesUI = new ReglagesUI(this);

    this.monologue = null;
    // NOUVEAU : fige le joueur pendant toute la cinématique Victor (y compris
    // pendant les tweens de déplacement, entre deux monologues)
    this.victorCutscene = false;
    dialogueIndex = 0; // NOUVEAU : repart de zéro si on quitte la scène en plein dialogue

    this.dialogueUI = new DialogueUI(this, {
      moiParDefaut: "moi_heureuse",
      persoParDefaut: "perso_triste",
    });

    this.inventaireUI = new InventaireUI(this);

    const carteDuNiveau = this.add.tilemap("carte16");
    this.carteUI = new CarteUI(this);
    this.tachesUI = new TachesUI(this);

    // tuiles
    const tileset = carteDuNiveau.addTilesetImage("tilesetrue", "Phaser_tuilesdejeu16");
    carteDuNiveau.createLayer("sol", tileset);
    const route = carteDuNiveau.createLayer("route", tileset);
    const verdure = carteDuNiveau.createLayer("verdure", tileset);
    const surlesol = carteDuNiveau.createLayer("surlesol", tileset);
    const eau = carteDuNiveau.createLayer("eau", tileset);
    const pont = carteDuNiveau.createLayer("pont", tileset);
    const bordure = carteDuNiveau.createLayer("bordure", tileset);
    const batiment = carteDuNiveau.createLayer("batiment", tileset);
    const surbordure = carteDuNiveau.createLayer("surbordure", tileset);
    const audessus = carteDuNiveau.createLayer("audessus", tileset);

    /***************************
     *  OBJETS *
     ****************************/
    player = this.physics.add.sprite(350, 600, "img_perso");

    // NOUVEAU : Martin (remplace Shella). Si l'image "martin" n'est pas chargée,
    // on utilise provisoirement img_perso2 pour que la scène ne plante pas.
    const textureMartin = this.textures.exists("martin") ? "martin" : "img_perso2";
    this.martin = this.physics.add.staticSprite(700, 500, textureMartin);
     if (!this.anims.exists("martin_respire")) {
      this.anims.create({
        key: "martin_respire",
        frames: this.anims.generateFrameNumbers("martin", { start: 0, end: 3 }),
        frameRate: 4, // vitesse de la respiration (plus petit = plus lent)
        repeat: -1,
      });
    }
        this.martin.anims.play("martin_respire");
        this.martin.setScale(0.2); 

        this.jessy = this.physics.add.staticSprite(500, 560, "jessy"); // ajuste la position
if (!this.anims.exists("jessy_respire")) {
  this.anims.create({ key: "jessy_respire", frames: this.anims.generateFrameNumbers("jessy", { start: 0, end: 3 }), frameRate: 4, repeat: -1 });
}
this.jessy.anims.play("jessy_respire");
this.indiceJessy = this.add.text(this.jessy.x, this.jessy.y - 40, "E", {
  font: "bold 16px Arial", color: "#ffffff", backgroundColor: "#000000", padding: { x: 7, y: 3 },
}).setOrigin(0.5).setDepth(50).setVisible(false);


    /***************************
     *  COLLISIONS *
     ****************************/
    route.setCollisionByProperty({ estSolide: true });
    verdure.setCollisionByProperty({ estSolide: true });
    surlesol.setCollisionByProperty({ estSolide: true });
    eau.setCollisionByProperty({ estSolide: true });
    pont.setCollisionByProperty({ estSolide: true });
    bordure.setCollisionByProperty({ estSolide: true });
    batiment.setCollisionByProperty({ estSolide: true });
    surbordure.setCollisionByProperty({ estSolide: true });

    audessus.setDepth(40);

    this.physics.add.collider(player, route);
    this.physics.add.collider(player, verdure);
    this.physics.add.collider(player, surlesol);
    this.physics.add.collider(player, eau);
    this.physics.add.collider(player, pont);
    this.physics.add.collider(player, bordure);
    this.physics.add.collider(player, batiment);
    this.physics.add.collider(player, surbordure);

    player.setCollideWorldBounds(true);

    /***************************
     *  TOUCHE E
     ****************************/
    this.input.keyboard.on("keydown-E", () => {
            if (this.dialogueUI.visible && this.dialogueUI.completerSiEnCours()) return;

      // un monologue en cours est prioritaire sur tout -> CORRIGÉ : ce test
      // doit passer AVANT le garde-fou "victorCutscene" (qui reste vrai
      // pendant toute la cinématique, y compris pendant les monologues).
      // Dans l'ancien ordre, "victorCutscene" coupait court avant même
      // d'atteindre ce test, donc E ne faisait jamais avancer le dialogue
      // "Oh... Victor ?" -> la scène semblait bloquée.
            if (this.monologue) {
        this.avancerMonologue();
        return;
      }

      // NOUVEAU : pendant les tweens de déplacement de Victor (où il n'y a
      // pas de monologue affiché), on ignore quand même E pour ne pas
      // déclencher Martin par accident.
      if (this.victorCutscene) return;

            if (Phaser.Math.Distance.Between(player.x, player.y, this.jessy.x, this.jessy.y) < 100) {
        this.parlerJessy();
        return;
      }

      const distanceMartin = Phaser.Math.Distance.Between(player.x, player.y, this.martin.x, this.martin.y);

      if (distanceMartin < 125) {
        if (dialogueIndex === 0) {
          dialoguesActuels = this.obtenirDialogueMartin();
        }

        if (dialogueIndex < dialoguesActuels.length) {
          this.dialogueUI.afficherLigne(dialoguesActuels[dialogueIndex]);
          dialogueIndex++;
          this.physics.pause();
        } else {
          this.dialogueUI.masquer();
          dialogueIndex = 0;
          this.physics.resume();
          this.apresDialogueMartin(); // NOUVEAU
        }
      }
    });

    
        this.indiceMartin= this.add.text(this.martin.x, this.martin.y - 40, "E", {
    font: "bold 16px Arial",
    color: "#ffffff",
    backgroundColor: "#000000",
    padding: { x: 7, y: 3 },
  })
  .setOrigin(0.5)
  .setDepth(50)
  .setVisible(false);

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

        // Animations de Victor
    creerAnim({ key: "victor_idle_gauche", frames: [{ key: "victor", frame: 5 }], frameRate: 1 });
    creerAnim({ key: "victor_gauche", frames: this.anims.generateFrameNumbers("victor", { start: 4, end: 7 }), frameRate: 8, repeat: -1 });
    creerAnim({ key: "victor_idle_droite", frames: [{ key: "victor", frame: 11 }], frameRate: 1 });
    creerAnim({ key: "victor_droite", frames: this.anims.generateFrameNumbers("victor", { start: 8, end: 11 }), frameRate: 8, repeat: -1 });
    creerAnim({ key: "victor_idle_dos", frames: [{ key: "victor", frame: 15 }], frameRate: 1 });
    creerAnim({ key: "victor_haut", frames: this.anims.generateFrameNumbers("victor", { start: 12, end: 15 }), frameRate: 8, repeat: -1 });
    creerAnim({ key: "victor_idle_face", frames: [{ key: "victor", frame: 12 }], frameRate: 0 });
    creerAnim({ key: "victor_bas", frames: this.anims.generateFrameNumbers("victor", { start: 0, end: 3 }), frameRate: 8, repeat: -1 });

    cursors = this.input.keyboard.createCursorKeys();

    this.physics.world.setBounds(0, 0, 1024, 1024);
    this.cameras.main.setBounds(0, 0, 1024, 1024);
    this.cameras.main.startFollow(player);

    // NOUVEAU : Victor n'apparaît qu'une seule fois, dès l'arrivée dans la
    // scène -> ensuite il ne revient plus jamais.
    const victorDejaRencontre = this.registry.get(CLE_VICTOR) || false;

    if (!victorDejaRencontre) {
      this.victor = this.physics.add.sprite(10, 700, "victor");

      this.victor.setScale(0.5);
      this.victor.anims.play("victor_idle_gauche"); // il regarde vers Violette

      this.victorCutscene = true;
      // (le reste ne change pas)     

      this.victorCutscene = true;

      // petit temps avant que Violette ne réagisse, pour laisser le joueur
      // remarquer Victor à l'écran
      this.time.delayedCall(500, () => {
        this.lancerMonologue(monologueDecouvreVictor, () => {
          this.victorSApproche();
        });
      });
    } else {
      this.victor = null;

      // MONOLOGUE D'INTRODUCTION (une seule fois) -> puis objectif "Parler à Martin"
      if (!this.registry.get(CLE_INTRO)) {
        this.lancerMonologue(introMonologue, () => {
          this.registry.set(CLE_INTRO, true);
          ajouterTache(this, "parler_martin", "Parler à Martin");
        });
      }
    }
  }

  // Victor marche jusqu'à Violette : d'abord vers la droite, puis tout droit (vers le bas)
  // (l'ancienne version en double de cette méthode a été supprimée)
  victorSApproche() {
    const parcours = [
      { direction: "droite", vers: player.x + 70 },
      { direction: "haut", vers: player.y },
    ];

    this.victorSuivreParcours(parcours, () => {
      this.victor.anims.play("victor_idle_gauche"); // face à Violette
      this.lancerMonologue(dialogueVictor, () => {
        this.victorSEnVa();
      });
    });
  }

  // Victor repart vers la droite en fondu
  victorSEnVa() {
    this.tweens.add({
      targets: this.victor,
      alpha: 0,
      delay: 500,
      duration: 1500,
    });

    this.victorSuivreParcours([{ direction: "droite", vers: this.victor.x + 300 }], () => {
      if (this.victor) {
        this.victor.destroy();
        this.victor = null;
      }
      this.registry.set(CLE_VICTOR, true);

      if (!this.registry.get(CLE_INTRO)) {
        this.lancerMonologue(introMonologue, () => {
          this.registry.set(CLE_INTRO, true);
          ajouterTache(this, "parler_martin", "Parler à Martin");
          this.victorCutscene = false;
        });
      } else {
        this.victorCutscene = false;
      }
    });
  }

  // Enchaîne les étapes d'un parcours, une par une
  victorSuivreParcours(etapes, onFin, i = 0) {
    if (i >= etapes.length) {
      if (onFin) onFin();
      return;
    }
    const etape = etapes[i];
    this.victorMarcher(etape.direction, etape.vers, () => {
      this.victorSuivreParcours(etapes, onFin, i + 1);
    });
  }

  // Une étape : marche dans une direction jusqu'à la coordonnée "cible"
  victorMarcher(direction, cible, onFin) {
    const d = DIRECTIONS_VICTOR[direction];
    const distance = Math.abs(cible - this.victor[d.axe]);

    this.victor.anims.play(d.anim, true);
    this.tweens.add({
      targets: this.victor,
      [d.axe]: cible,
      duration: (distance / VITESSE_VICTOR) * 1000,
      ease: "Linear",
      onComplete: () => {
        this.victor.anims.play(d.idle);
        if (onFin) onFin();
      },
    });
  }

  update() {
    if (this.scene.isPaused()) return;

    // pendant un monologue, ou pendant la cinématique Victor (tweens compris), le joueur est figé
    if (this.monologue || this.victorCutscene) {
      player.setVelocity(0, 0);
      player.anims.play("turn");
      return;
    }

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

        this.indiceMartin.setVisible(!!this.martin && Phaser.Math.Distance.Between(player.x, player.y, this.martin.x, this.martin.y) < 80);
       this.indiceJessy.setVisible(Phaser.Math.Distance.Between(player.x, player.y, this.jessy.x, this.jessy.y) < 80);
    
  }

  /* ============================================================
   *  OUTILS
   * ============================================================ */

  // Première fois : le grand dialogue. Ensuite : une courte réplique.
  obtenirDialogueMartin() {
    return estTacheTerminee(this, "parler_martin") ? dialogueMartinRepete : dialogueMartin;
  }

  // Appelé quand la conversation avec Martin se ferme
  apresDialogueMartin() {
    if (estTacheTerminee(this, "parler_martin")) return; // déjà fait : rien de plus

    ajouterTache(this, "parler_martin", "Parler à Martin"); // sécurité si elle n'existait pas
    terminerTache(this, "parler_martin");

    this.lancerMonologue(monologueApresMartin, () => {
      // Nouvel objectif : le joueur doit rentrer chez lui via la carte
      ajouterTache(this, "voir_videos", "Regarder les vidéos chez moi");
    });
  }

  parlerJessy() {
  if (this.registry.get("ticket_donne")) return this.lancerMonologue(jessyFin);
  if (!this.registry.get("quete_ticket_active")) {
    return this.lancerMonologue(jessyDebut, () => {
      this.registry.set("quete_ticket_active", true);
      ajouterTache(this, "chercher_ticket", "Chercher le ticket de Jessy (facultatif)");
    });
  }
  this.lancerMonologue(possedeObjet(this, "ticket") ? jessyInventaire : jessyCherche);
}

obtenirActionsObjet(cle) {
  if (cle !== "ticket" || this.registry.get("ticket_donne") || !this.registry.get("quete_ticket_active")) return [];
  if (Phaser.Math.Distance.Between(player.x, player.y, this.jessy.x, this.jessy.y) > 120) return [];
  return [{
    texte: "Donner le ticket",
    executer: () => {
      retirerObjet(this, "ticket");
      this.registry.set("ticket_donne", true);
      terminerTache(this, "chercher_ticket");
      this.lancerMonologue(jessyMerci);
    },
  }];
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