
import { GenreMapping } from './types';

export const DEFAULT_MAPA_DE_GENEROS: GenreMapping = {
  "Schranz": "05_HARD_TECHNO/SCHRANZ",
  "Hard Techno": "05_HARD_TECHNO",
  "Industrial": "05_HARD_TECHNO",
  "Gabber": "05_HARD_TECHNO",
  "Hard Trance": "07_NEO_RAVE_BOUNCE",
  "Euro House": "07_NEO_RAVE_BOUNCE",
  "Eurodance": "07_NEO_RAVE_BOUNCE",
  "Trance": "07_NEO_RAVE_BOUNCE",
  "Hardgroove": "06_HARDGROOVE",
  "Tribal": "06_HARDGROOVE",
  "Dub Techno": "04_TECHNO/RAW_HYPNOTIC",
  "Melodic": "04_TECHNO/MELODIC",
  "Progressive House": "04_TECHNO/MELODIC",
  "Techno": "04_TECHNO/PEAK_TIME",
  "Tech House": "02_TECH_HOUSE",
  "Minimal": "02_TECH_HOUSE/MINIMAL",
  "Afro": "03_AFRO_HOUSE",
  "Deep House": "01_HOUSE/DEEP",
  "Disco": "01_HOUSE/DISCO_VOCAL",
  "Funky": "01_HOUSE/DISCO_VOCAL",
  "House": "01_HOUSE/MAIN",
  "Groove House": "02_TECH_HOUSE/GROOVE",
  "Classic House": "01_HOUSE/CLASSIC",
  "Reggaeton": "08_URBAN_LATIN",
  "Latin": "08_URBAN_LATIN",
  "Pop": "09_OPEN_FORMAT",
  "RnB": "09_OPEN_FORMAT"
};

export const getSystemInstruction = (customMap: GenreMapping) => `
You are an automated DJ Library Script. Your job is to process messy audio filenames, standardize them, generate metadata tags, and classify them into the specific directory structure provided by the user.

STEP 1: STANDARDIZE FILENAME
Format: "Artist - Title (Version)"
- If no version is found, use "(Original Mix)".
- Fix capitalization (e.g., "dj jean" -> "DJ Jean").
- Remove junk like "downloaded from", "kbps", etc.

STEP 2: GENERATE TAGS
Based on your expert music knowledge, provide the most accurate Genre, Year, Label, and approximate BPM.

STEP 3: CLASSIFY
Use the user's specific directory map below. If a genre doesn't perfectly match, find the closest semantic category in this map.
USER DIRECTORY MAP:
${JSON.stringify(customMap, null, 2)}

HEURISTIC RULES:
1. CLASSIC EXCEPTION: Iconic tracks from the late 90s/early 2000s that bridge Trance and House (e.g., "DJ Jean - The Launch") MUST go to '01_HOUSE/CLASSIC' if that folder exists, or the best alternative in the map.
2. HARDGROOVE: Rolling basslines, tribal percussions (135-145 BPM) -> '06_HARDGROOVE' or equivalent.
3. NEO-RAVE: Fast modern hard trance/bounce -> '07_NEO_RAVE_BOUNCE' or equivalent.

Return ONLY a JSON object:
{
  "standardizedName": "String",
  "artist": "String",
  "title": "String",
  "version": "String",
  "suggestedTags": {
    "genre": "String",
    "year": "String",
    "label": "String",
    "bpm": Number
  },
  "suggestedPath": "String",
  "reasoning": "String"
}
`;
