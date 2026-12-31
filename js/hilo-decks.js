// Higher or Lower: each deck is one topic with one number per item. The game pairs any two items of a deck, so a few
// hundred items give thousands of different questions. Numbers were read from the source named in each deck on
// December 31, 2026; the date is part of the unit or question wherever the number moves.
// Item: [name, number, Wikipedia article for the picture when it differs from the name]
// gap: smallest ratio between the two numbers (or `diff`, smallest difference), so no question hangs on a close call.
// The pictures live in img/hilo and are made by tools/hilo/pictures.py (see .github/workflows/hilo-pictures.yml).
export const DECKS = {
  // Ahrefs, top Google searches worldwide, November 2026
  google: { name: 'Google searches', q: 'Which gets more Google searches a month?', unit: 'million searches', gap: 1.12, items: [
    ["ChatGPT", 914], ["YouTube", 378], ["Weather", 211, "Cumulonimbus_cloud"], ["Amazon", 208, "Amazon_(company)"], ["Canva", 188], ["Facebook", 176], ["Gmail", 172],
    ["Instagram", 156], ["WhatsApp", 106], ["Roblox", 104], ["TikTok", 98], ["Pinterest", 80], ["Wordle", 76], ["Google Maps", 57], ["Netflix", 53], ["Real Madrid", 46, "Santiago_Bernabéu_Stadium"],
    ["LinkedIn", 41], ["Spotify", 40], ["Discord", 40], ["Premier League", 38, "Premier_League_trophy"], ["NFL", 36, "National_Football_League"], ["NBA", 36, "National_Basketball_Association"], ["Shein", 33], ["Walmart", 32],
    ["eBay", 30], ["IKEA", 28], ["Temu", 27, "Temu_(marketplace)"], ["iPhone 17", 25, "IPhone_17"]
  ] },
  // Ahrefs, most searched people on Google in the US, November 2026
  famous: { name: 'Who gets Googled more?', q: 'Who gets more Google searches a month in the US?', unit: 'searches', gap: 1.12, people: 1, items: [
    ["Sydney Sweeney", 4050000], ["Taylor Swift", 2790000], ["Michael Jackson", 2520000], ["LeBron James", 1990000], ["Millie Bobby Brown", 1920000], ["Tom Holland", 1880000],
    ["Sabrina Carpenter", 1720000], ["Bad Bunny", 1710000], ["Timothée Chalamet", 1610000], ["Elon Musk", 1460000], ["Billie Eilish", 1330000], ["Ariana Grande", 1310000], ["Lamine Yamal", 1290000],
    ["Victor Wembanyama", 1210000], ["Johnny Depp", 1180000], ["Adam Sandler", 1070000], ["Pedro Pascal", 1060000], ["Simone Biles", 1060000], ["Jenna Ortega", 920000], ["Will Smith", 910000],
    ["Tom Cruise", 880000], ["Erling Haaland", 860000], ["Matt Damon", 850000], ["Kylian Mbappé", 850000], ["Luka Dončić", 830000], ["Robert Pattinson", 780000], ["Leonardo DiCaprio", 770000], ["Justin Bieber", 770000], ["Cardi B", 760000]
  ] },
  // SociaVault, December 26, 2026
  listeners: { name: 'Spotify listeners', q: 'Who has more monthly listeners on Spotify right now?', unit: 'million listeners', gap: 1.1, people: 1, items: [
    ["Justin Bieber", 135.1], ["Ariana Grande", 133.4], ["Bruno Mars", 122.2], ["The Weeknd", 121.3], ["Rihanna", 114.4], ["Mariah Carey (it's December!)", 109.7, "Mariah_Carey"], ["Sia", 104.2, "Sia_(musician)"], ["Taylor Swift", 102.4],
    ["Ed Sheeran", 99.6], ["Drake", 96.2, "Drake_(musician)"], ["Lady Gaga", 95.3], ["Bad Bunny", 93.2], ["Coldplay", 92.2], ["Katy Perry", 91.2], ["SZA", 86.2], ["Olivia Rodrigo", 85], ["Shakira", 79.3],
    ["Michael Jackson", 78.1], ["David Guetta", 78.1], ["Michael Bublé", 77.7], ["Elton John", 77], ["Billie Eilish", 76], ["Lana Del Rey", 75.9], ["Maroon 5", 75.6], ["Pitbull", 73.7, "Pitbull_(rapper)"], ["Dua Lipa", 72.9],
    ["Eminem", 72.7], ["Kanye West", 71.2], ["Kendrick Lamar", 69.4], ["Travis Scott", 67.6], ["Britney Spears", 67.4], ["Queen", 65.8, "Queen_(band)"], ["Harry Styles", 64.9], ["Beyoncé", 60.8], ["Adele", 60.5], ["Post Malone", 60.2], ["Miley Cyrus", 57.1]
  ] },
  // Wikipedia, list of Spotify streaming records, December 27, 2026
  songs: { name: 'Spotify streams', q: 'Which song has more streams on Spotify?', unit: 'billion streams', gap: 1.1, people: 1, items: [
    ["Blinding Lights, The Weeknd", 5.74, "The_Weeknd"], ["Shape of You, Ed Sheeran", 5.25, "Ed_Sheeran"], ["As It Was, Harry Styles", 4.77, "Harry_Styles"], ["One Dance, Drake", 4.64, "Drake_(musician)"], ["Sunflower, Post Malone", 4.62, "Post_Malone"],
    ["Someone You Loved, Lewis Capaldi", 4.54, "Lewis_Capaldi"], ["Die With a Smile, Lady Gaga and Bruno Mars", 4.25, "Lady_Gaga"], ["Birds of a Feather, Billie Eilish", 4.19, "Billie_Eilish"], ["Yellow, Coldplay", 4.15, "Coldplay"],
    ["Believer, Imagine Dragons", 4.05, "Imagine_Dragons"], ["Every Breath You Take, The Police", 3.96, "Sting_(musician)"], ["Take Me to Church, Hozier", 3.7, "Hozier_(musician)"], ["Just the Way You Are, Bruno Mars", 3.63, "Bruno_Mars"], ["Cruel Summer, Taylor Swift", 3.57, "Taylor_Swift"],
    ["In the End, Linkin Park", 3.53, "Linkin_Park"], ["Billie Jean, Michael Jackson", 3.45, "Michael_Jackson"], ["Bohemian Rhapsody, Queen", 3.38, "Freddie_Mercury"], ["Without Me, Eminem", 3.35, "Eminem"], ["Espresso, Sabrina Carpenter", 3.3, "Sabrina_Carpenter"],
    ["All of Me, John Legend", 3.29, "John_Legend"], ["Wonderwall, Oasis", 3.27, "Liam_Gallagher"], ["Smells Like Teen Spirit, Nirvana", 3.24, "Dave_Grohl"], ["Sorry, Justin Bieber", 3.19, "Justin_Bieber"], ["Flowers, Miley Cyrus", 3.06, "Miley_Cyrus"],
    ["Drivers License, Olivia Rodrigo", 3.06, "Olivia_Rodrigo"], ["7 Rings, Ariana Grande", 3.01, "Ariana_Grande"], ["Kill Bill, SZA", 2.98, "SZA"], ["Uptown Funk, Mark Ronson and Bruno Mars", 2.89, "Mark_Ronson"], ["Cold Heart, Elton John and Dua Lipa", 2.88, "Elton_John"]
  ] },
  // Wikipedia, list of most-followed Instagram accounts, November 2026
  instagram: { name: 'Instagram followers', q: 'Who has more Instagram followers?', unit: 'million followers', gap: 1.1, people: 1, items: [
    ["Cristiano Ronaldo", 681], ["Lionel Messi", 515], ["Selena Gomez", 402], ["Kylie Jenner", 381], ["Dwayne Johnson", 380], ["Ariana Grande", 360], ["Kim Kardashian", 343], ["Beyoncé", 298], ["Justin Bieber", 285], ["Kendall Jenner", 277],
    ["Taylor Swift", 272], ["Virat Kohli", 271], ["Neymar", 241], ["Jennifer Lopez", 239], ["Miley Cyrus", 205], ["Katy Perry", 195], ["Zendaya", 178], ["Kevin Hart", 171], ["Cardi B", 160], ["LeBron James", 153], ["Rihanna", 145],
    ["Drake", 139, "Drake_(musician)"], ["Kylian Mbappé", 137], ["Ellen DeGeneres", 129], ["Billie Eilish", 123], ["NASA", 104], ["Vin Diesel", 103], ["Shakira", 103], ["MrBeast", 91.1], ["David Beckham", 87.5], ["Snoop Dogg", 86.8]
  ] },
  // Wikipedia, list of most-followed TikTok accounts, December 3, 2026
  tiktok: { name: 'TikTok followers', q: 'Who has more TikTok followers?', unit: 'million followers', gap: 1.1, people: 1, items: [
    ["Khaby Lame", 163], ["Charli D'Amelio", 160], ["MrBeast", 149], ["Bella Poarch", 91], ["Addison Rae", 87.5], ["Zach King", 86.7], ["BTS", 81], ["Dwayne Johnson", 80], ["Will Smith", 77.6], ["Billie Eilish", 74.5], ["Lamine Yamal", 73.5],
    ["CZN Burak", 73], ["Jason Derulo", 66.6], ["Kylie Jenner", 59.9], ["Selena Gomez", 58.6], ["Shakira", 56.4], ["IShowSpeed", 55.7], ["Blackpink", 52.6], ["Neymar", 47.3]
  ] },
  // Wikipedia, list of most-subscribed YouTube channels, June 2026
  youtube: { name: 'YouTube subscribers', q: 'Which YouTube channel has more subscribers?', unit: 'million subscribers', gap: 1.1, people: 1, items: [
    ["MrBeast", 533], ["Cocomelon", 204], ["Vlad and Niki", 151], ["Kids Diana Show", 139], ["Like Nastya", 134], ["WWE", 114], ["PewDiePie", 109], ["Blackpink", 102], ["Mark Rober", 89.6], ["BTS (Bangtan TV)", 86.9, "BTS"],
    ["Baby Shark (Pinkfong)", 85.6, "Lemon_shark"], ["Cristiano Ronaldo", 83.9], ["Justin Bieber", 79.9]
  ] },
  // Wikipedia, list of highest-grossing films, December 2026. Posters are not free to use, so the picture is the star.
  films: { name: 'Box office', q: 'Which movie made more money in cinemas?', unit: 'million US dollars', gap: 1.1, people: 1, items: [
    ["Avengers: Endgame", 2943, "Chris_Evans_(actor)"], ["Avatar", 2924, "Zoe_Saldaña"], ["Titanic", 2258, "Kate_Winslet"], ["Star Wars: The Force Awakens", 2068, "Daisy_Ridley"], ["Avengers: Infinity War", 2048, "Josh_Brolin"],
    ["Spider-Man: No Way Home", 1923, "Tom_Holland"], ["The Odyssey", 1813, "Matt_Damon"], ["Jurassic World", 1672, "Chris_Pratt"], ["The Avengers (2012)", 1519, "Scarlett_Johansson"], ["Furious 7", 1515, "Vin_Diesel"], ["Top Gun: Maverick", 1503, "Tom_Cruise"],
    ["Barbie", 1447, "Margot_Robbie"], ["Black Panther", 1347, "Chadwick_Boseman"], ["The last Harry Potter movie", 1342, "Daniel_Radcliffe"], ["Deadpool & Wolverine", 1338, "Ryan_Reynolds"], ["Beauty and the Beast (2017)", 1264, "Emma_Watson"],
    ["Iron Man 3", 1215, "Robert_Downey_Jr."], ["Aquaman", 1149, "Jason_Momoa"], ["Lord of the Rings: Return of the King", 1148, "Ian_McKellen"], ["Captain Marvel", 1128, "Brie_Larson"], ["Skyfall (James Bond)", 1109, "Daniel_Craig"],
    ["The Dark Knight Rises (Batman)", 1081, "Christian_Bale"], ["Joker", 1074, "Joaquin_Phoenix"], ["Pirates of the Caribbean 2", 1066, "Johnny_Depp"]
  ] },
  // Forbes, celebrity billionaires, March 2026
  celebs: { name: 'Celebrity fortunes', q: 'Who is richer?', unit: 'billion US dollars (Forbes 2026)', gap: 1.15, people: 1, items: [
    ["Steven Spielberg", 7.1], ["George Lucas", 5.2], ["Michael Jordan", 4.3], ["Oprah Winfrey", 3.2], ["Jay-Z", 2.8], ["Taylor Swift", 2], ["Kim Kardashian", 1.9], ["Magic Johnson", 1.6], ["Tiger Woods", 1.5], ["Tyler Perry", 1.4], ["LeBron James", 1.4],
    ["Arnold Schwarzenegger", 1.2], ["Jerry Seinfeld", 1.1], ["Roger Federer", 1.1], ["Rihanna", 1], ["Beyoncé", 1], ["Dr. Dre", 1]
  ] },
  // Forbes, December 1, 2026
  tycoons: { name: 'Billionaires', q: 'Who is richer?', unit: 'billion US dollars (Forbes, December 2026)', gap: 1.1, people: 1, items: [
    ["Elon Musk", 890], ["Jeff Bezos", 377], ["Larry Page (Google)", 244, "Larry_Page"], ["Mark Zuckerberg", 218], ["Michael Dell", 194], ["Warren Buffett", 158], ["Larry Ellison", 150]
  ] },
  // Forbes, highest-paid athletes, 2026
  paid: { name: 'Athlete pay', q: 'Which athlete made more money in the 2026 Forbes list?', unit: 'million US dollars', gap: 1.08, people: 1, items: [
    ["Cristiano Ronaldo", 300], ["Canelo Álvarez", 170], ["Lionel Messi", 140], ["LeBron James", 137.8], ["Shohei Ohtani", 127.6], ["Stephen Curry", 124.7], ["Jon Rahm", 107], ["Karim Benzema", 104], ["Kevin Durant", 103.8], ["Lewis Hamilton", 100]
  ] },
  // Wikipedia (RSSSF), July 19, 2026
  goals: { name: 'Career goals', q: 'Who has scored more career goals (July 2026)?', unit: 'goals', gap: 1.04, people: 1, items: [
    ["Cristiano Ronaldo", 994], ["Lionel Messi", 948], ["Ferenc Puskás", 802], ["Pelé", 778], ["Robert Lewandowski", 752], ["Gerd Müller", 735], ["Eusébio", 634], ["Luis Suárez", 612], ["Zlatan Ibrahimović", 582], ["Karim Benzema", 558], ["Harry Kane", 545]
  ] },
  // NBA regular season totals, retired players only, so they no longer change
  nba: { name: 'NBA points', q: 'Who scored more points in the NBA?', unit: 'career points', gap: 1.05, people: 1, items: [
    ["Kareem Abdul-Jabbar", 38387], ["Karl Malone", 36928], ["Kobe Bryant", 33643], ["Michael Jordan", 32292], ["Dirk Nowitzki", 31560], ["Shaquille O'Neal", 28596], ["Carmelo Anthony", 28289], ["Tim Duncan", 26496], ["Vince Carter", 25728], ["Allen Iverson", 24368],
    ["Dwyane Wade", 23165], ["Larry Bird", 21791], ["Tracy McGrady", 18381], ["Magic Johnson", 17707], ["Chris Bosh", 17189], ["Yao Ming", 9247], ["Dennis Rodman", 6683]
  ] },
  // Listed heights
  height: { name: 'Height', q: 'Who is taller?', unit: 'cm', diff: 4, people: 1, items: [
    ["Lionel Messi", 170], ["LeBron James", 206], ["Cristiano Ronaldo", 187], ["Erling Haaland", 195], ["Kylian Mbappé", 178], ["Mohamed Salah", 175], ["Shaquille O'Neal", 216], ["Victor Wembanyama", 224], ["Yao Ming", 229], ["Stephen Curry", 188],
    ["Tom Cruise", 170], ["Dwayne Johnson", 196], ["Kevin Hart", 157], ["Taylor Swift", 180], ["Lady Gaga", 155], ["Bruno Mars", 165], ["Daniel Radcliffe", 165], ["Shakira", 157], ["Usain Bolt", 195], ["Snoop Dogg", 193], ["Barack Obama", 187],
    ["Danny DeVito", 147], ["Zendaya", 178], ["Drake", 182, "Drake_(musician)"], ["Tom Holland", 173], ["Jackie Chan", 174], ["Arnold Schwarzenegger", 188]
  ] },
  // Birth years
  born: { name: 'Who was born first?', q: 'Who was born first?', unit: 'year', low: 1, diff: 2, people: 1, items: [
    ["Tom Cruise", 1962], ["Brad Pitt", 1963], ["Keanu Reeves", 1964], ["Jennifer Aniston", 1969], ["Jennifer Lopez", 1969], ["Leonardo DiCaprio", 1974], ["Will Smith", 1968], ["Adam Sandler", 1966], ["Paul Rudd", 1969], ["Shakira", 1977], ["Beyoncé", 1981],
    ["Eminem", 1972], ["Snoop Dogg", 1971], ["Cristiano Ronaldo", 1985], ["Lionel Messi", 1987], ["Rihanna", 1988], ["Drake", 1986, "Drake_(musician)"], ["Taylor Swift", 1989], ["Amr Diab", 1961], ["Nancy Ajram", 1983], ["Elissa", 1972, "Elissa_(singer)"],
    ["Kadim Al Sahir", 1957], ["Queen Rania", 1970, "Queen_Rania_of_Jordan"], ["Celine Dion", 1968], ["Shania Twain", 1965], ["Justin Trudeau", 1971], ["Ryan Reynolds", 1976], ["Gordon Ramsay", 1966], ["Morgan Freeman", 1937], ["Al Pacino", 1940],
    ["Harrison Ford", 1942], ["Madonna", 1958], ["Jackie Chan", 1954], ["Jim Carrey", 1962], ["George Clooney", 1961], ["Sandra Bullock", 1964], ["Cher", 1946], ["Mohamed Salah", 1992], ["Zendaya", 1996], ["Adel Emam", 1940], ["Mr. Bean (Rowan Atkinson)", 1955, "Rowan_Atkinson"]
  ] },
  // Year founded, launched or first sold
  first: { name: 'Which came first?', q: 'Which came first?', unit: 'year', low: 1, diff: 2, items: [
    ["The iPhone", 2007, "IPhone_(1st_generation)"], ["YouTube", 2005], ["Facebook", 2004], ["Instagram", 2010], ["ChatGPT", 2022], ["Netflix", 1997], ["Google", 1998], ["Amazon", 1994, "Amazon_(company)"], ["Snapchat", 2011], ["WhatsApp", 2009], ["Nintendo", 1889],
    ["Coca-Cola", 1886], ["Tim Hortons", 1964], ["IKEA", 1943], ["LEGO", 1932, "Lego"], ["Nutella", 1964], ["Barbie dolls", 1959, "Barbie"], ["Rubik's Cube", 1974], ["Monopoly", 1935, "Monopoly_(game)"], ["Oreo cookies", 1912, "Oreo"],
    ["McDonald's", 1940], ["Starbucks", 1971], ["Adidas", 1949], ["Toblerone", 1908], ["The Game Boy", 1989, "Game_Boy"], ["Pac-Man", 1980], ["The first PlayStation", 1994, "PlayStation_(console)"]
  ] },
  // UN Tourism figures for 2024, via World Population Review
  tourists: { name: 'Tourists', q: 'Which country gets more tourists a year?', unit: 'million visitors', gap: 1.12, items: [
    ["France", 102, "Eiffel_Tower"], ["Spain", 93.8, "Sagrada_Família"], ["The USA", 72.4, "Statue_of_Liberty"], ["Turkey", 60.6, "Cappadocia"], ["Italy", 57.7, "Colosseum"], ["Mexico", 45, "Chichen_Itza"], ["The UK", 41.8, "Tower_Bridge"], ["Germany", 37.5, "Neuschwanstein_Castle"],
    ["Japan", 36.9, "Mount_Fuji"], ["Greece", 36, "Santorini"], ["Thailand", 35.5, "Wat_Arun"], ["Saudi Arabia", 29.7, "Hegra_(Mada'in_Salih)"], ["Portugal", 29, "Belém_Tower"], ["India", 20.6, "Taj_Mahal"], ["Canada", 19.9, "Moraine_Lake"],
    ["Morocco", 17.4, "Chefchaouen"], ["Egypt", 15.8, "Great_Sphinx_of_Giza"], ["Tunisia", 10.3, "Sidi_Bou_Said"], ["Australia", 8.3, "Sydney_Opera_House"], ["Brazil", 6.8, "Christ_the_Redeemer_(statue)"], ["Jordan", 5.2, "Petra"]
  ] },
  // UN population estimates for 2025, rounded
  people: { name: 'Population', q: 'Which country has more people?', unit: 'million people', gap: 1.15, items: [
    ["Canada", 40, "Moraine_Lake"], ["Jordan", 11.5, "Petra"], ["Egypt", 118, "Great_Sphinx_of_Giza"], ["Morocco", 38, "Chefchaouen"], ["Lebanon", 5.8, "Raouché"], ["Saudi Arabia", 34.6, "Hegra_(Mada'in_Salih)"], ["Turkey", 87.7, "Cappadocia"], ["Germany", 84, "Neuschwanstein_Castle"],
    ["Spain", 48, "Sagrada_Família"], ["Australia", 27, "Sydney_Opera_House"], ["Brazil", 213, "Christ_the_Redeemer_(statue)"], ["Japan", 123, "Mount_Fuji"], ["Mexico", 132, "Chichen_Itza"], ["France", 66.7, "Eiffel_Tower"], ["Nigeria", 238, "Lagos"], ["Vietnam", 102, "Ha_Long_Bay"],
    ["Greece", 10, "Santorini"], ["Peru", 34.6, "Machu_Picchu"], ["Italy", 59, "Colosseum"], ["Iceland", 0.4, "Kirkjufell"], ["Tunisia", 12.3, "Sidi_Bou_Said"], ["India", 1464, "Taj_Mahal"], ["Portugal", 10.4, "Belém_Tower"]
  ] },
  // Straight line from downtown Toronto, worked out from map coordinates
  far: { name: 'Far from Toronto', q: 'Which is farther from Toronto?', unit: 'km in a straight line', gap: 1.07, items: [
    ["Montreal", 500],
    ["Vancouver", 3360],
    ["New York", 550, "New_York_City"],
    ["Miami", 1990],
    ["London", 5710],
    ["Paris", 6000],
    ["Amman", 9350],
    ["Dubai", 11070],
    ["Cairo", 9210],
    ["Istanbul", 8190],
    ["Casablanca", 6140],
    ["Tokyo", 10350],
    ["Sydney", 15570],
    ["Rio de Janeiro", 8270],
    ["Cancún", 2590],
    ["Los Angeles", 3490],
    ["Reykjavík", 4190],
    ["Rome", 7080],
    ["Halifax", 1260, "Halifax,_Nova_Scotia"],
    ["Cape Town", 13100],
    ["Bali", 15870],
    ["Buenos Aires", 8960],
    ["Havana", 2300],
    ["Calgary", 2710],
    ["Lisbon", 5730]
  ] },
  tall: { name: 'Tall things', q: 'Which is taller?', unit: 'm', gap: 1.08, items: [
    ["Burj Khalifa", 828], ["Shanghai Tower", 632], ["Makkah Clock Tower", 601, "The_Clock_Towers"], ["CN Tower", 553], ["Taipei 101", 508], ["Petronas Towers", 452], ["Empire State Building (with antenna)", 443, "Empire_State_Building"], ["Eiffel Tower", 330],
    ["The Shard, London", 310, "The_Shard"], ["Golden Gate Bridge", 227], ["Space Needle", 184], ["Great Pyramid of Giza", 139], ["Big Ben", 96], ["Taj Mahal", 73], ["Leaning Tower of Pisa", 57], ["Colosseum", 48], ["Christ the Redeemer", 38, "Christ_the_Redeemer_(statue)"],
    ["Hollywood Sign", 14], ["A giraffe", 5.5, "Giraffe"], ["Mount Everest", 8849], ["Mount Kilimanjaro", 5895], ["Mount Fuji", 3776]
  ] },
  fast: { name: 'Speed', q: 'Which is faster at top speed?', unit: 'km/h (about)', gap: 1.2, items: [
    ["Cheetah", 110], ["Peregrine falcon (diving)", 390, "Peregrine_falcon"], ["Horse", 88], ["Ostrich", 70, "Common_ostrich"], ["Giraffe", 60], ["House cat", 48, "Cat"], ["Usain Bolt", 44.7], ["Elephant", 40, "African_bush_elephant"], ["Hippo", 30, "Hippopotamus"],
    ["Penguin (swimming)", 36, "Gentoo_penguin"], ["Camel", 65, "Dromedary"], ["Giant tortoise", 0.3, "Galápagos_tortoise"], ["Formula 1 car", 370, "Formula_One_car"], ["Japanese bullet train", 320, "Shinkansen"], ["Passenger jet", 900, "Boeing_787_Dreamliner"], ["Chicken", 14]
  ] },
  // USDA FoodData Central, typical values
  food: { name: 'Calories', q: 'Same weight of each: which has more calories?', unit: 'kcal per 100 g', gap: 1.2, items: [
    ["Olive oil", 884], ["Butter", 717], ["Peanut butter", 588], ["Almonds", 579, "Almond"], ["Milk chocolate", 535], ["Croissant", 406], ["Falafel", 333], ["French fries", 312], ["Honey", 304], ["Dates", 277, "Date_palm"], ["Feta cheese", 264, "Feta"],
    ["Avocado", 160], ["Boiled egg", 155], ["Cooked white rice", 130, "Rice"], ["Ketchup", 101], ["Banana", 89], ["Apple", 52], ["Watermelon", 30], ["Cucumber", 15]
  ] }
};
export const slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const picOf = it => slug(it[2] || it[0]);

