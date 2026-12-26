// Guess the Song: which kind of music each song is, plus more songs so every kind has plenty.
// A round can stick to one kind, or mix them. A mixed round takes at most one movie song.
export const SONG_KINDS = [
  ['mix', 'Mixed'], ['hits', 'Top hits'], ['pop', 'Pop'], ['rock', 'Rock'], ['hiphop', 'Hip hop and R&B'],
  ['throwback', 'Throwbacks'], ['arabic', 'Arabic'], ['movies', 'Movies and Disney']
];

const K = {
  hits: ['Blinding Lights', 'Shape of You', 'Dance Monkey', 'Bad Guy', 'Levitating', 'Flowers', 'As It Was', 'Cruel Summer', 'Espresso', 'APT.', 'Die With a Smile',
    'Watermelon Sugar', 'Stay', 'Peaches', 'Good 4 U', 'drivers license', 'Anti-Hero', 'Easy On Me', 'Save Your Tears', 'Starboy', 'Heat Waves', 'Old Town Road',
    'Sunflower', 'Despacito', 'Believer', 'Counting Stars', 'Perfect', 'Thinking Out Loud', 'Sorry', 'Cheap Thrills', "Can't Stop the Feeling!", 'Hello',
    'Shake It Off', 'Blank Space', 'Uptown Funk', 'Happy', 'Birds of a Feather', 'Lose Control', 'A Bar Song (Tipsy)', 'Beautiful Things', 'Greedy',
    'Vampire', 'Kill Bill', 'Unholy', 'Calm Down', 'Shivers', 'Bad Habits', 'Montero (Call Me By Your Name)', 'Dynamite', 'Señorita', 'Circles', 'Rockstar',
    "Don't Start Now", 'Physical', 'Senorita', 'Industry Baby', 'Running Up That Hill (A Deal with God)', 'Paint the Town Red', 'Houdini', 'Too Sweet'],
  pop: ['Waka Waka', "Wavin' Flag", 'Rolling in the Deep', 'I Gotta Feeling', 'Party Rock Anthem', 'Firework', 'Roar', 'Call Me Maybe', 'Baby', 'Gangnam Style',
    "Hips Don't Lie", 'Rather Be', 'Love Story', 'Someone Like You', 'Halo', 'Diamonds', 'Poker Face', '24K Magic', 'Just the Way You Are', 'Grenade',
    'Shut Up and Dance', 'Wake Me Up', 'Titanium', 'Chandelier', 'Toxic', '...Baby One More Time', 'Bad Romance', 'Since U Been Gone', 'Hey Ya!',
    'Rolling in the Deep', 'Moves Like Jagger', 'Viva la Vida', 'Somebody That I Used to Know', 'Royals', 'Treasure', 'Problem', 'Stronger'],
  rock: ['Bohemian Rhapsody', 'Seven Nation Army', 'Mr. Brightside', 'Yellow', 'Remember the Name', 'Pompeii', 'Radioactive', 'Demons', 'Eye of the Tiger',
    'We Will Rock You', "Don't Stop Me Now", "Livin' on a Prayer", "Don't Stop Believin'", 'Smells Like Teen Spirit', 'Sweet Child O\' Mine', 'Back in Black',
    'Hotel California', 'Thunderstruck', 'Highway to Hell', 'In the End', 'Numb', 'Boulevard of Broken Dreams', 'Wonderwall', 'Use Somebody',
    'Somebody Told Me', 'Uprising', 'Feel Good Inc.', 'Fix You', 'Sweet Home Alabama', 'Another One Bites the Dust', 'Enter Sandman', 'Basket Case',
    'Sugar, We\'re Goin Down', 'Welcome to the Black Parade', 'Kryptonite', 'Iris', 'Zombie', 'Everlong', 'Californication', 'Thunder'],
  hiphop: ['Hotline Bling', 'Single Ladies', 'Umbrella', 'Lose Yourself', 'In da Club', 'HUMBLE.', "God's Plan", 'Crazy in Love', 'Gold Digger', 'Empire State of Mind',
    'SICKO MODE', 'Hey Ya!', 'No Diggity', 'Yeah!', 'Without Me', 'Stan', 'Love the Way You Lie', 'Super Bass', 'Work', 'Say So', 'Savage Love', 'Mask Off',
    'All of the Lights', 'Ms. Jackson', 'California Love', 'Gangsta\'s Paradise', 'Hips Don\'t Lie', 'Not Like Us', 'Rich Flex', 'Lovin On Me', 'Kiss Me More'],
  throwback: ['Thriller', 'Billie Jean', 'Dancing Queen', 'Sweet Caroline', 'September', 'Africa', 'Beat It', 'Mamma Mia', 'Take On Me', 'Never Gonna Give You Up',
    'I Wanna Dance with Somebody (Who Loves Me)', 'Girls Just Want to Have Fun', 'Wake Me Up Before You Go-Go', 'Livin\' la Vida Loca', 'Macarena',
    'Billie Jean', 'Like a Prayer', 'Stayin\' Alive', 'I Will Survive', 'Le Freak', 'Superstition', 'Every Breath You Take', 'Don\'t You (Forget About Me)',
    'Wannabe', 'Bye Bye Bye', 'I Want It That Way', 'No Scrubs', 'Waterfalls', 'Barbie Girl', 'Blue (Da Ba Dee)', 'Mambo No. 5 (A Little Bit Of...)'],
  arabic: ['Tamally Maak', 'Nour El Ain', '3 Daqat', 'Ya Lili', 'Boshret Kheir', 'Enta Omri', 'Ah W Noss', 'Ya Tabtab', 'Lm3allem', 'Inta Eih', 'Ya Rayah',
    'Didi', 'Aicha', 'Sidi Mansour', 'Ana La Habibi', 'Ya Ana Ya Ana', 'Ah Ya Leil', 'Ya Bent El Sultan'],
  movies: ['Let It Go', "How Far I'll Go", "We Don't Talk About Bruno", 'Surface Pressure', "You're Welcome", 'Under the Sea', 'Hakuna Matata', 'A Whole New World',
    'Into the Unknown', 'Golden', 'Shallow', 'My Heart Will Go On', 'Circle of Life', 'Remember Me', 'This Is Me', 'Shallow', 'Speechless', 'Soda Pop']
};
export const SONG_CAT = {};
for (const [k, list] of Object.entries(K)) for (const t of list) SONG_CAT[t] ||= k;
export const songCat = title => SONG_CAT[title] || 'pop';

