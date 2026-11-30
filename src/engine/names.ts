import { Race } from '../types';



const BASE_NAME_COMPONENTS: Record<Race, { prefixes: string[]; suffixes: string[]; fullNames?: string[] }> = {

  elf: {

    prefixes: [

      'Aia', 'Alva', 'Alt', 'Fiol', 'Cel', 'Fin', 'Glor', 'Mith', 'Eöl', 'Gal',

      'Thran', 'Leg', 'El', 'Cele', 'Lind', 'Nim', 'Syl', 'Ael', 'Ith', 'Lór',

      'Val', 'Eran', 'Aer', 'Fael', 'Cael', 'Mor', 'Tin', 'Sil', 'Rin', 'Dael'

    ],

    suffixes: [

      'rin', 'bereth', 'ion', 'del', 'las', 'dor', 'we', 'fin', 'thir', 'wen',

      'dil', 'mir', 'loth', 'vorn', 'mar', 'riel', 'dan', 'randir', 'nor', 'lyn'

    ],

  },

  orc: {

    prefixes: [

      'Naz', 'Boh', 'Gur', 'Raz', 'Cly', 'Bat', 'Ugl', 'Gor', 'Zha', 'Shov',

      'Ghaz', 'Gurg', 'Klog', 'Mog', 'Vrag', 'Durg', 'Skab', 'Krul', 'Thrak', 'Grish',

      'Borg', 'Morv', 'Dra', 'Ruk', 'Snag', 'Skor', 'Vaz', 'Blod', 'Hrak', 'Zug'

    ],

    suffixes: [

      'lokh', 'in', 'cliun', 'hbag', 'bag', 'rynk', 'uk', 'glôk', 'zoork', 'ilanch',

      'nak', 'or', 'gash', 'bash', 'gar', 'grim', 'rot', 'mush', 'krug', 'dush'

    ],

  },

  dwarf: {

    prefixes: [

      'Til', 'Dwa', 'Baf', 'Gro', 'Thor', 'Kaz', 'Hiro', 'Bal', 'Dain', 'Gloin',

      'Fund', 'Gim', 'Bror', 'Krag', 'Sten', 'Malm', 'Järn', 'Fjäll', 'Häll', 'Bor',

      'Mor', 'Grum', 'Thar', 'Durn', 'Skall', 'Brak', 'Vond', 'Log', 'Hrod', 'Keld'

    ],

    suffixes: [

      'borin', 'lin', 'ur', 'mugh', 'grim', 'ador', 'berg', 'in', 'dur', 'und',

      'li', 'ri', 'karl', 'fäste', 'hammar', 'skägg', 'hjälm', 'sten', 'gruv', 'järn'

    ],

  },

  human: {

    prefixes: [

      'Tob', 'Ur', 'Teg', 'Sze', 'Ald', 'Val', 'Bern', 'Sven', 'Rik', 'Har',

      'Gör', 'Hjal', 'Mår', 'Tor', 'Osk', 'Esk', 'Sig', 'Gun', 'Borg', 'Fol',

      'Hen', 'Kar', 'Mag', 'Edr', 'Vil', 'Dav', 'Mik', 'Pet', 'Kri', 'Len'

    ],

    suffixes: [

      'be', 'wan', 'elad', 'wait', 'or', 'demar', 'nt', 'ard', 'mar', 'ald',

      'sten', 'vard', 'mund', 'frid', 'il', 'rik', 'son', 'man', 'holm', 'kvist'

    ],

  },

  goblin: {

    prefixes: ['Sniz', 'Grik', 'Skrit', 'Blix', 'Razz', 'Krik', 'Skiv', 'Pik', 'Nib', 'Tizz', 'Vrix', 'Zil', 'Snark', 'Fiz', 'Kez', 'Drix', 'Snik', 'Nox', 'Zib', 'Kraz', 'Vez', 'Prik', 'Tvik', 'Jik', 'Frizz', 'Qrik', 'Klix', 'Sprak', 'Yik', 'Vizz'],

    suffixes: ['it', 'nak', 'lik', 'zar', 'tok', 'spit', 'rak', 'kik', 'nip', 'zle', 'izz', 'vik', 'rek', 'snip', 'zzle', 'nix', 'drek', 'sik', 'vek', 'zik', 'gret', 'lak', 'znak', 'kit', 'zzik', 'drik', 'lek', 'zrin'],

  },

  troll: {

    prefixes: ['Bront', 'Klog', 'Glurp', 'Mogg', 'Drugg', 'Trog', 'Grom', 'Hulk', 'Krag', 'Slugg', 'Horg', 'Brol', 'Drom', 'Klum', 'Vorn', 'Murg', 'Ul', 'Thrug', 'Ogr', 'Hrom', 'Brug', 'Dolg', 'Krogg', 'Yrg', 'Tull', 'Norg', 'Frog', 'Gull', 'Rugg', 'Skum'],

    suffixes: ['en', 'or', 'ur', 'ath', 'ok', 'mash', 'dun', 'tor', 'bula', 'skalle', 'rum', 'goth', 'rok', 'rund', 'drom', 'hult', 'varg', 'gorr', 'thum', 'gol', 'lung', 'gro', 'morn', 'dorg', 'gund', 'hul', 'ron', 'garn', 'grim', 'norg'],

  },

};



