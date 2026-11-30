export const TOWN_ALIASES:Record<string,string>={
  "Vattnaglod": "Vattnaglöd",
  "Alhaiden": "Alaiden",
  "Goblon": "Goblom",
  "Skogsdukle": "Skogsdunkle",
  "Skogdsukle": "Skogsdunkle",
  "Strandjorne": "Strandjorme",
  "Ayuelyn": "Ayvelyn",
  "Lillkfiut": "Lillklint",
  "Lillfiut": "Lillklint",
  "Norrglome": "Norrglime",
  "Trollfästet": "Trolldiset",
  "Dagafjord": "Daggfjord",
  "Lågfiske": "Låghiske",
  "Ratmon": "Ratmom",
  "Naij": "Nail",
  "Videl": "Vide",
  "Lillfjorn": "Lilljorm",
  "Olyfom": "Oylyom"
};
export const canonicalTown=(name:string)=>TOWN_ALIASES[name]||name;
