// Pictures for Higher or Lower: each item points to a Wikipedia article, and its lead picture is used only when it
// lives on Wikimedia Commons (free to use). Logos, posters and other non-free pictures are skipped, and the card
// falls back to a plain gold card.
const T = {
  'Burj Khalifa': 'Burj_Khalifa', 'CN Tower': 'CN_Tower', 'Ontario': 'Ontario', 'Egypt': 'Egypt', 'Canada': 'Canada', 'Morocco': 'Morocco',
  'Mount Everest': 'Mount_Everest', 'K2': 'K2', 'Cheetah': 'Cheetah', 'Ostrich': 'Common_ostrich', 'Keys on a piano': 'Piano',
  'Bones in your body': 'Human_skeleton', 'First iPhone': 'IPhone_(1st_generation)', 'Eiffel Tower': 'Eiffel_Tower',
  'Statue of Liberty (with pedestal)': 'Statue_of_Liberty', 'Statue of Liberty without pedestal': 'Statue_of_Liberty',
  "Brazil's World Cup wins": 'FIFA_World_Cup_Trophy', "Germany's World Cup wins": 'FIFA_World_Cup_Trophy',
  'Great Pyramid of Giza (original)': 'Great_Pyramid_of_Giza', "Big Ben's tower": 'Big_Ben', "Jupiter's diameter": 'Jupiter',
  "Saturn's diameter": 'Saturn', 'Seconds in an hour': 'Clock', 'Days in ten years': 'Calendar', 'Steps up the CN Tower': 'CN_Tower',
  "Stairs to the Eiffel Tower's 2nd floor": 'Eiffel_Tower', 'Titanic sank': 'Titanic', 'First Tour de France': '1903_Tour_de_France',
  'Blue whale length': 'Blue_whale', 'School bus length': 'School_bus', 'Toronto': 'Toronto', 'Montreal': 'Montreal',
  'Lake Superior': 'Lake_Superior', 'Lake Ontario': 'Lake_Ontario', 'Nile River': 'Nile', 'Amazon River': 'Amazon_River',
  'Jordan': 'Jordan', 'Lebanon': 'Lebanon', 'Petra rediscovered by Europeans': 'Petra', "Canada's Confederation": 'Canadian_Confederation',
  'Elephant pregnancy': 'African_bush_elephant', 'Human pregnancy': 'Pregnancy', 'A Big Mac (US)': 'Big_Mac', 'Large fries (US)': 'French_fries',
  'Giraffe height': 'Giraffe', 'Double-decker bus height': 'Double-decker_bus', 'Hearts in an octopus': 'Octopus', 'Stomachs in a cow': 'Cattle',
  'Mount Kilimanjaro': 'Mount_Kilimanjaro', 'Mont Blanc': 'Mont_Blanc', "Canada's coastline": 'Coast_of_Canada', "Russia's coastline": 'Russia',
  'Distance Toronto to Vancouver': 'Vancouver', 'Distance Toronto to Amman': 'Amman', 'Floors in the Burj Khalifa': 'Burj_Khalifa',
  "Floors in Toronto's First Canadian Place": 'First_Canadian_Place', 'Ostrich egg': 'Common_ostrich', 'Chicken egg': 'Egg_as_food',
  "Saturn's moons (2025)": 'Moons_of_Saturn', "Jupiter's moons (2025)": 'Moons_of_Jupiter', 'Sahara Desert': 'Sahara', 'Australia': 'Australia',
  'Burj Al Arab': 'Burj_Al_Arab', 'Hours of sleep a koala gets': 'Koala', 'Hours of sleep a cat gets': 'Cat',
  'Official languages of Canada': 'Parliament_Hill', 'Official languages of Switzerland': 'Switzerland', 'Tallest snowman ever built': 'Snowman',
  'Players on a cricket team': 'Cricket', 'Players on a rugby union team': 'Rugby_union', "The Dead Sea's surface": 'Dead_Sea',
  "Death Valley's lowest point": 'Badwater_Basin', 'Number of bones in a baby': 'Infant', 'Number of bones in an adult': 'Human_skeleton',
  'Ottawa to Montreal': 'Ottawa', 'Toronto to Ottawa': 'Ottawa', 'Average human heart beats per minute': 'Heart',
  'Average hummingbird heart beats per minute': 'Hummingbird', 'Calgary Tower': 'Calgary_Tower', 'Space Needle': 'Space_Needle',
  'Population of Egypt': 'Cairo', 'Population of Morocco': 'Casablanca', 'Length of a soccer pitch (FIFA standard)': 'Football_pitch',
  'Length of a hockey rink (NHL)': 'Ice_hockey_rink', "Year the Great Wall's Ming section was mostly built": 'Great_Wall_of_China',
  'Year the Taj Mahal was finished': 'Taj_Mahal', 'First Harry Potter book': 'Hogwarts_Express', 'First Pokémon games': 'Game_Boy'
};
const KEY = 'gn-hiloimg-v1';
let cache = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch {} };
// resolves to { src, credit } or null
export async function hiloImage(label) {
  const t = T[label]; if (!t) return null;
  if (t in cache) return cache[t];
  try {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 5000);
    const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t)}`, { signal: ctl.signal });
    clearTimeout(timer);
    const j = r.ok ? await r.json() : null, orig = j?.originalimage?.source || '', th = j?.thumbnail?.source || '';
    // only pictures from Wikimedia Commons, which are free to use
    const ok = /upload\.wikimedia\.org\/wikipedia\/commons\//.test(orig) && th;
    cache[t] = ok ? { src: th.replace(/\/(\d+)px-/, '/640px-'), credit: 'Wikimedia Commons' } : null;
  } catch { return null; }
  save(); return cache[t];
}