const ADDITIONAL_NAME_COMPONENTS = {
  "elf": {
    "prefixes": [
      "Elen",
      "Aeth",
      "Leth",
      "Eir",
      "Vael",
      "Thal",
      "Ilin",
      "Nair",
      "Oriel",
      "Fenn",
      "Aran",
      "Eryn",
      "Ithil",
      "Sael",
      "Ther",
      "Laer",
      "Mael",
      "Luel",
      "Calen",
      "Erel",
      "Neth",
      "Rhael",
      "Thil",
      "Vaen",
      "Ellor",
      "Ilan",
      "Elar",
      "Neir",
      "Olor",
      "Tair"
    ],
    "suffixes": [
      "aer",
      "ael",
      "eth",
      "iel",
      "ith",
      "orn",
      "uil",
      "enor",
      "alon",
      "erion",
      "ilor",
      "elion",
      "athil",
      "endor",
      "anwe",
      "oriel",
      "athir",
      "elwen",
      "inor",
      "athen"
    ]
  },
  "orc": {
    "prefixes": [
      "Ghrak",
      "Urg",
      "Zhar",
      "Brugg",
      "Khaz",
      "Drogg",
      "Khar",
      "Vork",
      "Grol",
      "Thrug",
      "Krash",
      "Draz",
      "Zork",
      "Mugr",
      "Horg",
      "Skrag",
      "Vrash",
      "Gnar",
      "Hurg",
      "Zrag",
      "Urd",
      "Krog",
      "Brash",
      "Trak",
      "Zhur",
      "Gruk",
      "Ursh",
      "Krag",
      "Thorg",
      "Vruz"
    ],
    "suffixes": [
      "gorn",
      "zhak",
      "grak",
      "durk",
      "muk",
      "groth",
      "zhar",
      "karg",
      "drek",
      "nark",
      "ghur",
      "thrak",
      "rash",
      "zug",
      "grom",
      "skar",
      "khul",
      "brukk",
      "zorn",
      "gorth"
    ]
  },
  "dwarf": {
    "prefixes": [
      "Brom",
      "Thrain",
      "Dval",
      "Grond",
      "Orik",
      "Durak",
      "Breg",
      "Thorm",
      "Arng",
      "Run",
      "Flint",
      "Khor",
      "Drang",
      "Eirik",
      "Hild",
      "Brund",
      "Skarn",
      "Gald",
      "Korm",
      "Thol",
      "Ulf",
      "Ragn",
      "Vigr",
      "Njal",
      "Hald",
      "Angr",
      "Horg",
      "Skeld",
      "Bjarn",
      "Thuld"
    ],
    "suffixes": [
      "grom",
      "rik",
      "vald",
      "drun",
      "gar",
      "aknar",
      "mund",
      "grun",
      "tor",
      "hald",
      "brokk",
      "skarn",
      "vard",
      "thram",
      "gund",
      "stål",
      "smid",
      "klint",
      "axel",
      "drik"
    ]
  },
  "human": {
    "prefixes": [
      "Arv",
      "Edv",
      "Hal",
      "Alrik",
      "Bene",
      "Dag",
      "Ern",
      "Fred",
      "Gud",
      "Hel",
      "Ing",
      "Jor",
      "Kol",
      "Laur",
      "Mal",
      "Nor",
      "Odd",
      "Per",
      "Rag",
      "Stig",
      "Tim",
      "Ulv",
      "Ver",
      "Wol",
      "Yng",
      "Ås",
      "Ör",
      "Bran",
      "Ced",
      "Dan"
    ],
    "suffixes": [
      "vin",
      "dal",
      "gerd",
      "mer",
      "dor",
      "brand",
      "val",
      "dan",
      "an",
      "thold",
      "gren",
      "gard",
      "ert",
      "hjal",
      "vid",
      "lin",
      "berg",
      "ek",
      "dalen",
      "falk"
    ]
  },
  "goblin": {
    "prefixes": [
      "Znik",
      "Skriz",
      "Brik",
      "Gizz",
      "Plik",
      "Triz",
      "Knip",
      "Skizz",
      "Vrip",
      "Glik",
      "Snip",
      "Frix",
      "Drizz",
      "Bliz",
      "Kizz",
      "Zrik",
      "Prizz",
      "Chik",
      "Klik",
      "Grizz",
      "Zwick",
      "Spik",
      "Trix",
      "Nizz",
      "Vrik",
      "Skrob",
      "Plizz",
      "Krizz",
      "Zwig",
      "Brix"
    ],
    "suffixes": [
      "bit",
      "tik",
      "frit",
      "spik",
      "prut",
      "kriz",
      "grit",
      "fizz",
      "skrip",
      "blink",
      "snuk",
      "kaz",
      "gnip",
      "tzik",
      "prik",
      "zrak",
      "wikk",
      "blit",
      "zit",
      "fizzik",
      "griz",
      "snik",
      "flik",
      "zgit",
      "skrit",
      "knik",
      "bib",
      "zikkin"
    ]
  },
  "troll": {
    "prefixes": [
      "Barg",
      "Dugg",
      "Grond",
      "Humm",
      "Krum",
      "Blorg",
      "Drong",
      "Gom",
      "Vull",
      "Bugg",
      "Gorr",
      "Hrund",
      "Jorg",
      "Krond",
      "Lugg",
      "Morn",
      "Nugg",
      "Orm",
      "Plugg",
      "Romb",
      "Skrum",
      "Thogg",
      "Ugg",
      "Varg",
      "Worg",
      "Yll",
      "Zogg",
      "Brum",
      "Drog",
      "Harg"
    ],
    "suffixes": [
      "borr",
      "dang",
      "grom",
      "mull",
      "bort",
      "grum",
      "bult",
      "dorr",
      "mark",
      "mosk",
      "klump",
      "thorg",
      "grull",
      "brum",
      "dum",
      "hag",
      "jord",
      "knöl",
      "rull",
      "ragg",
      "sump",
      "gork",
      "duv",
      "berg",
      "harg",
      "murr",
      "grogg",
      "dahl",
      "vogh",
      "drull"
    ]
  }
};
export const RACE_NAME_COMPONENTS = Object.fromEntries(Object.entries(BASE_NAME_COMPONENTS).map(([race,base])=>{const more=ADDITIONAL_NAME_COMPONENTS[race as Race];return [race,{prefixes:[...base.prefixes,...more.prefixes],suffixes:[...base.suffixes,...more.suffixes]}]})) as Record<Race,{prefixes:string[];suffixes:string[]}>;