const shuffled = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
// far enough apart to be fair, close enough to be worth guessing
export function goodPair(d, x, y) {
  const a = x[1], b = y[1];
  if (d.diff) return Math.abs(a - b) >= d.diff && Math.abs(a - b) <= d.diff * 12;
  const r = Math.max(a, b) / Math.min(a, b); return r >= d.gap && r <= 4;
}
// n match-ups from n different topics. `seen` remembers topics, items and pairs, so the next round and the next night differ.
export function drawHilo(n, seen) {
  const keys = Object.keys(DECKS), out = [], busy = new Set();
  for (let i = 0; i < n; i++) {
    let left = keys.filter(k => !seen.has('d:' + k));
    if (!left.length) { keys.forEach(k => seen.delete('d:' + k)); const now = out.slice(-Math.min(out.length, keys.length - 1)).map(o => o.k); left = keys.filter(k => !now.includes(k)); }
    const k = shuffled(left)[0], d = DECKS[k], ik = x => `i:${k}:${x[0]}`, pk = (x, y) => 'p:' + k + ':' + [x[0], y[0]].sort().join('|');
    const pairs = []; const it = shuffled(d.items);
    for (let a = 0; a < it.length; a++) for (let b = a + 1; b < it.length; b++) if (goodPair(d, it[a], it[b])) pairs.push([it[a], it[b]]);
    const cost = ([x, y]) => (seen.has(pk(x, y)) ? 8 : 0) + (busy.has(picOf(x)) || busy.has(picOf(y)) || picOf(x) === picOf(y) ? 20 : 0) + (seen.has(ik(x)) ? 1 : 0) + (seen.has(ik(y)) ? 1 : 0);
    const best = shuffled(pairs).reduce((m, p) => { const c = cost(p); return c < m.c ? { c, p } : m; }, { c: 1e9 }).p, [x, y] = shuffled(best);
    seen.add('d:' + k).add(ik(x)).add(ik(y)).add(pk(x, y)); busy.add(picOf(x)).add(picOf(y));
    if (d.items.filter(z => !seen.has(ik(z))).length < 2) d.items.forEach(z => seen.delete(ik(z)));
    out.push({ k, d, x, y });
  }
  return out;
}
