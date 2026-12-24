/**
 * Primeira e segunda divisões de seis países, temporada 2026/27, e os outros clubes da Champions. Nome, cidade e cores; escudos são desenhos nossos.
 * Times B não entram, porque não podem subir: no lugar deles ficaram clubes que jogaram a segunda divisão há pouco.
 */
import type { Arte, ClubeBase } from './clubes';

export type Pais = 'BR' | 'ING' | 'ESP' | 'ITA' | 'ALE' | 'FRA' | 'POR';
export type PaisEuropeu = Exclude<Pais, 'BR'>;
export interface DadosPais {
  nome: string; /** Campeão ... */ gentilico: string; ligas: Partial<Record<'A' | 'B' | 'C', string>>; copa: string;
  /** Turno único, no máximo 19: país com 18 clubes joga 17. */ rodadas: number;
  /** Vagas na Champions. */ vagas: number;
  /** Quanto se paga, comparado ao Brasil. */ salario: number;
  /** Força para onde cada divisão tende. */ meio: { A: number; B: number };
}
export const PAISES: Record<Pais, DadosPais> = {
  BR: { nome: 'Brasil', gentilico: 'brasileiro', ligas: { A: 'Série A', B: 'Série B', C: 'Série C' }, copa: 'Copa do Brasil', rodadas: 19, vagas: 0, salario: 1, meio: { A: 74, B: 54 } },
  ING: { nome: 'Inglaterra', gentilico: 'inglês', ligas: { A: 'Campeonato Inglês', B: '2ª divisão inglesa' }, copa: 'Copa da Inglaterra', rodadas: 19, vagas: 5, salario: 1.6, meio: { A: 82, B: 60 } },
  ESP: { nome: 'Espanha', gentilico: 'espanhol', ligas: { A: 'Campeonato Espanhol', B: '2ª divisão espanhola' }, copa: 'Copa do Rei', rodadas: 19, vagas: 5, salario: 1.3, meio: { A: 79, B: 56 } },
  ITA: { nome: 'Itália', gentilico: 'italiano', ligas: { A: 'Campeonato Italiano', B: '2ª divisão italiana' }, copa: 'Copa da Itália', rodadas: 19, vagas: 4, salario: 1.3, meio: { A: 78, B: 56 } },
  ALE: { nome: 'Alemanha', gentilico: 'alemão', ligas: { A: 'Campeonato Alemão', B: '2ª divisão alemã' }, copa: 'Copa da Alemanha', rodadas: 17, vagas: 4, salario: 1.3, meio: { A: 78, B: 56 } },
  FRA: { nome: 'França', gentilico: 'francês', ligas: { A: 'Campeonato Francês', B: '2ª divisão francesa' }, copa: 'Copa da França', rodadas: 17, vagas: 3, salario: 1.2, meio: { A: 76, B: 54 } },
  POR: { nome: 'Portugal', gentilico: 'português', ligas: { A: 'Campeonato Português', B: '2ª divisão portuguesa' }, copa: 'Taça de Portugal', rodadas: 17, vagas: 2, salario: 1.05, meio: { A: 68, B: 51 } },
};
export const LISTA_PAISES = Object.keys(PAISES) as Pais[];
export const EUROPEUS = LISTA_PAISES.filter((p): p is PaisEuropeu => p !== 'BR');
/** O código do clube diz o país: `ING.ARS`. Sem ponto, é do Brasil ou de fora destas ligas. */
export const paisDe = (id: string): Pais => (id[3] === '.' ? (id.slice(0, 3) as Pais) : 'BR');

/** Série A no Brasil, 1ª divisão na Europa. */
export const divisao = (p: Pais, d: string) => (p === 'BR' ? `Série ${d}` : d === 'A' ? '1ª divisão' : '2ª divisão');

