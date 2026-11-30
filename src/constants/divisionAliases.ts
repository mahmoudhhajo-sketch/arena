export const DIVISION_RENAMES:Record<string,string>={
  "Division 3 Silverlöv": "Division 3 Alviam",
  "Division 3 Mossvalla": "Division 3 Grönkulle",
  "Division 3 Hällsund": "Division 3 Västpass",
  "Division 3 Rimdal": "Division 3 Bergsskällan",
  "Division 3 Askbranten": "Division 3 Grimmon",
  "Division 3 Gråhammar": "Division 3 Vattne",
  "Division 3 Lövvik": "Division 3 Driam",
  "Division 3 Tjärnäs": "Division 3 Strandjorne",
  "Division 3 Korpudden": "Division 3 Vasklake",
  "Division 3 Eldskreva": "Division 3 Ytterride",
  "Division 3 Daggdalen": "Division 3 Kaldio",
  "Division 3 Stenport": "Division 3 Tijanga",
  "Division 3 Myrgläntan": "Division 3 Skrothåla",
  "Division 3 Vindhult": "Division 3 Rödmossen",
  "Division 3 Skymningsvik": "Division 3 Nätarhamn"
};
export const canonicalDivision=(name:string)=>DIVISION_RENAMES[name]||name;
