import * as Phaser from "phaser";
import { ReglagesUI } from "./reglage.js";

export default class menu extends Phaser.Scene {
    constructor() {
        super({ key: "menu" });
    }

  preload() {
this.load.image("menu_fond", "./assets/menu_fond.png");
this.load.image("menu", "./assets/fond2.png");

this.load.image("imageBoutonPlay", "./assets/jouer.png");
this.load.image("imageBoutonPlay2", "./assets/button_play.png");

this.load.image("menu_instruction", "./assets/instruction.png");

this.load.image("imageBoutonContinuer", "./assets/button_continuer.png");


this.load.image("fleche", "./assets/fleche.png");

this.load.spritesheet("img_perso", "./assets/dude.png", {
    frameWidth: 40,
    frameHeight: 60
});
this.load.image("Phaser_tuilesdejeu7", "./assets/sprite_police.png");
this.load.tilemapTiledJSON("carte7", "./assets/map_police.json");


this.load.image("Phaser_tuilesdejeu_autre", "./assets/sprite_maison.png");
this.load.tilemapTiledJSON("carte_autre", "./assets/maison.json");

// Dans menu.js, dans preload()
this.load.image("Phaser_tuilesdejeu1", "./assets/tileset_32.png");
this.load.tilemapTiledJSON("carte1", "./assets/Chambre_V2.json");



this.load.image("Phaser_tuilesdejeu13", "./assets/sprite_couloir.png");
this.load.tilemapTiledJSON("carte13", "./assets/couloir2.json");

this.load.image("Phaser_tuilesdejeu16", "./assets/tilesetrue.png");
this.load.tilemapTiledJSON("carte16", "./assets/rue.json");

this.load.image("Phaser_tuilesdejeu17", "./assets/tilesetmaisonvic.png");
this.load.tilemapTiledJSON("carte17", "./assets/maisonvictor.json");

this.load.image("Phaser_tuilesdejeu6", "./assets/tileset_couloir.png");
this.load.tilemapTiledJSON("carte6", "./assets/couloir.json");

this.load.image("Phaser_tuilesdejeu18", "./assets/tilesetcafouche.png");
this.load.tilemapTiledJSON("carte18", "./assets/cafouche.json");

this.load.image("Phaser_tuilesdejeu18", "./assets/tilesetrue.png");
this.load.tilemapTiledJSON("carte18", "./assets/rue.json");


this.load.image("Phaser_tuilesdejeu14", "./assets/sprite_travail.png");
this.load.tilemapTiledJSON("carte14", "./assets/travail.json");

this.load.image("Phaser_tuilesdejeu15", "./assets/tilesetpiecesecrete.png");
this.load.tilemapTiledJSON("carte15", "./assets/piecesecrete.json");

this.load.image("Phaser_tuilesdejeu4", "./assets/tileset_bureau.png");
this.load.tilemapTiledJSON("carte4", "./assets/bureau.json");

this.load.image("Phaser_tuilesdejeu8", "./assets/sprite_accueil.png");
this.load.tilemapTiledJSON("carte8", "./assets/map_accueil.json");

this.load.image("Phaser_tuilesdejeu9", "./assets/barthe.png");
this.load.tilemapTiledJSON("carte9", "./assets/cafethe.json");

this.load.image("telephone", "./assets/telephone.png");
this.load.image("telephone_violette", "./assets/telephone_violette.png");
this.load.image("telephone_fond", "./assets/telephone_fond.png");

this.load.image("moi_colere", "./assets/moi_colere.png");
this.load.image("moi_hereuse", "./assets/moi_hereuse.png");
this.load.image("moi_triste", "./assets/moi_triste.png");

this.load.image("marguerite_colere", "./assets/marguerite_colere.png");
this.load.image("marguerite_hereuse", "./assets/marguerite_hereuse.png");
this.load.image("marguerite_triste", "./assets/marguerite_triste.png");

this.load.image("victor_colere", "./assets/victor_colere.png");
this.load.image("victor_hereuse", "./assets/victor_hereuse.png");
this.load.image("victor_triste", "./assets/victor_triste.png");

this.load.image("cunegonde_hereuse", "./assets/cunegonde_hereuse.png");
this.load.image("cunegonde_triste", "./assets/cunegonde_triste.png");

this.load.image("jessica_colere", "./assets/jessica_colere.png");
this.load.image("jessica_hereuse", "./assets/jessica_hereuse.png");
this.load.image("jessica_triste", "./assets/jessica_triste.png");

this.load.image("gendarme_heureuse", "./assets/gendarme_heureuse.png");

this.load.image("barbar_hereuse", "./assets/barbar_hereux.png");
this.load.image("barbar_colere", "./assets/barbar_colere.png");

this.load.image("gregoire_hereuse", "./assets/gregoire_hereuse.png");
this.load.image("shella_hereuse", "./assets/shella_hereuse.png");

this.load.image("perso_colere", "./assets/perso_colere.webp");
this.load.image("perso_hereuse", "./assets/perso_hereuse.webp");
this.load.image("perso_triste", "./assets/perso_triste.webp");

this.load.image("ordinateur", "./assets/ordinateur.webp");
this.load.video("video_surveillance1", "assets/video_surveillance1.mp4");
this.load.video("video_surveillance2", "assets/video_surveillance2.mp4");
this.load.video("video_surveillance3", "assets/video_surveillance3.mp4");

this.load.image("bulle1", "./assets/bulle_1.png");
this.load.image("bulle2", "./assets/bulle_2.png");
this.load.image("bulle3", "./assets/bulle_3.png");
this.load.image("bulle4", "./assets/bulle_4.png");
this.load.image("bulle5", "./assets/bulle_5.png");

this.load.image("bulle6", "./assets/bulle_6.png");
this.load.image("bulle7", "./assets/bulle_7.png");
this.load.image("bulle8", "./assets/bulle_8.png");
this.load.image("bulle9", "./assets/bulle_9.png");
this.load.image("bulle10", "./assets/bulle_10.png");

this.load.image("fin_victor1", "./assets/fin_victor1.png");
this.load.image("fin_victor2", "./assets/fin_victor2.png");
this.load.image("fin_victor3", "./assets/fin_victor3.png");
this.load.image("fin_victor4", "./assets/fin_victor4.png");
this.load.image("fin_victor5", "./assets/fin_victor5.png");

this.load.image("bulle1_victor", "./assets/bulle1_victor.png");
this.load.image("bulle2_victor", "./assets/bulle2_victor.png");
this.load.image("bulle3_victor", "./assets/bulle3_victor.png");
this.load.image("bulle4_victor", "./assets/bulle4_victor.png");
this.load.image("bulle5_victor", "./assets/bulle5_victor.png");

this.load.image("bulle1_autre", "./assets/bulle1_autre.png");
this.load.image("bulle2_autre", "./assets/bulle2_autre.png");
this.load.image("bulle3_autre", "./assets/bulle3_autre.png");
this.load.image("bulle4_autre", "./assets/bulle4_autre.png");
this.load.image("bulle5_autre", "./assets/bulle5_autre.png");

this.load.image("billet_de_train", "./assets/billet_de_train.png");


this.load.image("reglage", "./assets/reglage.png"); // NOUVEAU : roue crantée des réglages
this.load.audio("bip", "assets/bip.mp3");

this.load.audio("gaps", "assets/gaps.mp3");
this.load.audio("orage", "assets/orage.mp3");
this.load.audio("marteau_justice", "assets/marteau_justice.mp3");
this.load.audio("brouha", "assets/brouha.mp3");








this.load.spritesheet("img_perso2", "./assets/dude.png", {
    frameWidth: 40,
    frameHeight: 35
});

this.load.image("img_porte1", "./assets/door1.png");
this.load.image("papier", "./assets/papier.webp");

// dans preload()
this.load.audio("musique_gendarmerie", "assets/musique.mp3");

this.load.image("sac_a_main", "./assets/sac.png");
this.load.image("carte2", "./assets/carte.png");

//scene cafe
 this.load.image("porte_balthazar", "./assets/porte_balthazar.png");

    this.load.spritesheet("chat", "./assets/chat.png", {
    frameWidth: 32,
    frameHeight: 48,
    });

this.load.spritesheet("pnj_fille", "./assets/pnj_fille.png", {
    frameWidth: 40,   // 640 / 4
    frameHeight: 70,
});

this.load.spritesheet("victor", "./assets/sprite_victor.png", {
    frameWidth: 92,   // 640 / 4
    frameHeight: 170,
});

this.load.spritesheet("shella2", "./assets/shella.png", {
    frameWidth: 58,   // 640 / 4
    frameHeight: 288,
});

this.load.spritesheet("gregoire", "./assets/gregoire.png", {
    frameWidth: 40,   // 640 / 4
    frameHeight: 70,
});

this.load.spritesheet("jessica", "./assets/jessica.png", {
    frameWidth: 40,   // 640 / 4
    frameHeight: 40,
});

this.load.spritesheet("jessy", "./assets/jessica.png", {
    frameWidth: 40,   // 640 / 4
    frameHeight: 40,
});

this.load.spritesheet("cunegonde", "./assets/cunegonde.png", {
    frameWidth: 40,   // 640 / 4
    frameHeight: 70,
});

this.load.spritesheet("barbar", "./assets/sprite_barbar.png", {
    frameWidth: 40,   // 640 / 4
    frameHeight: 250,
});

this.load.spritesheet("shella", "./assets/sprite_shella.png", {
    frameWidth: 40,   // 640 / 4
    frameHeight: 250,
});

this.load.spritesheet("martin", "./assets/sprite_martin.png", {
    frameWidth: 209,   // 640 / 4
    frameHeight: 298,
});



    // chargement tuiles de jeu


    this.load.image("Phaser_tuilesdejeu3", "./assets/tileset_bar.png");
    this.load.tilemapTiledJSON("carte3", "assets/bar.json");

    this.load.image("ticket", "./assets/ticket.png");
    this.load.image("shella2", "./assets/perso.png");

        this.load.image("coloc", "./assets/perso.png");
        this.load.image("bouton_credit", "./assets/credit.png");

    this.load.image("poubelle", "./assets/poubelle.webp");
    this.load.image("cle", "./assets/cle.png");
    this.load.image("lettre", "./assets/lettre.jpg");
    this.load.image("letrio", "./assets/lettre.jpg");
    this.load.image("note_adrien", "./assets/lettre.jpg");
        this.load.image("carnet_enigme_gregoire", "./assets/carnet_enigme_gregoire.png");


    this.load.image("suspicion_victor", "./assets/suspicion_victor.jpg");
    this.load.image("suspicion_marguerite", "./assets/suspicion_marguerite.jpg");
    this.load.image("suspicion_gregoire", "./assets/suspicion_gregoire.jpg");
    this.load.image("suspicion_jessica", "./assets/suspicion_jessica.jpg");

    this.load.image("bracelet", "./assets/bracelet.png");
    this.load.image("martin_heureuse", "./assets/martin_heureuse.png");

    this.load.image("bureau", "./assets/bureau.png");

        this.load.image("image_letrio", "./assets/image_letrio.jpg");


    



    this.load.image("sac", "./assets/inventaire.png");

    this.load.image("carte", "./assets/carte.png");   // l'icône
    this.load.image("map", "./assets/map.png");       // la grande carte
    this.load.image("perso", "./assets/perso.webp");   // la tête du personnage

    this.load.image("livre", "./assets/livre.png");   
    this.load.image("bibliotheque", "./assets/bibliotheque.png"); 
    this.load.image("bibliotheque_entreprise", "./assets/biblio_aura_orange.png"); 
    this.load.image("bibliotheque_victor", "./assets/bibliotheque_victor.png"); 
    this.load.image("bureau_victor", "./assets/bureau_victor.png"); 
    this.load.image("bureau_gregoire", "./assets/bureau_gregoire.png"); 

  }



  create() {
    // on place les éléments de fond
    var img = this.add.image(0, 0, "menu").setOrigin(0).setDepth(0);

    // NOUVEAU : la roue crantée des réglages (volume musique / bruitages)
    this.reglagesUI = new ReglagesUI(this);

    //on ajoute un bouton de clic, nommé bouton_play
    var bouton_play = this.add.image(500, 450, "imageBoutonPlay").setDepth(1);
    var bouton_play2 = this.add.image(200, 450, "bouton_credit").setDepth(1);
    bouton_play2.setScale(0.25);
    bouton_play.setScale(0.22);


    //=========================================================
    //on rend le bouton interratif
    bouton_play.setInteractive();
    //Cas ou la sourris clique sur le bouton play :
    // on lance le niveau 1
    bouton_play.on("pointerup", () => {
        this.scene.start("instruction");
        
      });

          //on rend le bouton interratif
    bouton_play2.setInteractive();
    //Cas ou la sourris clique sur le bouton play :
    // on lance le niveau 1
    bouton_play2.on("pointerup", () => {
        this.scene.start("credit");
        
      });
  }
}