export interface Europeu extends ClubeBase { pais: string; div: 'A' | 'B' }
const T: Record<PaisEuropeu, Record<'A' | 'B', string>> = {
  ING: {
    A: `Arsenal|ARS|Londres|d3172e|ffffff|metade|91
Manchester City|MCI|Manchester|7cc0ea|ffffff|liso|91
Liverpool|LIV|Liverpool|c4102a|f4d9a0|liso|90
Chelsea|CHE|Londres|1c3fa8|ffffff|liso|87
Aston Villa|AVL|Birmingham|7a1733|8fc4ea|metade|87
Manchester United|MUN|Manchester|d01a26|17171b|peito|87
Newcastle|NEW|Newcastle|17171b|f4f4f4|listras|84
Tottenham|TOT|Londres|f6f6f6|14214d|liso|84
Brighton|BHA|Brighton|1f5fc4|ffffff|listras|83
Nottingham Forest|NFO|Nottingham|d3172e|ffffff|liso|82
Bournemouth|BOU|Bournemouth|c9142a|17171b|listras|82
Everton|EVE|Liverpool|1b45a8|ffffff|peito|81
Brentford|BRE|Londres|d3202e|ffffff|listras|81
Crystal Palace|CRY|Londres|1b4aa8|c4162a|listras|80
Fulham|FUL|Londres|f6f6f6|17171b|liso|80
Sunderland|SUN|Sunderland|d8202e|ffffff|listras|79
Leeds United|LEE|Leeds|f6f6f6|1d4aa0|peito|78
Coventry City|COV|Coventry|7cc4ea|17305c|liso|74
Ipswich Town|IPS|Ipswich|1f4fb5|ffffff|cintos|73
Hull City|HUL|Hull|f08a1c|17171b|listras|71`,
    B: `West Ham|WHU|Londres|7a1733|8fc4ea|peito|73
Wolverhampton|WOL|Wolverhampton|f5a81c|17171b|liso|72
Burnley|BUR|Burnley|74182f|8fc4ea|metade|70
Southampton|SOU|Southampton|d3172e|ffffff|listras|67
Middlesbrough|MID|Middlesbrough|d01a26|ffffff|peito|66
Sheffield United|SHU|Sheffield|d8202e|17171b|listras|65
Norwich City|NOR|Norwich|f5dc1e|0f7a40|liso|63
West Bromwich|WBA|West Bromwich|17274f|ffffff|listras|62
Birmingham City|BIR|Birmingham|1f4fb5|ffffff|liso|62
Watford|WAT|Watford|f5d61c|17171b|metade|61
Wrexham|WRX|Wrexham|c8142a|ffffff|liso|60
Swansea City|SWA|Swansea|f8f8f8|17171b|liso|60
Stoke City|STO|Stoke-on-Trent|d3202e|ffffff|listras|59
Bristol City|BRI|Bristol|d01a26|ffffff|liso|59
Derby County|DER|Derby|f6f6f6|17171b|peito|58
Millwall|MIL|Londres|17305c|ffffff|liso|58
QPR|QPR|Londres|1f5fc4|ffffff|cintos|57
Blackburn Rovers|BLB|Blackburn|1f5fc4|ffffff|metade|57
Preston North End|PNE|Preston|f8f8f8|17305c|peito|56
Portsmouth|POR|Portsmouth|1d45a8|ffffff|liso|55
Cardiff City|CAR|Cardiff|1d4fb0|ffffff|liso|55
Charlton|CHA|Londres|d01a26|ffffff|faixa|53
Bolton Wanderers|BOL|Bolton|f8f8f8|17305c|metade|52
Lincoln City|LIN|Lincoln|d3202e|ffffff|listras|50`,
  },
  ESP: {
    A: `Real Madrid|RMA|Madri|fafafa|c9a227|liso|92
Barcelona|BAR|Barcelona|1b3f94|a3182c|listras|92
Atlético de Madrid|ATM|Madri|d01a2c|ffffff|listras|87
Villarreal|VIL|Vila-real|f5dc1e|1d4aa0|liso|84
Athletic Bilbao|ATH|Bilbao|d3172e|ffffff|listras|83
Real Betis|BET|Sevilha|0f8a4a|ffffff|listras|83
Real Sociedad|RSO|San Sebastián|1f5fc4|ffffff|listras|81
Celta de Vigo|CEL|Vigo|7cc4ea|ffffff|liso|79
Valencia|VAL|Valência|f8f8f8|17171b|liso|78
Sevilla|SEV|Sevilha|f8f8f8|c8142a|peito|78
Osasuna|OSA|Pamplona|c8142a|17274f|liso|77
Espanyol|ESP|Barcelona|1f6fd0|ffffff|listras|77
Getafe|GET|Getafe|1d4fb0|ffffff|liso|76
Rayo Vallecano|RAY|Madri|f8f8f8|d3202e|faixa|76
Alavés|ALA|Vitoria-Gasteiz|1d4fb0|ffffff|listras|75
Elche|ELC|Elche|f8f8f8|0f7a40|peito|73
Levante|LEV|Valência|1b45a8|a3182c|listras|72
Deportivo La Coruña|DEP|La Coruña|1f5fc4|ffffff|listras|71
Racing Santander|RAC|Santander|f8f8f8|0f7a48|metade|70
Málaga|MAL|Málaga|5db4ea|ffffff|listras|69`,
    B: `Girona|GIR|Girona|d3202e|ffffff|listras|69
Mallorca|MLL|Palma|d01a26|17171b|liso|68
Las Palmas|LPA|Las Palmas|f5d61c|1d4fb0|liso|64
Almería|ALM|Almería|d3202e|ffffff|listras|63
Oviedo|OVI|Oviedo|1d45a8|ffffff|liso|63
Valladolid|VLL|Valladolid|5b2a86|ffffff|listras|61
Leganés|LEG|Leganés|1d4fb0|ffffff|listras|61
Granada|GRA|Granada|c8142a|ffffff|cintos|60
Sporting Gijón|SPO|Gijón|d3202e|ffffff|listras|59
Cádiz|CAD|Cádiz|f5dc1e|1d4fb0|liso|59
Eibar|EIB|Eibar|1b45a8|a3182c|listras|58
Castellón|CAS|Castellón|f8f8f8|17171b|listras|58
Burgos|BUR|Burgos|f8f8f8|17171b|peito|57
Zaragoza|ZAR|Zaragoza|f8f8f8|1d4fb0|liso|56
Córdoba|COR|Córdoba|0f8a4a|ffffff|listras|56
Tenerife|TEN|Tenerife|f8f8f8|1d4fb0|metade|55
Albacete|ALB|Albacete|f8f8f8|17171b|liso|54
Huesca|HUE|Huesca|1b45a8|c4162a|listras|54
Andorra|AND|Andorra-a-Velha|1f4fb5|f3c61e|metade|52
Ceuta|CEU|Ceuta|f8f8f8|17171b|faixa|50
Sabadell|SAB|Sabadell|7cc4ea|ffffff|metade|49
Eldense|ELD|Elda|1b45a8|c4162a|metade|48`,
  },
  ITA: {
    A: `Inter de Milão|INT|Milão|1546a8|17171b|listras|89
Napoli|NAP|Nápoles|2f8fdc|ffffff|liso|87
Juventus|JUV|Turim|17171b|f4f4f4|listras|86
Milan|MIL|Milão|c8142a|17171b|listras|86
Roma|ROM|Roma|8a1a2c|f0a81c|peito|85
Atalanta|ATA|Bérgamo|1b4fb0|17171b|listras|83
Como|COM|Como|1f5fc4|ffffff|liso|83
Bologna|BOL|Bolonha|a3182c|17305c|listras|81
Lazio|LAZ|Roma|8fcaf0|ffffff|liso|81
Fiorentina|FIO|Florença|5b2a86|ffffff|liso|79
Udinese|UDI|Údine|f4f4f4|17171b|listras|76
Torino|TOR|Turim|7a1a2c|ffffff|liso|76
Sassuolo|SAS|Sassuolo|0f8a4a|17171b|listras|75
Genoa|GEN|Gênova|a3182c|17274f|metade|74
Parma|PAR|Parma|f8f8f8|17274f|peito|74
Cagliari|CAG|Cagliari|a3182c|17274f|metade|73
Lecce|LEC|Lecce|f5c81c|c8142a|listras|72
Venezia|VEN|Veneza|17171b|f08a1c|faixa|71
Monza|MON|Monza|d01a26|ffffff|faixa|70
Frosinone|FRO|Frosinone|f5d61c|1d4fb0|liso|68`,
    B: `Hellas Verona|VER|Verona|17305c|f5d61c|listras|67
Cremonese|CRE|Cremona|b8162a|9aa0a8|listras|66
Palermo|PAL|Palermo|f0a0b8|17171b|liso|65
Pisa|PIS|Pisa|17274f|2a6fd4|listras|65
Sampdoria|SAM|Gênova|1f5fc4|ffffff|peito|61
Empoli|EMP|Empoli|1f5fc4|ffffff|liso|61
Catanzaro|CTZ|Catanzaro|f5d61c|c8142a|listras|60
Modena|MOD|Módena|f5c81c|1d4fb0|liso|59
Cesena|CES|Cesena|f8f8f8|17171b|peito|58
Padova|PAD|Pádua|f8f8f8|c8142a|peito|56
Vicenza|VIC|Vicenza|d3202e|ffffff|listras|56
Avellino|AVE|Avellino|0f7a40|ffffff|liso|55
Juve Stabia|JST|Castellammare|f5d61c|17274f|listras|55
Südtirol|SUD|Bolzano|f8f8f8|c8142a|faixa|54
Carrarese|CAR|Carrara|f5d61c|1d4fb0|metade|53
Mantova|MAN|Mântua|f8f8f8|c8142a|faixa|52
Benevento|BEN|Benevento|f5c81c|c8142a|metade|52
Virtus Entella|ENT|Chiavari|7cc4ea|ffffff|listras|50
Ascoli|ASC|Ascoli|f4f4f4|17171b|listras|49
Arezzo|ARE|Arezzo|8a1a2c|ffffff|liso|48`,
  },
  ALE: {
    A: `Bayern de Munique|BAY|Munique|cf1426|ffffff|cintos|92
Borussia Dortmund|DOR|Dortmund|f8dc1c|17171b|liso|87
Bayer Leverkusen|LEV|Leverkusen|d01a26|17171b|metade|85
RB Leipzig|RBL|Leipzig|f8f8f8|c8142a|cintos|85
Stuttgart|STU|Stuttgart|f8f8f8|d3202e|peito|84
Eintracht Frankfurt|FRA|Frankfurt|17171b|d3202e|listras|82
Freiburg|FRE|Friburgo|d01a26|17171b|liso|79
Hoffenheim|HOF|Sinsheim|1f5fc4|ffffff|liso|79
Mainz 05|MAI|Mainz|c8142a|ffffff|peito|77
Mönchengladbach|BMG|Mönchengladbach|f8f8f8|17171b|metade|77
Werder Bremen|BRE|Bremen|0f8a4a|ffffff|liso|76
Augsburg|AUG|Augsburg|c8142a|0f7a40|metade|76
Union Berlin|UNB|Berlim|d3172e|f5d61c|liso|76
Colônia|KOL|Colônia|f8f8f8|d01a26|metade|75
Hamburgo|HAM|Hamburgo|f8f8f8|1d4fb0|peito|75
Schalke 04|SCH|Gelsenkirchen|1d45b0|ffffff|liso|73
Paderborn|PAD|Paderborn|1b3f94|17171b|metade|69
Elversberg|ELV|Elversberg|17171b|f4f4f4|cintos|68`,
    B: `Wolfsburg|WOB|Wolfsburg|6ab42a|ffffff|liso|70
Heidenheim|HEI|Heidenheim|d01a26|1d4fb0|peito|66
St. Pauli|STP|Hamburgo|6a3a1e|f4f4f4|liso|66
Hannover 96|HAN|Hanôver|a3182c|17171b|metade|64
Hertha Berlim|BSC|Berlim|1d4fb0|ffffff|listras|64
Darmstadt|DAR|Darmstadt|1d4fb0|ffffff|metade|61
Kaiserslautern|KAI|Kaiserslautern|c8142a|ffffff|liso|61
Nuremberg|NUR|Nuremberg|8a1a2c|17171b|metade|60
Bochum|BOC|Bochum|1f4fb5|ffffff|liso|60
Karlsruher|KSC|Karlsruhe|1f5fc4|ffffff|peito|58
Holstein Kiel|KIE|Kiel|1d4fb0|d3202e|peito|57
Magdeburg|MAG|Magdeburgo|1d4fb0|ffffff|cintos|56
Dynamo Dresden|DRE|Dresden|f5cf1b|17171b|liso|56
Arminia Bielefeld|BIE|Bielefeld|17171b|2a6fd4|metade|55
Greuther Fürth|FUR|Fürth|f8f8f8|0f8a4a|cintos|53
Eintracht Braunschweig|EBS|Braunschweig|f5d61c|1d4fb0|metade|52
Energie Cottbus|COT|Cottbus|d3202e|ffffff|metade|50
Osnabrück|OSN|Osnabrück|5b2a86|ffffff|peito|49`,
  },
  FRA: {
    A: `Paris Saint-Germain|PSG|Paris|14285c|d3202e|peito|93
Marseille|MAR|Marselha|f8f8f8|2f9fdc|peito|84
Lyon|LYO|Lyon|f8f8f8|1d4fb0|cintos|82
Lille|LIL|Lille|d01a26|17274f|liso|82
Lens|LEN|Lens|f0b41a|c8142a|listras|82
Monaco|MON|Mônaco|d8202e|ffffff|metade|82
Strasbourg|STR|Estrasburgo|2a8fe0|ffffff|liso|80
Rennes|REN|Rennes|c8142a|17171b|metade|80
Nice|NIC|Nice|c8142a|17171b|listras|77
Toulouse|TOU|Toulouse|5b2a86|ffffff|liso|76
Paris FC|PFC|Paris|17305c|8fc4ea|liso|76
Brest|BRE|Brest|d01a26|ffffff|liso|75
Lorient|LOR|Lorient|f08a1c|17171b|liso|73
Auxerre|AUX|Auxerre|f8f8f8|1d4fb0|metade|72
Angers|ANG|Angers|17171b|f4f4f4|listras|71
Le Havre|HAV|Le Havre|7cc4ea|17305c|metade|71
Troyes|TRO|Troyes|1d4fb0|ffffff|liso|68
Le Mans|MAN|Le Mans|c8142a|f5c81c|metade|66`,
    B: `Nantes|NAN|Nantes|f5dc1e|0f8a4a|liso|66
Saint-Étienne|STE|Saint-Étienne|0f8a4a|ffffff|liso|65
Metz|MET|Metz|74182f|ffffff|liso|64
Reims|REI|Reims|d01a26|ffffff|metade|62
Montpellier|MTP|Montpellier|17305c|f08a1c|liso|60
Guingamp|GUI|Guingamp|d3202e|17171b|metade|57
Red Star|RED|Saint-Ouen|0f7a40|ffffff|cintos|57
Dunkerque|DUN|Dunquerque|1d4fb0|ffffff|peito|56
Rodez|ROD|Rodez|a3182c|f0b41a|metade|55
Clermont|CLE|Clermont-Ferrand|c8142a|1d4fb0|metade|54
Pau|PAU|Pau|f5d61c|17305c|liso|54
Grenoble|GRE|Grenoble|1d4fb0|ffffff|metade|53
Annecy|ANN|Annecy|c8142a|ffffff|metade|53
Laval|LAV|Laval|f08a1c|17171b|metade|51
Nancy|NCY|Nancy|d01a26|ffffff|peito|51
Boulogne|BOU|Boulogne-sur-Mer|d01a26|17171b|cintos|49
Dijon|DIJ|Dijon|c8142a|ffffff|faixa|48
Sochaux|SOC|Montbéliard|f5cf1b|17305c|metade|48`,
  },
  POR: {
    A: `Sporting|SPO|Lisboa|0f7a48|ffffff|cintos|86
Porto|POR|Porto|1f5fc4|ffffff|listras|86
Benfica|BEN|Lisboa|d01a26|ffffff|liso|86
Braga|BRA|Braga|c8142a|ffffff|liso|80
Vitória de Guimarães|VSC|Guimarães|f8f8f8|17171b|liso|72
Famalicão|FAM|Famalicão|1d4fb0|ffffff|metade|70
Gil Vicente|GIL|Barcelos|c8142a|1d4fb0|metade|69
Estoril|EST|Estoril|f5d61c|1d4fb0|liso|67
Moreirense|MOR|Moreira de Cónegos|0f7a40|ffffff|cintos|67
Santa Clara|STC|Ponta Delgada|c8142a|ffffff|metade|66
Rio Ave|RAV|Vila do Conde|0f8a4a|ffffff|listras|66
Arouca|ARO|Arouca|f5d61c|1d4fb0|metade|65
Alverca|ALV|Alverca|1d4fb0|c8142a|metade|64
Estrela da Amadora|AMA|Amadora|c8142a|0f7a40|listras|63
Casa Pia|CPI|Lisboa|17171b|f4f4f4|peito|63
Nacional da Madeira|NAC|Funchal|17171b|f4f4f4|listras|62
Marítimo|MAR|Funchal|0f7a40|c8142a|listras|62
Académico de Viseu|AVF|Viseu|17171b|f4f4f4|metade|59`,
    B: `Tondela|TON|Tondela|f5cf1b|0f7a40|liso|59
AFS|AFS|Vila das Aves|c8142a|f4f4f4|metade|58
Farense|FAR|Faro|f8f8f8|17171b|metade|57
Chaves|CHA|Chaves|1d45a8|c4162a|listras|56
Vizela|VIZ|Vizela|1d4fb0|f4f4f4|peito|55
União de Leiria|UDL|Leiria|f8f8f8|c8142a|peito|55
Portimonense|PTM|Portimão|17171b|f4f4f4|listras|54
Torreense|TOR|Torres Vedras|1d4fb0|c8142a|peito|54
Leixões|LEX|Matosinhos|d01a26|ffffff|listras|52
Feirense|FEI|Santa Maria da Feira|1f5fc4|ffffff|liso|52
Paços de Ferreira|PAC|Paços de Ferreira|f5d61c|0f7a40|liso|51
Académica|ACA|Coimbra|17171b|f4f4f4|liso|51
Penafiel|PEN|Penafiel|c8142a|17171b|liso|50
Belenenses|BEL|Lisboa|1f5fc4|ffffff|faixa|49
Felgueiras|FEL|Felgueiras|1d4fb0|c8142a|faixa|49
Lusitânia Lourosa|LUS|Lourosa|f5cf1b|17171b|peito|48
Varzim|VAR|Póvoa de Varzim|17171b|f4f4f4|faixa|47
Amarante|AMR|Amarante|f8f8f8|17171b|faixa|46`,
  },
};
const ler = (linha: string): ClubeBase => {
  const [nome, sigla, cidade, c1, c2, arte, forca] = linha.split('|') as [string, string, string, string, string, Arte, string];
  return { id: sigla, nome, sigla, cidade, c1: `#${c1}`, c2: `#${c2}`, arte, forca: Number(forca) };
};
/** Todos os clubes das seis ligas, com o país no código. */
export const CLUBES_EUROPA: Record<PaisEuropeu, Europeu[]> = Object.fromEntries(EUROPEUS.map((p) => [p, (['A', 'B'] as const).flatMap((div) => T[p][div].split('\n').map((l) => { const c = ler(l); return { ...c, id: `${p}.${c.sigla}`, pais: PAISES[p].nome, div }; }))])) as Record<PaisEuropeu, Europeu[]>;