export function generatePlayerName(race: Race): string {

  const comp = RACE_NAME_COMPONENTS[race] || RACE_NAME_COMPONENTS.human;

  const pIndex = Math.floor(Math.random() * comp.prefixes.length);

  const sIndex = Math.floor(Math.random() * comp.suffixes.length);

  const prefix = comp.prefixes[pIndex];

  const suffix = comp.suffixes[sIndex];

  

  // Clean formatting: capitalization

  const families:Record<Race,string[]>= {

 elf:['Lövsång','Silvergren','Månljus','Björkskugga','Stjärnlöv','Daggvind','Skogsljus','Näverpil','Solglänta','Sälgrot','Mossfot','Dimslöja','Fjäderfall','Aftonbris','Videsång','Källglans','Almblad','Nattpil','Gryningsljus','Eklund'],

 human:['Bergström','Hagtorn','Lindmark','Gråfalk','Varglund','Sjöfarare','Eldvakt','Norrvik','Stormfält','Björnvall','Stenbro','Ljunghed','Askengren','Kustvakt','Kopparås','Rosenhäll','Rävberg','Havsbris','Nordanvind','Vinterdal'],

 dwarf:['Järnhand','Kopparskägg','Malmhjärta','Hammarfall','Granitsköld','Mitrilfot','Bergbrytare','Glödsmide','Stenpanna','Djupgrävare','Kolnäve','Silverhammare','Gråberg','Runristare','Bronsstäd','Flintskägg','Granitfot','Guldåder','Malmkross','Stålsköld'],

 orc:['Blodtand','Svartnäve','Rödyxa','Benknäckare','Gråbet','Askskalle','Krigsklo','Järnkäft','Sotöga','Stormvrål','Skuggbett','Eldtunga','Grusnäve','Krosshand','Vargblod','Mörkbrodd','Taggrygg','Bensköld','Dunderkäft','Korpöga'],

 goblin:['Kuggtand','Kvickfot','Spiknäsa','Kopparknapp','Krutstänk','Grönsticka','Tennöra','Rostfinger','Tassel','Krypskott','Flintflisa','Skrotvakt','Piprök','Nålspets','Långfinger','Rävlist','Kiselöga','Skruvskalle','Kvicksilver','Glasöga'],

 troll:['Mossrygg','Rotfot','Stenmage','Dyhand','Träskmun','Tallnäve','Barkhud','Gråstam','Sumpfot','Jordöra','Bergnacke','Dimmossa','Torvskalle','Granrot','Våtsten','Dunderfot','Jättesteg','Lerknoge','Kärrrygg','Tuvtand']};

 const middle=['','a','e','i','o','ar','en','ir','or','un','al','el'][Math.floor(Math.random()*12)];

 return prefix+middle+suffix;

}

