export const SPORTS_CATALOG = [
  ["football","Football"],["basketball","Basketball"],["tennis","Tennis"],["hockey","Ice hockey"],
  ["baseball","Baseball"],["mma","MMA"],["volleyball","Volleyball"],["cricket","Cricket"],["esports","Esports"]
] as const;

// "implemented" means a request adapter already exists in this project, not that its account is active.
export const SOURCE_CATALOG = [
  ["sportmonks","Sportmonks","implemented",["football"],"SPORTMONKS_API_KEY","https://www.sportmonks.com/"],
  ["the-odds-api","The Odds API","implemented",["football","basketball","tennis","hockey","baseball","mma","volleyball","cricket"],"ODDS_API_KEY","https://the-odds-api.com/"],
  ["api-football","API-Football","implemented",["football"],"FOOTBALL_ODDS_API_KEY","https://www.api-football.com/"],
  ["football-data","football-data.org","planned",["football"],"FOOTBALL_DATA_API_KEY","https://www.football-data.org/"],
  ["openligadb","OpenLigaDB","planned",["football"],null,"https://www.openligadb.de/"],
  ["balldontlie","BALLDONTLIE","planned",["basketball","baseball","hockey"],"BALLDONTLIE_API_KEY","https://www.balldontlie.io/"],
  ["nba","NBA data","planned",["basketball"],null,"https://www.nba.com/"],
  ["mlb-stats","MLB Stats API","planned",["baseball"],null,"https://statsapi.mlb.com/"],
  ["nhl","NHL API","planned",["hockey"],null,"https://api-web.nhle.com/"],
  ["riot","Riot Games API","planned",["esports"],"RIOT_API_KEY","https://developer.riotgames.com/"],
  ["thesportsdb","TheSportsDB","planned",["football","basketball","tennis","hockey","baseball","mma","volleyball","cricket","esports"],null,"https://www.thesportsdb.com/"],
  ["pinnacle","Pinnacle","planned",["football","basketball","tennis","hockey","baseball","mma","volleyball"],null,"https://www.pinnacle.com/"],
  ["sportradar","Sportradar","enterprise",["football","basketball","tennis","hockey","baseball","mma","volleyball","cricket","esports"],null,"https://sportradar.com/"],
  ["stats-perform","Stats Perform / Opta","enterprise",["football","basketball","tennis","hockey","baseball","cricket"],null,"https://www.statsperform.com/"]
] as const;

export const sourcesForSport = (sport: string) =>
  SOURCE_CATALOG.filter((source) => (source[3] as readonly string[]).includes(sport));