/** Da Champions, mas de países sem liga no jogo: entram todo ano. */
export const OUTROS_CHAMPIONS: (ClubeBase & { pais: string })[] = `Galatasaray|GAL|Istambul|a3182c|f0a81c|metade|84|Turquia
Fenerbahçe|FEN|Istambul|17305c|f5d61c|listras|83|Turquia
PSV|PSV|Eindhoven|d01a26|ffffff|listras|81|Holanda
Feyenoord|FEY|Roterdã|d01a26|f4f4f4|metade|79|Holanda
Club Brugge|BRU|Bruges|1d4fb0|17171b|listras|79|Bélgica
Shakhtar Donetsk|SHK|Donetsk|f08a1c|17171b|listras|76|Ucrânia
Bodø/Glimt|BOD|Bodø|f5dc1e|17171b|liso|76|Noruega
Slavia Praga|SLP|Praga|d01a26|ffffff|metade|75|Tchéquia
AEK|AEK|Atenas|f5d61c|17171b|peito|74|Grécia
LASK|LSK|Linz|17171b|f4f4f4|listras|70|Áustria
Viking|VIK|Stavanger|17305c|ffffff|liso|70|Noruega
Slovan Bratislava|SLO|Bratislava|7cc4ea|ffffff|liso|66|Eslováquia
Sabah|SAB|Baku|2f9fdc|d3202e|metade|65|Azerbaijão`.split('\n').map((l) => { const c = ler(l); return { ...c, id: `EU:${c.sigla}`, pais: l.split('|')[7]! }; });
/** Clubes das seis ligas na fase de liga de 2026/27. */
export const EUROPA_2027: readonly string[] = ['ING.ARS', 'ING.AVL', 'ING.LIV', 'ING.MCI', 'ING.MUN', 'ESP.ATM', 'ESP.BAR', 'ESP.BET', 'ESP.RMA', 'ESP.VIL', 'ITA.COM', 'ITA.INT', 'ITA.NAP', 'ITA.ROM', 'ALE.BAY', 'ALE.DOR', 'ALE.RBL', 'ALE.STU', 'FRA.LEN', 'FRA.LIL', 'FRA.PSG', 'POR.POR', 'POR.SPO'];

/** Goleadores comuns de cada país, inventados. A ordem não pode mudar: o save guarda a posição. */
export const NOMES_EUROPA: Record<PaisEuropeu, string[]> = {
  ING: ['Harris', 'Collins', 'Walsh', 'Mason', 'Doyle', 'Fletcher', 'Barnaby', 'Kirby'],
  ESP: ['Paquito', 'Íker', 'Rubén', 'Chema', 'Asier', 'Quique', 'Joselu Jr.', 'Manu'],
  ITA: ['Gigi', 'Totò', 'Beppe', 'Sandro', 'Pippo Jr.', 'Lele', 'Ciro II', 'Dino'],
  ALE: ['Hansi', 'Uwe', 'Jürgen', 'Matze', 'Timo', 'Lukas', 'Kalle', 'Rudi'],
  FRA: ['Lulu', 'Titi', 'Rémy', 'Bastien', 'Loïc', 'Gaston', 'Yann', 'Jojo'],
  POR: ['Zé Tó', 'Nelinho', 'Quim', 'Tozé', 'Rui Pedro', 'Diogo', 'Chico', 'Vitinha II'],
};