// More songs, so each kind has a good spread (title, artist)
export const EXTRA_SONGS = [
  ['Birds of a Feather', 'Billie Eilish'], ['Lose Control', 'Teddy Swims'], ['A Bar Song (Tipsy)', 'Shaboozey'], ['Beautiful Things', 'Benson Boone'],
  ['Greedy', 'Tate McRae'], ['Vampire', 'Olivia Rodrigo'], ['Kill Bill', 'SZA'], ['Unholy', 'Sam Smith & Kim Petras'], ['Calm Down', 'Rema & Selena Gomez'],
  ['Shivers', 'Ed Sheeran'], ['Bad Habits', 'Ed Sheeran'], ['Dynamite', 'BTS'], ['Señorita', 'Shawn Mendes & Camila Cabello'], ['Circles', 'Post Malone'],
  ["Don't Start Now", 'Dua Lipa'], ['Industry Baby', 'Lil Nas X & Jack Harlow'], ['Paint the Town Red', 'Doja Cat'], ['Houdini', 'Dua Lipa'], ['Too Sweet', 'Hozier'],
  ['Toxic', 'Britney Spears'], ['...Baby One More Time', 'Britney Spears'], ['Bad Romance', 'Lady Gaga'], ['Since U Been Gone', 'Kelly Clarkson'],
  ['Moves Like Jagger', 'Maroon 5 ft. Christina Aguilera'], ['Somebody That I Used to Know', 'Gotye ft. Kimbra'], ['Royals', 'Lorde'], ['Treasure', 'Bruno Mars'],
  ['Stronger', 'Kanye West'],
  ['Smells Like Teen Spirit', 'Nirvana'], ["Sweet Child O' Mine", "Guns N' Roses"], ['Back in Black', 'AC/DC'], ['Hotel California', 'Eagles'], ['Thunderstruck', 'AC/DC'],
  ['In the End', 'Linkin Park'], ['Numb', 'Linkin Park'], ['Boulevard of Broken Dreams', 'Green Day'], ['Wonderwall', 'Oasis'], ['Use Somebody', 'Kings of Leon'],
  ['Uprising', 'Muse'], ['Feel Good Inc.', 'Gorillaz'], ['Fix You', 'Coldplay'], ['Another One Bites the Dust', 'Queen'], ['Enter Sandman', 'Metallica'],
  ['Basket Case', 'Green Day'], ["Sugar, We're Goin Down", 'Fall Out Boy'], ['Welcome to the Black Parade', 'My Chemical Romance'], ['Iris', 'Goo Goo Dolls'],
  ['Zombie', 'The Cranberries'], ['Everlong', 'Foo Fighters'], ['Californication', 'Red Hot Chili Peppers'], ['Thunder', 'Imagine Dragons'],
  ['Lose Yourself', 'Eminem'], ['In da Club', '50 Cent'], ['HUMBLE.', 'Kendrick Lamar'], ["God's Plan", 'Drake'], ['Crazy in Love', 'Beyoncé ft. Jay-Z'],
  ['Gold Digger', 'Kanye West ft. Jamie Foxx'], ['Empire State of Mind', 'Jay-Z ft. Alicia Keys'], ['SICKO MODE', 'Travis Scott'], ['Hey Ya!', 'OutKast'],
  ['No Diggity', 'Blackstreet ft. Dr. Dre'], ['Yeah!', 'Usher ft. Lil Jon & Ludacris'], ['Without Me', 'Eminem'], ['Love the Way You Lie', 'Eminem ft. Rihanna'],
  ['Super Bass', 'Nicki Minaj'], ['Work', 'Rihanna ft. Drake'], ['Say So', 'Doja Cat'], ['Mask Off', 'Future'], ['All of the Lights', 'Kanye West'],
  ['Ms. Jackson', 'OutKast'], ["Gangsta's Paradise", 'Coolio ft. L.V.'], ['Not Like Us', 'Kendrick Lamar'], ['Kiss Me More', 'Doja Cat ft. SZA'],
  ['I Wanna Dance with Somebody (Who Loves Me)', 'Whitney Houston'], ['Girls Just Want to Have Fun', 'Cyndi Lauper'], ['Wake Me Up Before You Go-Go', 'Wham!'],
  ["Livin' la Vida Loca", 'Ricky Martin'], ['Macarena', 'Los del Río'], ['Like a Prayer', 'Madonna'], ["Stayin' Alive", 'Bee Gees'], ['I Will Survive', 'Gloria Gaynor'],
  ['Superstition', 'Stevie Wonder'], ['Every Breath You Take', 'The Police'], ["Don't You (Forget About Me)", 'Simple Minds'], ['Wannabe', 'Spice Girls'],
  ['Bye Bye Bye', 'NSYNC'], ['I Want It That Way', 'Backstreet Boys'], ['No Scrubs', 'TLC'], ['Waterfalls', 'TLC'], ['Barbie Girl', 'Aqua'],
  ['Blue (Da Ba Dee)', 'Eiffel 65'],
  ['My Heart Will Go On', 'Céline Dion'], ['Circle of Life', 'Carmen Twillie (The Lion King)'], ['This Is Me', 'Keala Settle (The Greatest Showman)']
];
