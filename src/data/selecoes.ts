/** Seleções: nome, cores do uniforme, bandeira em camadas (`ui/Escudo.tsx` desenha) e quem costuma ser chamado. A força é estimativa nossa. */
import type { Arte, ClubeBase } from './clubes';
import type { Pais } from './europa';

export type Confederacao = 'CONMEBOL' | 'UEFA' | 'CAF' | 'AFC' | 'CONCACAF' | 'OFC';
export interface Selecao extends ClubeBase { pais: string; conf: Confederacao; bandeira: string; /** Quem chamar, por nome. Os outros estão em `elencos.ts`, na linha da seleção. */ nomes: string[]; /** De onde vêm os garotos quando os conhecidos param. */ base?: Pais }
export const BRASIL = 'sBRA';
const CONTINENTE: Record<Confederacao, string> = { CONMEBOL: 'América do Sul', UEFA: 'Europa', CAF: 'África', AFC: 'Ásia', CONCACAF: 'América do Norte', OFC: 'Oceania' };
type L = [nome: string, sigla: string, forca: number, c1: string, c2: string, arte: Arte, bandeira: string, nomes: string, base?: Pais];

const S: Record<Confederacao, L[]> = {
  CONMEBOL: [
    ['Brasil', 'BRA', 88, '#f7d51d', '#1f4fb5', 'liso', 'h:1a9447 l:f7d51d d:1f3f94', 'Alisson Becker;Ederson;Carlos Miguel;Marcelo Pitaluga;Marquinhos;Gabriel Magalhães;Éder Militão;Bremer;Danilo;Alex Sandro;Léo Pereira;Léo Ortiz;Renan Lodi;Guilherme Arana;Yan Couto;Emerson Royal;Fabrício Bruno;Luciano Juba;Jonathan Jesus;Pedro Lima;Bruno Guimarães;Casemiro;Lucas Paquetá;Andreas Pereira;Éderson;Gerson;Matheus Pereira;Joelinton;Maurício;Marcos Antônio;Raphinha;Vinícius Júnior;Rodrygo;Estêvão;Matheus Cunha;João Pedro;Endrick;Igor Thiago;Gabriel Jesus;Gabriel Martinelli;Antony;Richarlison;Vitor Roque;Pedro;Kaio Jorge;Samuel Lino;Rodrigo Muniz;Igor Paixão;David Neres;John Kennedy;Matheus Nascimento;Ângelo Gabriel;Deivid Washington;Ryan Francisco', 'BR'],
    ['Argentina', 'ARG', 91, '#7cc0ee', '#ffffff', 'listras', 'h:74acdf,ffffff,74acdf o:f6b40e', 'Emiliano Martínez;Cristian Romero;Lisandro Martínez;Nicolás Tagliafico;Nicolás Otamendi;Alexis Mac Allister;Enzo Fernández;Nico Paz;Thiago Almada;Lionel Messi;Lautaro Martínez;Julián Alvarez;Franco Mastantuono;Alejandro Garnacho;Gianluca Prestianni;Matías Soulé;Rodrigo De Paul;Paulo Dybala'],
    ['Uruguai', 'URU', 82, '#6cb6e6', '#17171b', 'liso', 'h:ffffff,2f5fc4,ffffff,2f5fc4,ffffff k:ffffff a:f6b40e', 'Ronald Araújo;Joaquín Piquerez;Guillermo Varela;Maximiliano Araújo;Federico Valverde;Nicolás de la Cruz;Rodrigo Zalazar;Lucas Torreira;Emiliano Martínez;Giorgian de Arrascaeta;Agustín Canobbio;Luciano Rodríguez'],
    ['Colômbia', 'COL', 83, '#f6d31b', '#1f3f94', 'liso', 'h:f6d31b,f6d31b,1f3f94,ce1126', 'Álvaro Montero;Daniel Muñoz;Davinson Sánchez;Jhon Arias;Jorge Carrascal;Luis Díaz;Luis Suárez;Jhon Durán;Luis Sinisterra;Cucho Hernández;Mateo Cassierra;Kevin Serna'],
    ['Equador', 'EQU', 81, '#f6d31b', '#24479c', 'metade', 'h:f6d31b,f6d31b,24479c,d3202e d:8a5a2b', 'Willian Pacho;Pervis Estupiñán;Ángelo Preciado;Moisés Caicedo;Gonzalo Plata;Enner Valencia;Anthony Valencia;Alan Minda'],
    ['Paraguai', 'PAR', 78, '#d3202e', '#ffffff', 'listras', 'h:d3202e,ffffff,24479c d:f6d31b', 'Orlando Gill;Gustavo Gómez;Fabián Balbuena;Mathías Villasanti;Damián Bobadilla;Ramón Sosa;Julio Enciso;Antonio Sanabria'],
    ['Venezuela', 'VEN', 73, '#7a1a33', '#f6d31b', 'liso', 'h:f6d31b,24479c,d3202e s:ffffff', 'Yeferson Soteldo;Jefferson Savarino'],
    ['Chile', 'CHI', 72, '#d3202e', '#24479c', 'liso', 'h:ffffff,d3202e k:24479c a:ffffff', 'Erick Pulgar;Brayan Cortés;Guillermo Maripán;Ben Brereton Díaz;Lucas Cepeda'],
    ['Peru', 'PER', 71, '#f6f6f6', '#d3202e', 'faixa', 'v:d3202e,ffffff,d3202e', 'Luis Advíncula;Piero Quispe;Alex Valera'],
    ['Bolívia', 'BOL', 68, '#0f8a4a', '#ffffff', 'liso', 'h:d3202e,f6d31b,0f8a4a', 'Carlos Lampe;Miguel Terceros'],
  ],
  UEFA: [
    ['Espanha', 'ESP', 93, '#c8142a', '#1c2f6b', 'liso', 'h:c8142a,f6c31b,f6c31b,c8142a', 'David Raya;Unai Simón;Joan Garcia;Pau Cubarsí;Dean Huijsen;Marc Cucurella;Alejandro Balde;Pedro Porro;Álvaro Carreras;Pedri;Rodri;Martín Zubimendi;Fabián Ruiz;Gavi;Dani Olmo;Lamine Yamal;Nico Williams;Mikel Oyarzabal;Ferran Torres;Samu Aghehowa', 'ESP'],
    ['França', 'FRA', 92, '#1c2f6b', '#ffffff', 'liso', 'v:1c3f94,ffffff,e1303f', 'Mike Maignan;William Saliba;Dayot Upamecano;Ibrahima Konaté;Jules Koundé;Théo Hernandez;Aurélien Tchouaméni;Eduardo Camavinga;Warren Zaïre-Emery;Rayan Cherki;Kylian Mbappé;Ousmane Dembélé;Michael Olise;Désiré Doué;Bradley Barcola;Hugo Ekitike;Marcus Thuram', 'FRA'],
    ['Inglaterra', 'ING', 91, '#f6f6f6', '#1c2f6b', 'liso', 'h:ffffff c:d3202e', 'Jordan Pickford;Dean Henderson;Marc Guéhi;Reece James;Trent Alexander-Arnold;Levi Colwill;Declan Rice;Jude Bellingham;Cole Palmer;Phil Foden;Eberechi Eze;Morgan Rogers;Kobbie Mainoo;Harry Kane;Bukayo Saka;Anthony Gordon;Marcus Rashford;Ollie Watkins', 'ING'],
    ['Portugal', 'POR', 89, '#c4162a', '#0f6b3c', 'liso', 'v:0f6b3c,0f6b3c,d3202e,d3202e,d3202e d:f6d31b', 'Diogo Costa;Rui Silva;Rúben Dias;Nuno Mendes;Gonçalo Inácio;António Silva;João Cancelo;Vitinha;João Neves;Bruno Fernandes;Bernardo Silva;Rúben Neves;Rafael Leão;Gonçalo Ramos;João Félix;Francisco Conceição;Francisco Trincão;Cristiano Ronaldo', 'POR'],
    ['Alemanha', 'ALE', 87, '#f6f6f6', '#17171b', 'cintos', 'h:17171b,d3202e,f6c31b', 'Marc-André ter Stegen;Noah Atubolu;Antonio Rüdiger;Jonathan Tah;Nico Schlotterbeck;David Raum;Joshua Kimmich;Florian Wirtz;Jamal Musiala;Felix Nmecha;Angelo Stiller;Kai Havertz;Nick Woltemade;Karim Adeyemi;Serge Gnabry;Deniz Undav', 'ALE'],
    ['Holanda', 'HOL', 87, '#f47a1f', '#ffffff', 'liso', 'h:c8202e,ffffff,24479c', 'Mark Flekken;Virgil van Dijk;Micky van de Ven;Jurriën Timber;Denzel Dumfries;Matthijs de Ligt;Frenkie de Jong;Ryan Gravenberch;Xavi Simons;Teun Koopmeiners;Cody Gakpo;Donyell Malen;Brian Brobbey;Justin Kluivert;Crysencio Summerville'],
    ['Itália', 'ITA', 84, '#1f5fc0', '#ffffff', 'liso', 'v:0f8a4a,ffffff,d3202e', 'Gianluigi Donnarumma;Alessandro Bastoni;Federico Dimarco;Gianluca Mancini;Giovanni Di Lorenzo;Federico Gatti;Nicolò Barella;Sandro Tonali;Davide Frattesi;Manuel Locatelli;Moise Kean;Gianluca Scamacca;Giacomo Raspadori;Federico Chiesa', 'ITA'],
    ['Bélgica', 'BEL', 84, '#c4162a', '#17171b', 'peito', 'v:17171b,f6c31b,d3202e', 'Thibaut Courtois;Koni De Winter;Arthur Theate;Kevin De Bruyne;Youri Tielemans;Hans Vanaken;Jérémy Doku;Charles De Ketelaere;Romelu Lukaku;Loïs Openda;Leandro Trossard'],
    ['Noruega', 'NOR', 83, '#c8202e', '#1c2f6b', 'liso', 'h:c8202e n:ffffff i:1c2f6b', 'Ørjan Nyland;Martin Ødegaard;Fredrik Aursnes;Erling Haaland;Alexander Sørloth;Antonio Nusa;Jens Petter Hauge'],
    ['Croácia', 'CRO', 82, '#f6f6f6', '#d3202e', 'listras', 'h:d3202e,ffffff,24479c d:d3202e', 'Joško Gvardiol;Josip Stanišić;Marin Pongračić;Luka Vušković;Luka Modrić;Mateo Kovačić;Mario Pašalić;Luka Sučić;Martin Baturina;Andrej Kramarić;Ante Budimir;Ivan Perišić'],
    ['Suíça', 'SUI', 81, '#d3202e', '#ffffff', 'liso', 'h:d3202e p:ffffff', 'Gregor Kobel;Manuel Akanji;Ricardo Rodriguez;Granit Xhaka;Rubén Vargas;Cedric Itten;Dan Ndoye;Denis Zakaria'],
    ['Turquia', 'TUR', 81, '#d3202e', '#ffffff', 'peito', 'h:d3202e m:ffffff', 'Merih Demiral;Hakan Çalhanoğlu;Arda Güler;Atakan Karazor;Kenan Yıldız;Kerem Aktürkoğlu;Can Uzun;Uğurcan Çakır'],
    ['Dinamarca', 'DIN', 80, '#c8202e', '#ffffff', 'liso', 'h:c8202e n:ffffff', 'Alexander Bah;Pierre-Emile Højbjerg;Victor Froholdt;Matt O’Riley;Mathias Jensen;Rasmus Højlund;Jonas Wind;Mika Biereth;Joachim Andersen'],
    ['Áustria', 'AUT', 79, '#d3202e', '#ffffff', 'liso', 'h:d3202e,ffffff,d3202e', 'Kevin Danso;David Alaba;Marcel Sabitzer;Christoph Baumgartner;Michael Gregoritsch;Konrad Laimer;Alexander Schlager'],
    ['Suécia', 'SUE', 79, '#f6d31b', '#1f5fc0', 'liso', 'h:1f5fc0 n:f6d31b', 'Victor Lindelöf;Gustaf Lagerbielke;Dejan Kulusevski;Alexander Isak;Viktor Gyökeres;Sebastian Nanasi;Anthony Elanga'],
    ['Sérvia', 'SER', 77, '#c4162a', '#ffffff', 'liso', 'h:c4162a,24479c,ffffff', 'Nikola Milenković;Strahinja Pavlović;Sergej Milinković-Savić;Vasilije Adžić;Dušan Vlahović;Predrag Rajković'],
    ['Polônia', 'POL', 77, '#f6f6f6', '#d3202e', 'liso', 'h:ffffff,d3202e', 'Jan Bednarek;Piotr Zieliński;Sebastian Szymański;Jakub Moder;Arkadiusz Milik;Jakub Kiwior;Łukasz Skorupski'],
    ['Ucrânia', 'UCR', 77, '#f6d31b', '#1f5fc0', 'liso', 'h:1f5fc0,f6d31b', 'Anatoliy Trubin;Artem Dovbyk'],
    ['Escócia', 'ESC', 76, '#1c2f6b', '#ffffff', 'liso', 'h:1f5fc0 x:ffffff', 'Andy Robertson;Aaron Hickey;Scott McTominay;John McGinn;Billy Gilmour;Lewis Ferguson;Ché Adams;Oliver Burke'],
    ['Tchéquia', 'TCH', 75, '#d3202e', '#24479c', 'metade', 'h:ffffff,d3202e t:24479c', 'Vladimír Coufal;Patrik Schick;Adam Hložek;Tomáš Souček;Pavel Šulc;Ladislav Krejčí;Matěj Kovář'],
    ['Bósnia', 'BIH', 74, '#1f4fb5', '#f6d31b', 'faixa', 'h:1f3f94 t:f6d31b', 'Sead Kolašinac;Ermedin Demirović;Edin Džeko;Tarik Muharemović'],
  ],
  CAF: [
    ['Marrocos', 'MAR', 85, '#c4162a', '#0f6b3c', 'liso', 'h:c4162a s:0f6b3c', 'Yassine Bounou;Achraf Hakimi;Nayef Aguerd;Bilal El Khannouss;Ismael Saibari;Brahim Díaz;Youssef En-Nesyri;Hamza Igamane;Abde Ezzalzouli'],
    ['Senegal', 'SEN', 82, '#f6f6f6', '#0f8a4a', 'peito', 'v:0f8a4a,f6d31b,d3202e s:0f8a4a', 'Édouard Mendy;Kalidou Koulibaly;Pape Gueye;Sadio Mané;Nicolas Jackson;Ismaïla Sarr;Idrissa Gueye;Iliman Ndiaye;Lamine Camara'],
    ['Nigéria', 'NIG', 80, '#0f8a4a', '#ffffff', 'liso', 'v:0f8a4a,ffffff,0f8a4a', 'Alex Iwobi;Victor Osimhen;Ademola Lookman;Moses Simon;Calvin Bassey'],
    ['Costa do Marfim', 'CMF', 79, '#f47a1f', '#ffffff', 'liso', 'v:f47a1f,ffffff,0f8a4a', 'Evan Ndicka;Franck Kessié;Ibrahim Sangaré;Seko Fofana;Nicolas Pépé;Martial Godo;Odilon Kossounou;Amad Diallo'],
    ['Egito', 'EGI', 79, '#c4162a', '#17171b', 'liso', 'h:d3202e,ffffff,17171b d:c9a227', 'Omar Marmoush;Mohamed Abdelmonem'],
    ['Argélia', 'ARL', 78, '#f4f4f4', '#0f8a4a', 'peito', 'v:0f8a4a,ffffff m:d3202e', 'Nabil Bentaleb;Ramy Bensebaini;Amine Gouiri;Mohamed Amoura;Ibrahim Maza;Luca Zidane'],
    ['Camarões', 'CAM', 75, '#0f8a4a', '#d3202e', 'liso', 'v:0f8a4a,d3202e,f6d31b s:f6d31b', 'Frank Anguissa;Bryan Mbeumo'],
    ['Gana', 'GAN', 75, '#f4f4f4', '#17171b', 'peito', 'h:d3202e,f6d31b,0f8a4a s:17171b', 'Mohammed Salisu;Antoine Semenyo;Iñaki Williams;Kamaldeen Sulemana;Mohammed Kudus;Jordan Ayew'],
    ['RD Congo', 'COD', 74, '#2f8fe0', '#d3202e', 'faixa', 'h:2f8fe0 f:d3202e a:f6d31b', 'Aaron Wan-Bissaka;Yoane Wissa;Lionel Mpasi'],
    ['Tunísia', 'TUN', 73, '#c4162a', '#ffffff', 'liso', 'h:d3202e d:ffffff e:d3202e', 'Montassar Talbi;Ellyes Skhiri;Hannibal Mejbri'],
    ['África do Sul', 'AFS', 72, '#f6d31b', '#0f6b3c', 'liso', 'h:d3202e,0f8a4a,24479c t:17171b', 'Ronwen Williams;Teboho Mokoena'],
    ['Cabo Verde', 'CPV', 71, '#1f4fb5', '#ffffff', 'liso', 'h:1f3f94,1f3f94,ffffff,d3202e,1f3f94 e:f6d31b', 'Logan Costa;Dailon Livramento', 'POR'],
  ],
  AFC: [
    ['Japão', 'JAP', 82, '#1c2f8a', '#ffffff', 'liso', 'h:ffffff d:c4162a', 'Takehiro Tomiyasu;Kō Itakura;Kaoru Mitoma;Takefusa Kubo;Daichi Kamada;Ritsu Dōan;Ayase Ueda;Takumi Minamino;Keito Nakamura;Keisuke Gotō;Zion Suzuki'],
    ['Coreia do Sul', 'COR', 78, '#d3202e', '#17171b', 'liso', 'h:ffffff y:d3202e,24479c', 'Kim Min-jae;Lee Kang-in;Hwang In-beom;Lee Jae-sung;Son Heung-min;Hwang Hee-chan;Oh Hyeon-gyu'],
    ['Irã', 'IRA', 76, '#f4f4f4', '#d3202e', 'peito', 'h:0f8a4a,ffffff,d3202e e:d3202e', ''],
    ['Austrália', 'AUS', 75, '#f6c31b', '#0f6b3c', 'liso', 'h:1c2f8a k:c4162a e:ffffff', 'Alessandro Circati;Nestory Irankunda;Mathew Ryan;Riley McGree'],
    ['Uzbequistão', 'UZB', 72, '#f4f4f4', '#2f8fe0', 'peito', 'h:2f9fd0,ffffff,0f8a4a', 'Abdukodir Khusanov'],
    ['Arábia Saudita', 'ARS', 72, '#0f7a48', '#ffffff', 'liso', 'h:0f7a48 r:ffffff', 'Salem Al-Dawsari;Firas Al-Buraikan;Saud Abdulhamid'],
    ['Iraque', 'IRQ', 70, '#0f8a4a', '#ffffff', 'liso', 'h:d3202e,ffffff,17171b e:0f8a4a', ''],
    ['Jordânia', 'JOR', 70, '#f4f4f4', '#c4162a', 'faixa', 'h:17171b,ffffff,0f8a4a t:d3202e', 'Musa Al-Taamari'],
    ['Catar', 'CAT', 69, '#7a1a33', '#ffffff', 'liso', 'v:ffffff,7a1a33,7a1a33', ''],
  ],
  CONCACAF: [
    ['México', 'MEX', 80, '#0f6b3c', '#ffffff', 'liso', 'v:0f6b3c,ffffff,c4162a e:8a5a2b', 'Santiago Giménez;Edson Álvarez;Johan Vásquez;Raúl Jiménez'],
    ['Estados Unidos', 'EUA', 80, '#f4f4f4', '#1c2f6b', 'cintos', 'h:c4162a,ffffff,c4162a,ffffff,c4162a k:1c2f6b a:ffffff', 'Alex Freeman;Sergiño Dest;Weston McKennie;Tyler Adams;Yunus Musah;Christian Pulisic;Gio Reyna;Folarin Balogun;Timothy Weah;Ricardo Pepi;Malik Tillman;Chris Richards', 'ING'],
    ['Canadá', 'CAN', 78, '#c4162a', '#ffffff', 'liso', 'v:c4162a,ffffff,c4162a e:c4162a', 'Alphonso Davies;Moïse Bombito;Tajon Buchanan;Jonathan David;Promise David;Jacen Russell-Rowe;Stephen Eustáquio;Ismaël Koné;Cyle Larin', 'ING'],
    ['Panamá', 'PAN', 73, '#c4162a', '#1c2f6b', 'liso', 'v:ffffff,c4162a a:24479c', ''],
    ['Costa Rica', 'CRC', 70, '#c4162a', '#1c2f6b', 'faixa', 'h:24479c,ffffff,c4162a,ffffff,24479c', 'Francisco Calvo;Brandon Aguilera'],
    ['Jamaica', 'JAM', 69, '#f6d31b', '#17171b', 'faixa', 'h:0f8a4a x:f6d31b', 'Ethan Pinnock;Demarai Gray', 'ING'],
    ['Haiti', 'HAI', 68, '#24479c', '#c4162a', 'metade', 'h:24479c,c4162a', 'Wilson Isidor', 'FRA'],
    ['Honduras', 'HON', 67, '#f4f4f4', '#2f8fe0', 'listras', 'h:2f8fe0,ffffff,2f8fe0 e:2f8fe0', ''],
    ['Curaçao', 'CUR', 66, '#1f4fb5', '#f6d31b', 'peito', 'h:1c2f8a,1c2f8a,1c2f8a,f6d31b,1c2f8a a:ffffff', ''],
  ],
  OFC: [['Nova Zelândia', 'NZL', 68, '#f4f4f4', '#17171b', 'liso', 'h:1c2f8a k:c4162a e:d3202e', 'Chris Wood;Max Crocombe;Liberato Cacace;Marko Stamenić;Sarpreet Singh', 'ING']],
};
export const SELECOES: readonly Selecao[] = (Object.keys(S) as Confederacao[]).flatMap((conf) => S[conf].map(([nome, sigla, forca, c1, c2, arte, bandeira, nomes, base]) => ({ id: `s${sigla}`, nome, sigla, cidade: '', pais: CONTINENTE[conf], conf, c1, c2, arte, forca, bandeira, nomes: nomes ? nomes.split(';') : [], ...(base ? { base } : {}) })));
const POR_ID = new Map(SELECOES.map((s) => [s.id, s]));
export const selecao = (id: string) => POR_ID.get(id);
/** Quantas de cada continente vão à Copa do Mundo, com 48 seleções. */
export const VAGAS_COPA: Record<Confederacao, number> = { CONMEBOL: 6, UEFA: 16, CAF: 10, AFC: 9, CONCACAF: 6, OFC: 1 };
