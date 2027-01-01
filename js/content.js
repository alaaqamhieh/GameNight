// Midnight Rounds built-in content. All questions written for this app.
import { MORE2_TRIVIA, MORE2_HILO, MORE2_BALLPARK, MORE2_PINS, MORE2_CLUES, MORE2_CULTURES, MORE2_GROUPS, MORE2_SONGS, MORE2_SONG_ALT } from './content-more2.js';
import { EXTRA_SONGS } from './song-cats.js';
import { MORE_TRIVIA, MORE_HILO, MORE_BALLPARK, MORE_PINS, MORE_CLUES, MORE_CULTURES, MORE_GROUPS, MORE_SONGS, MORE_SONG_ALT, MORE_BUZZ } from './content-more.js';
// Trivia format: [question, correct, wrong1, wrong2, wrong3]
export const TRIVIA = {
  "General knowledge": {
    easy: [
      ["How many days are in a leap year?", "366", "365", "364", "367"],
      ["How many colours are in a rainbow?", "7", "6", "8", "5"],
      ["Which shape has three sides?", "Triangle", "Square", "Pentagon", "Hexagon"],
      ["How many minutes are in an hour?", "60", "100", "30", "90"],
      ["What do bees make?", "Honey", "Milk", "Silk", "Wax paper"]
    ],
    medium: [
      ["How many sides does a hexagon have?", "6", "5", "7", "8"],
      ["How many keys does a standard piano have?", "88", "76", "92", "64"],
      ["Which is the most widely spoken native language in the world?", "Mandarin Chinese", "English", "Spanish", "Hindi"],
      ["How many players are on a basketball team on the court?", "5", "6", "7", "4"],
      ["What colour do you get by mixing blue and yellow?", "Green", "Purple", "Orange", "Brown"]
    ],
    hard: [
      ["How many bones are in the adult human body?", "206", "186", "226", "256"],
      ["What is the only letter that doesn't appear in any U.S. state name?", "Q", "Z", "X", "J"],
      ["Which number is a Roman numeral 'D'?", "500", "50", "1000", "100"],
      ["How many seconds are in a day?", "86,400", "36,000", "72,000", "64,800"],
      ["What is the smallest prime number?", "2", "1", "3", "0"]
    ]
  },
  "Science & nature": {
    easy: [
      ["Which planet is known as the Red Planet?", "Mars", "Venus", "Jupiter", "Mercury"],
      ["What gas do plants take in from the air?", "Carbon dioxide", "Oxygen", "Helium", "Nitrogen"],
      ["What is frozen water called?", "Ice", "Steam", "Fog", "Dew"],
      ["Which is the closest star to Earth?", "The Sun", "Polaris", "Sirius", "Alpha Centauri"],
      ["How many legs does a spider have?", "8", "6", "10", "12"]
    ],
    medium: [
      ["What is the hardest natural substance?", "Diamond", "Granite", "Quartz", "Iron"],
      ["How many hearts does an octopus have?", "3", "1", "2", "4"],
      ["What is the chemical symbol for gold?", "Au", "Ag", "Go", "Gd"],
      ["What is the largest organ of the human body?", "Skin", "Liver", "Lungs", "Brain"],
      ["Which planet is the largest in our solar system?", "Jupiter", "Saturn", "Neptune", "Earth"]
    ],
    hard: [
      ["Roughly how fast does light travel?", "300,000 km per second", "30,000 km per second", "3,000 km per second", "3 million km per second"],
      ["Which element has the chemical symbol 'Fe'?", "Iron", "Lead", "Fluorine", "Tin"],
      ["What part of the cell holds most of its DNA?", "Nucleus", "Membrane", "Ribosome", "Cytoplasm"],
      ["Which planet spins on its side, almost tipped over?", "Uranus", "Neptune", "Mars", "Venus"],
      ["What is the most common gas in Earth's air?", "Nitrogen", "Oxygen", "Carbon dioxide", "Argon"]
    ]
  },
  "Geography": {
    easy: [
      ["What is the largest ocean on Earth?", "Pacific", "Atlantic", "Indian", "Arctic"],
      ["Which is the largest country by area?", "Russia", "Canada", "China", "United States"],
      ["Which continent is Egypt in?", "Africa", "Asia", "Europe", "South America"],
      ["Which city is home to the Eiffel Tower?", "Paris", "Rome", "London", "Madrid"],
      ["What is the capital of Japan?", "Tokyo", "Kyoto", "Osaka", "Seoul"]
    ],
    medium: [
      ["Which city sits on two continents?", "Istanbul", "Cairo", "Moscow", "Athens"],
      ["What is the smallest country in the world?", "Vatican City", "Monaco", "San Marino", "Malta"],
      ["What is the capital of Australia?", "Canberra", "Sydney", "Melbourne", "Perth"],
      ["Which desert is the largest hot desert?", "Sahara", "Gobi", "Kalahari", "Mojave"],
      ["Which country has the longest coastline?", "Canada", "Australia", "Russia", "Indonesia"]
    ],
    hard: [
      ["Which country has the most time zones, counting its overseas territories?", "France", "Russia", "United States", "China"],
      ["Which African country has the most pyramids?", "Sudan", "Egypt", "Libya", "Ethiopia"],
      ["What is the longest mountain range above water?", "Andes", "Himalayas", "Rockies", "Alps"],
      ["Which country is home to the historic city of Timbuktu?", "Mali", "Niger", "Chad", "Senegal"],
      ["What is the capital of New Zealand?", "Wellington", "Auckland", "Christchurch", "Queenstown"]
    ]
  },
  "Movies & cartoons": {
    easy: [
      ["What is the snowman's name in Frozen?", "Olaf", "Sven", "Kristoff", "Hans"],
      ["What kind of animal is Simba?", "Lion", "Tiger", "Cheetah", "Leopard"],
      ["Which film's song is 'Hakuna Matata'?", "The Lion King", "Aladdin", "Moana", "Tarzan"],
      ["What colour is Shrek?", "Green", "Blue", "Purple", "Orange"],
      ["Who lives in a pineapple under the sea?", "SpongeBob", "Patrick", "Nemo", "Squidward"]
    ],
    medium: [
      ["In Finding Nemo, what kind of fish is Dory?", "Blue tang", "Clownfish", "Pufferfish", "Angelfish"],
      ["In Toy Story, what is the name of the boy who owns the toys?", "Andy", "Sid", "Billy", "Max"],
      ["Which city is Ratatouille set in?", "Paris", "Rome", "Lyon", "Brussels"],
      ["What is the name of the demigod in Moana?", "Maui", "Tamatoa", "Kai", "Tui"],
      ["In Aladdin, what is the name of Jafar's parrot?", "Iago", "Abu", "Rajah", "Zazu"]
    ],
    hard: [
      ["What holds Carl's house up in the film Up?", "Balloons", "Kites", "A blimp", "Birds"],
      ["What is the name of the robot who cleans Earth in a 2008 Pixar film?", "WALL-E", "EVE", "Baymax", "Bolt"],
      ["In Inside Out, which emotion is blue?", "Sadness", "Fear", "Disgust", "Anger"],
      ["What is the name of the toy cowboy in Toy Story?", "Woody", "Jessie", "Buzz", "Bullseye"],
      ["In Zootopia, what kind of animal is Judy Hopps?", "Rabbit", "Fox", "Sheep", "Mouse"]
    ]
  },
  "Food & drink": {
    easy: [
      ["What is the main ingredient in hummus?", "Chickpeas", "Lentils", "Peas", "Beans"],
      ["Which fruit is used to make guacamole?", "Avocado", "Lime", "Mango", "Kiwi"],
      ["Which country is pizza originally from?", "Italy", "France", "Greece", "USA"],
      ["What is the main ingredient in an omelette?", "Eggs", "Milk", "Flour", "Cheese"],
      ["What is tofu made from?", "Soybeans", "Rice", "Wheat", "Corn"]
    ],
    medium: [
      ["Poutine comes from which Canadian province?", "Quebec", "Ontario", "Nova Scotia", "Alberta"],
      ["Saffron comes from which flower?", "Crocus", "Rose", "Tulip", "Lily"],
      ["Which country is famous for kimchi?", "Korea", "Japan", "Thailand", "Vietnam"],
      ["What is the main ingredient in traditional tabbouleh?", "Parsley", "Rice", "Lettuce", "Spinach"],
      ["Which spice gives curry its yellow colour?", "Turmeric", "Cumin", "Paprika", "Cinnamon"]
    ],
    hard: [
      ["The Hawaiian pizza was invented in which country?", "Canada", "USA", "Italy", "Australia"],
      ["Couscous is traditionally made from what?", "Semolina", "Rice", "Corn", "Barley"],
      ["Which tangy red spice is mixed into za'atar?", "Sumac", "Paprika", "Chili", "Saffron"],
      ["Which nut is used to make marzipan?", "Almond", "Walnut", "Cashew", "Hazelnut"],
      ["What fruit is a 'Granny Smith'?", "Apple", "Pear", "Plum", "Grape"]
    ]
  },
  "Animals": {
    easy: [
      ["What is the fastest land animal?", "Cheetah", "Lion", "Horse", "Gazelle"],
      ["What is a baby kangaroo called?", "Joey", "Kit", "Cub", "Calf"],
      ["Which animal is known for its black and white stripes?", "Zebra", "Panda", "Skunk", "Tiger"],
      ["What is the largest animal on Earth?", "Blue whale", "Elephant", "Giraffe", "Shark"],
      ["Which bird is a symbol of peace?", "Dove", "Eagle", "Crow", "Parrot"]
    ],
    medium: [
      ["How many humps does a dromedary camel have?", "1", "2", "3", "0"],
      ["What is a group of lions called?", "Pride", "Pack", "Herd", "School"],
      ["Which mammal can truly fly?", "Bat", "Flying squirrel", "Sugar glider", "Lemur"],
      ["What do pandas mostly eat?", "Bamboo", "Fish", "Berries", "Grass"],
      ["Which animal has the longest neck?", "Giraffe", "Ostrich", "Camel", "Llama"]
    ],
    hard: [
      ["Which bird can fly backwards?", "Hummingbird", "Sparrow", "Swallow", "Owl"],
      ["What is a group of crows called?", "A murder", "A parliament", "A flock", "A gaggle"],
      ["How many stomach chambers does a cow have?", "4", "2", "3", "1"],
      ["Which animal sleeps standing up?", "Horse", "Dog", "Cat", "Rabbit"],
      ["A group of owls is called a what?", "Parliament", "Murder", "Pod", "Troop"]
    ]
  },
  "History": {
    easy: [
      ["Who was the first person to walk on the Moon?", "Neil Armstrong", "Buzz Aldrin", "Yuri Gagarin", "John Glenn"],
      ["Which ancient people built the pyramids of Giza?", "Egyptians", "Romans", "Greeks", "Persians"],
      ["What did the Wright brothers invent?", "The airplane", "The car", "The telephone", "The light bulb"],
      ["Which ship sank in 1912 after hitting an iceberg?", "Titanic", "Lusitania", "Britannic", "Endeavour"],
      ["Who painted the Mona Lisa?", "Leonardo da Vinci", "Michelangelo", "Picasso", "Van Gogh"]
    ],
    medium: [
      ["In what year did the Berlin Wall fall?", "1989", "1991", "1985", "1979"],
      ["Which empire built the Colosseum?", "Roman", "Greek", "Ottoman", "Persian"],
      ["Who invented the telephone?", "Alexander Graham Bell", "Thomas Edison", "Nikola Tesla", "Samuel Morse"],
      ["In which year did the first person go to space?", "1961", "1969", "1957", "1965"],
      ["Which city was the capital of the Umayyad Caliphate?", "Damascus", "Baghdad", "Cairo", "Cordoba"]
    ],
    hard: [
      ["Which city was home to the Abbasid 'House of Wisdom'?", "Baghdad", "Damascus", "Cairo", "Isfahan"],
      ["The scholar Al-Khwarizmi gave his name to which word?", "Algorithm", "Algebra", "Alchemy", "Almanac"],
      ["In what year did Canada become a country?", "1867", "1776", "1901", "1931"],
      ["Who founded Al-Qarawiyyin in Fez, one of the oldest universities?", "Fatima al-Fihri", "Ibn Sina", "Ibn Battuta", "Ibn Khaldun"],
      ["Which Spanish city is home to the Alhambra palace?", "Granada", "Seville", "Toledo", "Valencia"]
    ]
  },
  "Sports": {
    easy: [
      ["How many players does a soccer team have on the field?", "11", "10", "9", "12"],
      ["Which sport uses a shuttlecock?", "Badminton", "Tennis", "Squash", "Padel"],
      ["Which country won the 2022 FIFA World Cup?", "Argentina", "France", "Brazil", "Croatia"],
      ["In which sport do you score a 'strike'?", "Bowling", "Golf", "Tennis", "Swimming"],
      ["How many rings are on the Olympic flag?", "5", "4", "6", "7"]
    ],
    medium: [
      ["Which country has won the most men's FIFA World Cups?", "Brazil", "Germany", "Italy", "Argentina"],
      ["How long is a regular NBA quarter?", "12 minutes", "10 minutes", "15 minutes", "20 minutes"],
      ["Padel doubles is played by how many people at once?", "4", "2", "6", "3"],
      ["In which year did the Toronto Raptors win their first NBA title?", "2019", "2016", "2021", "2014"],
      ["Basketball was invented by a man from which country?", "Canada", "USA", "England", "Australia"]
    ],
    hard: [
      ["Which team became the first from Africa to reach a men's World Cup semi-final, in 2022?", "Morocco", "Senegal", "Cameroon", "Ghana"],
      ["How many minutes is a standard soccer match, not counting stoppage time?", "90", "80", "100", "120"],
      ["Which country hosted the 2022 FIFA World Cup?", "Qatar", "Russia", "UAE", "Saudi Arabia"],
      ["In tennis, what is a score of zero called?", "Love", "Nil", "Duck", "Zero"],
      ["How many holes are in a standard round of golf?", "18", "9", "12", "24"]
    ]
  },
  "New Year around the world": {
    easy: [
      ["In which city does the famous New Year's ball drop in Times Square?", "New York", "Chicago", "Los Angeles", "Toronto"],
      ["How many months are in a year?", "12", "10", "13", "11"],
      ["What do people usually count down from at New Year's?", "10", "100", "5", "60"],
      ["Which month does the year start with?", "January", "December", "March", "September"],
      ["What lights up the sky at many New Year's parties?", "Fireworks", "Lanterns", "Lasers", "Candles"]
    ],
    medium: [
      ["In Spain, how many grapes do people eat at midnight?", "12", "7", "10", "24"],
      ["The 2027 Lunar New Year is the Year of which animal?", "Goat", "Horse", "Dragon", "Rooster"],
      ["Hogmanay is the New Year's celebration in which country?", "Scotland", "Ireland", "Wales", "Norway"],
      ["Which month starts the Islamic New Year?", "Muharram", "Ramadan", "Shawwal", "Rajab"],
      ["Which country is home to Sydney's famous harbour fireworks?", "Australia", "New Zealand", "UK", "South Africa"]
    ],
    hard: [
      ["Which country's islands are among the first to welcome the New Year?", "Kiribati", "Japan", "New Zealand", "Fiji"],
      ["Which calendar do most countries use today?", "Gregorian", "Julian", "Lunar", "Mayan"],
      ["Nowruz, the Persian New Year, falls near which event?", "The spring equinox", "The winter solstice", "The first snow", "The harvest moon"],
      ["Which Roman god with two faces gave January its name?", "Janus", "Jupiter", "Juno", "Mars"],
      ["In Denmark, people traditionally smash what on friends' doors at New Year?", "Old dishes", "Eggs", "Pumpkins", "Ice"]
    ]
  },
  "Brain teasers": {
    easy: [
      ["What has hands but can't clap?", "A clock", "A glove", "A tree", "A dog"],
      ["What gets wetter the more it dries?", "A towel", "A sponge", "Rain", "Soap"],
      ["What has keys but can't open locks?", "A piano", "A janitor", "A door", "A car"],
      ["What has a neck but no head?", "A bottle", "A snake", "A giraffe", "A lamp"],
      ["What goes up but never comes down?", "Your age", "A balloon", "Smoke", "A rocket"]
    ],
    medium: [
      ["If you have 3 apples and take away 2, how many do you have?", "2", "1", "3", "0"],
      ["What comes next: 1, 1, 2, 3, 5, 8, ...?", "13", "11", "12", "16"],
      ["What can you catch but not throw?", "A cold", "A ball", "A fish", "A bus"],
      ["Which month has 28 days?", "All of them", "February", "None", "Only leap years"],
      ["What has many teeth but can't bite?", "A comb", "A shark", "A dog", "A crocodile"]
    ],
    hard: [
      ["A bat and ball cost $1.10. The bat costs $1 more than the ball. How much is the ball?", "5 cents", "10 cents", "15 cents", "1 cent"],
      ["What comes next: 2, 6, 12, 20, 30, ...?", "42", "40", "36", "44"],
      ["How many times can you subtract 5 from 25?", "Once", "5 times", "4 times", "Never"],
      ["The more you take, the more you leave behind. What are they?", "Footsteps", "Coins", "Photos", "Breaths"],
      ["Which word becomes shorter when you add two letters to it?", "Short", "Long", "Small", "Brief"]
    ]
  }
};

// Higher or lower: [A label, A value, B label, B value, question, unit]
export const HILO = [
  ["Burj Khalifa", 828, "CN Tower", 553, "Which is taller?", "m"],
  ["Ontario", 1076395, "Egypt", 1010408, "Which is bigger by area?", "km²"],
  ["Canada", 41, "Morocco", 37, "Which has more people?", "million people"],
  ["Mount Everest", 8849, "K2", 8611, "Which mountain is taller?", "m"],
  ["Cheetah", 110, "Ostrich", 70, "Which runs faster?", "km/h top speed"],
  ["Keys on a piano", 88, "Bones in your body", 206, "Which number is bigger?", ""],
  ["YouTube founded", 2005, "First iPhone", 2007, "Which came first?", "year", "low"],
  ["Eiffel Tower", 330, "Statue of Liberty (with pedestal)", 93, "Which is taller?", "m"],
  ["Brazil's World Cup wins", 5, "Germany's World Cup wins", 4, "Which is more?", "titles"],
  ["Great Pyramid of Giza (original)", 146, "Big Ben's tower", 96, "Which is taller?", "m"],
  ["Jupiter's diameter", 139820, "Saturn's diameter", 116460, "Which planet is wider?", "km"],
  ["Seconds in an hour", 3600, "Days in ten years", 3652, "Which number is bigger?", ""],
  ["Steps up the CN Tower", 1776, "Stairs to the Eiffel Tower's 2nd floor", 674, "Which climb has more steps?", "steps"],
  ["Titanic sank", 1912, "First Tour de France", 1903, "Which came first?", "year", "low"],
  ["Blue whale length", 30, "School bus length", 12, "Which is longer?", "m"],
  ["Toronto Raptors' first NBA title", 2019, "Toronto Blue Jays' first World Series", 1992, "Which came first?", "year", "low"]
];

// Ballpark: [question, answer, unit]
export const BALLPARK = [
  ["How tall is the Burj Khalifa, in metres?", 828, "m"],
  ["How tall is the CN Tower, in metres?", 553, "m"],
  ["How many countries are members of the United Nations?", 193, "countries"],
  ["How many minutes are in one week?", 10080, "minutes"],
  ["How tall is Mount Everest, in metres?", 8849, "m"],
  ["In what year was the first FIFA World Cup played?", 1930, ""],
  ["How far is the Moon from Earth on average, in km?", 384400, "km"],
  ["How many steps are on the CN Tower's stairs?", 1776, "steps"],
  ["How many time zones does Canada have?", 6, "zones"],
  ["How many bones are in the adult human body?", 206, "bones"],
  ["In what year did the Titanic sink?", 1912, ""],
  ["How many chapters (surahs) are in the Quran?", 114, "surahs"],
  ["How many hours are in a year (not a leap year)?", 8760, "hours"],
  ["How many squares are on a chessboard?", 64, "squares"],
  ["How many moons does Saturn have, as counted in 2025?", 274, "moons"],
  ["How tall is the Eiffel Tower, in metres?", 330, "m"]
];

// Pin drop: [clue, answer name, lat, lon]
export const PINS = {
  "Landmarks": [
    ["Rose-red city carved into cliffs, with a famous Treasury", "Petra, Jordan", 30.3285, 35.4444],
    ["Huge waterfalls on a border, with boats that sail into the mist", "Niagara Falls", 43.0896, -79.0849],
    ["The tallest building in the world", "Burj Khalifa, Dubai", 25.1972, 55.2744],
    ["An ancient Inca citadel high in the Andes", "Machu Picchu, Peru", -13.1631, -72.545],
    ["A white marble mausoleum built for a beloved wife", "Taj Mahal, Agra", 27.1751, 78.0421],
    ["An opera house shaped like sails on a harbour", "Sydney Opera House", -33.8568, 151.2153],
    ["A giant statue with open arms above a beach city", "Christ the Redeemer, Rio", -22.9519, -43.2105],
    ["The last standing wonder of the ancient world", "Great Pyramid of Giza", 29.9792, 31.1342],
    ["A city painted in shades of blue in the Rif mountains", "Chefchaouen, Morocco", 35.1688, -5.2636],
    ["Turquoise glacier lakes and Rocky Mountain peaks", "Banff, Alberta", 51.1784, -115.5708],
    ["A city where you can watch the Northern Lights from downtown", "Yellowknife, Canada", 62.454, -114.3718],
    ["A mosque-cathedral with a forest of red and white arches", "Córdoba, Spain", 37.8789, -4.7794],
    ["A red palace on a hill with famous fountains and gardens", "Alhambra, Granada", 37.1761, -3.5881],
    ["A flat-topped mountain overlooking a city at Africa's southern tip", "Table Mountain, Cape Town", -33.9628, 18.4098]
  ],
  "Where's this dish from?": [
    ["Poutine: fries, cheese curds and gravy", "Quebec, Canada", 46.8139, -71.208],
    ["Paella: saffron rice in a wide pan", "Valencia, Spain", 39.4699, -0.3763],
    ["Pizza Margherita", "Naples, Italy", 40.8518, 14.2681],
    ["Pho: rice noodle soup with herbs", "Hanoi, Vietnam", 21.0278, 105.8342],
    ["Feijoada: black bean and meat stew", "Brazil", -15.7939, -47.8828],
    ["Kimchi: spicy fermented cabbage", "Korea", 37.5665, 126.978],
    ["Tacos al pastor", "Mexico City", 19.4326, -99.1332],
    ["Mansaf: lamb and rice with jameed sauce", "Jordan", 31.9454, 35.9284],
    ["Sushi", "Japan", 35.6762, 139.6503]
  ],
  "Where's this dog from?": [
    ["Chihuahua", "Chihuahua, Mexico", 28.6353, -106.0889],
    ["Dalmatian", "Dalmatia, Croatia", 43.5081, 16.4402],
    ["Labrador Retriever (bred on this island)", "Newfoundland, Canada", 47.5615, -52.7126],
    ["Pomeranian", "Pomerania, on the Baltic coast", 54.0, 15.0],
    ["Bernese Mountain Dog", "Bern, Switzerland", 46.948, 7.4474],
    ["Shiba Inu", "Japan", 36.2048, 138.2529],
    ["Pekingese", "Beijing, China", 39.9042, 116.4074],
    ["Afghan Hound", "Afghanistan", 34.5553, 69.2075],
    ["Siberian Husky", "Chukotka, Siberia", 64.7337, 177.5089]
  ]
};

// Emoji decode, grouped by topic: [emojis, answer, hint, ...alt answers]
// The hint shows on phones as "It's a <hint>", so keep it a noun that starts with a consonant.
// Food clues avoid the dish's own emoji and lean on puns (🥛🤝 = milk + shake).
export const EMOJI = {
  "Movies": [
    ["🤫🐑🐑", "The Silence of the Lambs", "Movie", "Silence of the Lambs"],
    ["🏃‍♂️🍫🪶🦐", "Forrest Gump", "Movie"],
    ["🔴💊🔵💊", "The Matrix", "Movie", "Matrix"],
    ["🚪🪓❄️🏨", "The Shining", "Movie", "Shining"],
    ["😴💭😴💭🌀", "Inception", "Movie"],
    ["🧼👊🤐", "Fight Club", "Movie"],
    ["🔪🧾", "Kill Bill", "Movie"],
    ["😈👜👠📰", "The Devil Wears Prada", "Movie", "Devil Wears Prada"],
    ["1️⃣2️⃣😡👨‍⚖️", "12 Angry Men", "Movie", "Twelve Angry Men"],
    ["🐺🧱🛣️", "The Wolf of Wall Street", "Movie", "Wolf of Wall Street"],
    ["🚫😴☕🌧️", "Sleepless in Seattle", "Movie"],
    ["🤫📍👂👹", "A Quiet Place", "Movie", "Quiet Place"],
    ["👥🕸️💻⚖️", "The Social Network", "Movie", "Social Network"],
    ["🐦📦🙈", "Bird Box", "Movie"],
    ["🍊⏰", "A Clockwork Orange", "Movie", "Clockwork Orange"],
    ["🩸💎", "Blood Diamond", "Movie"],
    ["👱‍♀️🎓⚖️🐕", "Legally Blonde", "Movie"],
    ["👰👰👰👰⚰️", "Four Weddings and a Funeral", "Movie"],
    ["🌃🏛️🦖🗿", "Night at the Museum", "Movie"],
    ["👭🏕️🔄🏠", "The Parent Trap", "Movie", "Parent Trap"],
    ["👦👀👻6️⃣", "The Sixth Sense", "Movie", "Sixth Sense"],
    ["🏝️🏐🧔📦", "Cast Away", "Movie", "Castaway"],
    ["👽🌽⭕", "Signs", "Movie"],
    ["🦍🪐🗽🏖️", "Planet of the Apes", "Movie"],
    ["🏃‍♂️✈️💵👮", "Catch Me If You Can", "Movie"],
    ["📅🦫🔁", "Groundhog Day", "Movie"],
    ["🐷🕷️✍️", "Charlotte's Web", "Movie"],
    ["🥋👦🚗🧽", "The Karate Kid", "Movie", "Karate Kid"],
    ["🧑‍🚀🔴🥔", "The Martian", "Movie", "Martian"],
    ["🌑♞🃏", "The Dark Knight", "Movie", "Dark Knight"],
    ["🐧😃🦶", "Happy Feet", "Movie"],
    ["☁️🍝🌧️🍔", "Cloudy with a Chance of Meatballs", "Movie"],
    ["🐝🎥", "Bee Movie", "Movie"],
    ["🐰👮🦊🦥", "Zootopia", "Movie"],
    ["🚪👹😱⚡", "Monsters, Inc.", "Movie", "Monsters Inc", "Monster Inc"],
    ["🪵👦🤥🐋", "Pinocchio", "Movie"],
    ["🎹💃🌆🌠", "La La Land", "Movie"],
    ["🎩🐇🕳️☕", "Alice in Wonderland", "Movie"],
    ["🏜️🐪⚔️🎖️", "Lawrence of Arabia", "Movie"],
    ["👴👶⏪🔘", "The Curious Case of Benjamin Button", "Movie", "Benjamin Button"],
    ["🦸‍♂️🦸‍♀️👶", "The Incredibles", "Movie", "Incredibles"],
    ["🪄🦁🚪", "The Chronicles of Narnia", "Movie", "Narnia"],
    ["🍫🏭🎫", "Charlie and the Chocolate Factory", "Movie", "Willy Wonka", "Wonka"],
    ["🕷️🌐👦", "Spider-Man: Into the Spider-Verse", "Movie", "Into the Spider-Verse", "Spider-Verse"],
    ["🦁🦓🦒🦛🏝️", "Madagascar", "Movie"],
    ["👸🐸💋", "The Princess and the Frog", "Movie", "Princess and the Frog"],
    ["🧊🦣🐿️", "Ice Age", "Movie"],
    ["🕰️🔙🚗", "Back to the Future", "Movie"],
    ["👨‍🚀🌌🌽", "Interstellar", "Movie"],
    ["🦁🐯🐻😱", "The Wizard of Oz", "Movie", "Wizard of Oz"],
    ["🐼🐼🐼🔴", "Turning Red", "Movie"],
    ["🔥💧🌍🌬️", "Elemental", "Movie"]
  ],
  "TV shows": [
    ["🧪👨‍🏫🚐🏜️", "Breaking Bad", "TV show"],
    ["🟢🔴🍪🔺⭕", "Squid Game", "TV show"],
    ["🪑⚔️🐉❄️", "Game of Thrones", "TV show"],
    ["☕🛋️👬👭👫", "Friends", "TV show"],
    ["📄🏢🎥😐", "The Office", "TV show", "Office"],
    ["🙃🚲🔦🧇", "Stranger Things", "TV show"],
    ["🎨🎭🔴🏦", "Money Heist", "TV show", "La Casa de Papel"],
    ["👍📞⚖️", "Better Call Saul", "TV show"],
    ["✈️💥🏝️🔢", "Lost", "TV show"],
    ["🧛📔", "The Vampire Diaries", "TV show", "Vampire Diaries"],
    ["🐻🥪👨‍🍳", "The Bear", "TV show", "Bear"],
    ["🚪🏘️⚔️☕", "Bab Al-Hara", "TV show", "Bab el Hara", "Bab Al Harah", "باب الحارة"],
    ["🍩☢️🍺🎷", "The Simpsons", "TV show", "Simpsons"],
    ["🕵️🎻🅱️2️⃣2️⃣1️⃣", "Sherlock", "TV show", "Sherlock Holmes"],
    ["🏝️🔥🗳️🏆", "Survivor", "TV show"],
    ["☂️👩‍❤️‍👨📏👨‍👧‍👦", "How I Met Your Mother", "TV show"],
    ["🧠⚛️🛋️🚪", "The Big Bang Theory", "TV show", "Big Bang Theory"],
    ["🩺🏥👩‍⚕️💔", "Grey's Anatomy", "TV show"]
  ],
  "Songs": [
    ["👁️🐅🥊", "Eye of the Tiger", "Song"],
    ["🕊️😢", "When Doves Cry", "Song"],
    ["🌧️👨👨👨", "It's Raining Men", "Song", "Raining Men"],
    ["👶☝️➕⏰", "Baby One More Time", "Song", "Hit Me Baby One More Time"],
    ["🪜😇", "Stairway to Heaven", "Song"],
    ["🏨🌴🛎️🚫🚪", "Hotel California", "Song"],
    ["🟡🚢🤿", "Yellow Submarine", "Song"],
    ["🚫👩🚫😭", "No Woman, No Cry", "Song", "No Woman No Cry"],
    ["👥🚫▶️🔥", "We Didn't Start the Fire", "Song"],
    ["💃🚫🤥", "Hips Don't Lie", "Song"],
    ["🕯️💨", "Candle in the Wind", "Song"],
    ["👂📞🍇🌿", "I Heard It Through the Grapevine", "Song", "Heard It Through the Grapevine"],
    ["🚶☀️😎", "Walking on Sunshine", "Song"],
    ["🟣🌧️", "Purple Rain", "Song"],
    ["🔪🙋🤫🎶", "Killing Me Softly", "Song"],
    ["💔🏨", "Heartbreak Hotel", "Song"],
    ["👯‍♀️💍❓", "Single Ladies", "Song"],
    ["🌑☀️❤️", "Total Eclipse of the Heart", "Song"],
    ["🧊🧊👶", "Ice Ice Baby", "Song"],
    ["🌉🌊😣", "Bridge Over Troubled Water", "Song"],
    ["🤠🐴🛣️🏘️", "Old Town Road", "Song"]
  ],
  "Celebrities": [
    ["🧾🚪🚪", "Bill Gates", "Celebrity"],
    ["🍏👨‍💼📱", "Steve Jobs", "Celebrity"],
    ["🎤🐝👑", "Beyoncé", "Celebrity", "Beyonce"],
    ["🪨🤨💪", "The Rock", "Celebrity", "Dwayne Johnson"],
    ["🕵️🐶🎤", "Snoop Dogg", "Celebrity", "Snoop Dog"],
    ["🥶▶️🎶", "Coldplay", "Celebrity"],
    ["🔴🔥🌶️🎸", "Red Hot Chili Peppers", "Celebrity", "Chili Peppers"],
    ["🐞🐞🐞🐞🎸", "The Beatles", "Celebrity", "Beatles"],
    ["👨‍🍳🤬🔥", "Gordon Ramsay", "Celebrity", "Gordon Ramsey"],
    ["🧂🥩🕶️", "Salt Bae", "Celebrity"],
    ["🦆🍁🎤", "Drake", "Celebrity"],
    ["🐐⚽🔟", "Lionel Messi", "Celebrity", "Messi"],
    ["🚀🚗🐦", "Elon Musk", "Celebrity"],
    ["🏀👟🐐", "Michael Jordan", "Celebrity"],
    ["🔫🌹🎸", "Guns N' Roses", "Celebrity", "Guns and Roses"],
    ["👑🎸🕺", "Elvis Presley", "Celebrity", "Elvis"],
    ["🧊🟦🎤", "Ice Cube", "Celebrity"],
    ["👂✂️🌻🎨", "Vincent van Gogh", "Celebrity", "Van Gogh"],
    ["🍎🌳🤕", "Isaac Newton", "Celebrity", "Newton"]
  ],
  "Sayings": [
    ["🫖💦", "Spill the tea", "Phrase", "Spilling the tea", "Spilled tea"],
    ["🔴🏁", "Red flag", "Phrase", "Red flags"],
    ["👆🌿", "Touch grass", "Phrase", "Go touch grass"],
    ["🧠🛏️💵🚫", "Living rent free", "Phrase", "Rent free", "Living in my head rent free", "Living rent free in my head"],
    ["✨🆙", "Glow up", "Phrase"],
    ["📖🌪️", "Plot twist", "Phrase"],
    ["👻📱💔", "Ghosted", "Phrase", "Ghosting"],
    ["🙌👨‍🍳🍳", "Let him cook", "Phrase", "Let them cook", "Let her cook"],
    ["📸😳4️⃣", "Caught in 4K", "Phrase"],
    ["📩👀🔇", "Left on read", "Phrase", "Seen"],
    ["👸💤", "Beauty sleep", "Phrase"],
    ["🗣️🚫☕", "Don't talk to me before my coffee", "Phrase", "No talking before coffee", "Not before my coffee"],
    ["🛋️🥔", "Couch potato", "Phrase"],
    ["🌙🥪", "Midnight snack", "Phrase"],
    ["🧠🥶", "Brain freeze", "Phrase"],
    ["🧠🌩️", "Brainstorm", "Phrase", "Brainstorming"],
    ["👥🪫", "Social battery", "Phrase", "My social battery is dead", "Low social battery"],
    ["📶🔑❓", "What's the Wi-Fi password?", "Phrase", "Wi-Fi password", "Wifi password"],
    ["🙋🔇💻", "You're on mute", "Phrase", "You are on mute", "On mute"],
    ["📺🧊", "Netflix and chill", "Phrase"],
    ["🐛📚", "Bookworm", "Phrase"],
    ["🌃🦉", "Night owl", "Phrase"],
    ["🎭👸", "Drama queen", "Phrase"],
    ["🎉💩", "Party pooper", "Phrase"],
    ["👥💬", "Group chat", "Phrase"],
    ["🔥🪑", "Hot seat", "Phrase", "The hot seat"],
    ["💵🌧️", "Make it rain", "Phrase"],
    ["🏠🍬🏠", "Home sweet home", "Phrase"],
    ["🔝🌍", "On top of the world", "Phrase", "Top of the world"],
    ["💼🏖️📧", "Out of office", "Phrase"],
    ["⏭️🎬", "Skip intro", "Phrase", "Skip the intro"],
    ["📱👇💀", "Doomscrolling", "Phrase", "Doom scrolling"],
    ["🗓️🆕🪞", "New year, new me", "Phrase"],
    ["⚫🛒📅", "Black Friday", "Phrase"],
    ["🦵💥🎭", "Break a leg", "Phrase"],
    ["❤️🥇👀", "Love at first sight", "Phrase"],
    ["🪡🌾🔍", "Needle in a haystack", "Saying", "A needle in a haystack", "Finding a needle in a haystack"],
    ["⚖️📕🚫", "Don't judge a book by its cover", "Saying"],
    ["🐺🐑👕", "A wolf in sheep's clothing", "Saying", "Wolf in sheep's clothing"],
    ["🧂🩹", "Salt in the wound", "Saying", "Rub salt in the wound", "Salt on the wound"],
    ["🏠🪟🚫🪨", "People in glass houses shouldn't throw stones", "Saying", "People who live in glass houses shouldn't throw stones", "Glass houses"],
    ["💪🦵💵", "Costs an arm and a leg", "Saying", "An arm and a leg"],
    ["🦋🫃", "Butterflies in my stomach", "Saying", "Butterflies in your stomach", "Butterflies"],
    ["🤏🌍", "It's a small world", "Saying", "Small world"],
    ["🧬🎁🍋", "When life gives you lemons", "Saying", "When life gives you lemons make lemonade"],
    ["💡🔚🚇", "Light at the end of the tunnel", "Saying"],
    ["🐦✋2️⃣🌳", "A bird in the hand is worth two in the bush", "Saying", "Bird in the hand"],
    ["🐦🐦🪨", "Kill two birds with one stone", "Saying", "Two birds one stone", "Two birds with one stone"],
    ["🧊🏔️🔝", "Tip of the iceberg", "Saying", "The tip of the iceberg"],
    ["💸🌳🚫", "Money doesn't grow on trees", "Saying"],
    ["🐟🌊🔢", "Plenty of fish in the sea", "Saying", "There are plenty of fish in the sea"],
    ["👄🔒🔑", "My lips are sealed", "Saying", "Lips are sealed"],
    ["🥚🥚🧺", "Don't put all your eggs in one basket", "Saying", "All your eggs in one basket", "Eggs in one basket"],
    ["🏃‍♂️💨🐢🏁", "Slow and steady wins the race", "Saying"],
    ["👁️👁️🦷🦷", "An eye for an eye", "Saying", "Eye for an eye"],
    ["🍰🧊🔝", "Icing on the cake", "Saying", "The icing on the cake"],
    ["👂👂🎵", "Music to my ears", "Saying"],
    ["🔪⏰", "Killing time", "Saying", "Kill time"],
    ["🔥🌉🚫", "Don't burn your bridges", "Saying", "Burning bridges", "Burn bridges"],
    ["🐦⏰🪱", "The early bird gets the worm", "Saying", "The early bird catches the worm", "Early bird"],
    ["👨‍🍳👨‍🍳👨‍🍳🍲🤢", "Too many cooks spoil the broth", "Saying", "Too many cooks in the kitchen", "Too many cooks"],
    ["🤔🔪🐱", "Curiosity killed the cat", "Saying"],
    ["👶🛁🗑️🚫", "Don't throw the baby out with the bathwater", "Saying"],
    ["👶🥄👄🪙", "Born with a silver spoon in your mouth", "Saying", "Silver spoon", "Born with a silver spoon"],
    ["💀🚪👔", "Skeletons in the closet", "Saying", "Skeleton in the closet"],
    ["⛽🔥", "Add fuel to the fire", "Saying", "Fuel to the fire", "Fuel the fire"],
    ["⚡🚫2️⃣📍", "Lightning never strikes twice", "Saying", "Lightning doesn't strike twice"],
    ["🐒👀🐒🔨", "Monkey see, monkey do", "Saying"],
    ["🪣🦵", "Kick the bucket", "Saying"],
    ["🐟🏜️", "Fish out of water", "Saying", "A fish out of water"],
    ["🦃🥶", "Cold turkey", "Saying"],
    ["🐴🌑", "Dark horse", "Saying"],
    ["🐜👖", "Ants in your pants", "Saying"],
    ["🐓🚫🔢🥚", "Don't count your chickens before they hatch", "Saying", "Don't count your chickens"],
    ["🐱👜", "Let the cat out of the bag", "Saying", "Cat out of the bag"],
    ["👀🍎", "Apple of my eye", "Saying", "The apple of my eye"],
    ["🐴🐴🤐", "Hold your horses", "Saying"],
    ["🍎🌳🤏", "The apple doesn't fall far from the tree", "Saying", "Apple doesn't fall far from the tree"],
    ["🦶👄", "Put your foot in your mouth", "Saying", "Foot in mouth"],
    ["🐂🏪🍽️", "Bull in a china shop", "Saying", "Like a bull in a china shop"],
    ["🎂🍰✋🍽️", "Have your cake and eat it too", "Saying", "Have your cake and eat it"],
    ["🌧️🌧️💸", "Save for a rainy day", "Saying", "Saving for a rainy day"]
  ],
  "Places": [
    ["🌋♨️🧊", "Iceland", "Place"],
    ["🦃🗺️", "Turkey", "Place", "Türkiye", "Turkiye"],
    ["🌶️🗺️", "Chile", "Place"],
    ["🐋🐋🗺️", "Wales", "Place"],
    ["🐂🚗", "Oxford", "Place"],
    ["🍔🏰", "Hamburg", "Place"],
    ["🦬🍗🏈", "Buffalo", "Place"],
    ["🍕🌬️🏙️", "Chicago", "Place"],
    ["🎷🎭📿🐊", "New Orleans", "Place"],
    ["🎬⭐👣", "Hollywood", "Place", "Los Angeles"],
    ["💔👑🪦🤍", "Taj Mahal", "Place"],
    ["🗿🥚🏝️", "Easter Island", "Place"],
    ["🧱🐉🚶", "Great Wall of China", "Place", "Great Wall"],
    ["🎭🚣🕊️", "Venice", "Place"],
    ["👧🥔🏝️🔴", "Prince Edward Island", "Place", "PEI"],
    ["🛶⛰️💎🦌", "Lake Louise", "Place", "Banff", "Moraine Lake"],
    ["🌲🌊🏔️🌧️", "Vancouver", "Place", "British Columbia", "BC"],
    ["🙏⛰️🏖️⚽", "Rio de Janeiro", "Place", "Rio", "Brazil"],
    ["🦁👃❌🔺", "The Sphinx", "Place", "Sphinx", "Great Sphinx", "Giza"],
    ["🔴🌊🤿", "Red Sea", "Place", "Aqaba"],
    ["🌲🏔️🧆🎶", "Lebanon", "Place", "Beirut"],
    ["🛺🐘🥊🏝️", "Thailand", "Place", "Bangkok", "Phuket"],
    ["🔺🚢✈️❓", "Bermuda Triangle", "Place", "Bermuda"],
    ["🔔🕰️🤴🎡", "London", "Place"],
    ["🌹🏛️🏜️", "Petra", "Place"],
    ["🌉🌫️", "San Francisco", "Place"],
    ["🏔️🦌🍁", "Banff", "Place"],
    ["🕌🏙️🌴🏝️", "Dubai", "Place"],
    ["🌷🚲🧀", "Netherlands", "Place", "Holland", "Amsterdam"],
    ["☕🌧️🌲🛫", "Seattle", "Place"],
    ["🌴🐭🏰", "Disney World", "Place", "Walt Disney World", "Disneyland", "Orlando"],
    ["🐨🌉🎭", "Sydney", "Place"],
    ["⛷️🧀🍫⌚", "Switzerland", "Place"],
    ["🦁🦒🌄", "Kenya", "Place", "Safari", "Africa"],
    ["🏜️🐪🌙⛺", "Wadi Rum", "Place"],
    ["🌊🧂🛟", "Dead Sea", "Place", "The Dead Sea"],
    ["🏰🍁❄️🎿", "Quebec City", "Place", "Quebec"],
    ["🕌🏙️🌉🐟", "Istanbul", "Place"],
    ["🏛️🎭🫒", "Athens", "Place"],
    ["🌷🌷🏰📸", "Ottawa", "Place"],
    ["🏝️🐢🦎", "Galápagos Islands", "Place", "Galapagos"]
  ],
  "Food": [
    ["👼🍰", "Angel food cake", "Dessert", "Angel cake"],
    ["😈🥚", "Deviled eggs", "Snack", "Devilled eggs", "Deviled egg"],
    ["🐸🦵", "Frog legs", "Dish", "Frogs legs", "Frog leg"],
    ["👸👆🍰", "Ladyfingers", "Dessert", "Lady fingers", "Lady finger"],
    ["🧊⛰️🥬", "Iceberg lettuce", "Salad", "Iceberg"],
    ["🐉🍎", "Dragon fruit", "Fruit", "Dragonfruit"],
    ["🚢⬇️🥪", "Submarine sandwich", "Sandwich", "Sub", "Submarine", "Sub sandwich"],
    ["🧵🧀", "String cheese", "Snack"],
    ["☀️⬆️🍳", "Sunny side up eggs", "Breakfast food", "Sunny side up"],
    ["🔑🟢🥧", "Key lime pie", "Dessert", "Key lime"],
    ["🌳⬇️🍺", "Root beer", "Drink"],
    ["🐜🪵🥜", "Ants on a log", "Snack"],
    ["🐔👆", "Chicken fingers", "Snack", "Chicken finger", "Chicken tenders"],
    ["🐟👆", "Fish fingers", "Snack", "Fish sticks", "Fish finger"],
    ["🐔🧅🟣🫓", "Musakhan", "Dish", "Msakhan", "Mosakhan", "Mousakhan", "Musakhen", "مسخن"],
    ["🌿🐇🥣🍚", "Molokhia", "Dish", "Mulukhiyah", "Molokhiya", "Mloukhieh", "Mlokhiyeh", "Mloukhiyeh", "ملوخية"],
    ["🦫👅🍩", "BeaverTails", "Dessert", "Beaver tail", "Beavertail"],
    ["🥶🐕🥤", "Slush puppie", "Drink", "Slush puppy", "Slushie", "Slushy"],
    ["👨👨👨👨👨🍔🍟", "Five Guys", "Burger place"],
    ["🍞🐵", "Monkey bread", "Dessert"],
    ["🐄🌊🥩🦞", "Surf and turf", "Dish"],
    ["🫛🫒🍋🫓🥣", "Hummus", "Dip", "Hommus", "Houmous", "Hummous", "Humus", "Hommos"],
    ["🍩🕳️", "Timbits", "Snack", "Timbit", "Donut holes", "Doughnut holes", "Donut hole"],
    ["🐑👨‍🌾🥧", "Shepherd's pie", "Dish", "Shepherds pie"],
    ["🥥🍍🍹", "Piña colada", "Drink", "Pina colada"],
    ["🏛️👑🥗", "Caesar salad", "Dish", "Caesar"],
    ["🍓🩳🍰", "Strawberry shortcake", "Dessert"],
    ["💻🧀", "Mac and cheese", "Dish", "Mac n cheese", "Macaroni and cheese", "Macaroni"],
    ["🐔🌯🔥", "Shawarma", "Dish", "Shwarma", "Shawerma", "Chicken shawarma"],
    ["🧀🍯🟠🍰", "Knafeh", "Dessert", "Kunafa", "Kanafeh", "Knafe", "Kunafeh", "Kenafeh", "Kanafa"],
    ["🍆🍚🙃", "Maqluba", "Dish", "Maqloubeh", "Makloubeh", "Maqlooba", "Makluba", "Maqlouba", "Maqlubah"],
    ["🍚🐑🥛", "Mansaf", "Dish"],
    ["📄📄📄🍯🥜", "Baklava", "Dessert", "Baklawa"],
    ["🌿🍅🍋🧅", "Tabbouleh", "Salad", "Tabouli", "Tabouleh", "Tabbouli", "Taboule"],
    ["🌿🫒🫓", "Manakish", "Breakfast food", "Manaeesh", "Manakeesh", "Manaqish", "Manoushe", "Zaatar", "Zaatar manakish"],
    ["🍟🧀🟤", "Poutine", "Dish"],
    ["🐷🛏️", "Pigs in a blanket", "Snack", "Pig in a blanket", "Pigs in blankets"],
    ["🍫🎂🌋", "Lava cake", "Dessert", "Chocolate lava cake", "Molten lava cake", "Molten cake"],
    ["🍌🪓", "Banana split", "Dessert"],
    ["🥜🧈🍇🥪", "Peanut butter and jelly", "Sandwich", "PB and J", "PBJ", "Peanut butter and jam", "Peanut butter jelly"],
    ["☕2️⃣2️⃣", "Double double", "Drink"],
    ["🦐🍸", "Shrimp cocktail", "Snack"],
    ["🍋🥧☁️", "Lemon meringue pie", "Dessert", "Lemon meringue"],
    ["🥔🥔🫓🔺", "Samosa", "Snack", "Samosas"],
    ["🍗🍯🧄", "Honey garlic wings", "Snack", "Honey garlic chicken", "Wings"],
    ["🥬🌯🍚", "Stuffed grape leaves", "Dish", "Waraq enab", "Warak enab", "Dolma", "Dolmas", "Wara2 3enab"],
    ["🍚🍗🌶️🐪", "Kabsa", "Dish"],
    ["🍳🍅🌶️", "Shakshuka", "Breakfast food", "Shakshouka"],
    ["🥣🫘🍋", "Foul", "Breakfast food", "Ful", "Ful medames", "Foul medames"],
    ["🍝🍚🫘🧅", "Koshari", "Dish", "Kushari", "Koshary"],
    ["🥟🧀🔺", "Sambousek", "Snack", "Sambousa", "Sambusek"],
    ["🌰🍪🌙", "Ma'amoul", "Dessert", "Maamoul", "Mamoul"],
    ["🍮🌹🥛", "Muhallabia", "Dessert", "Mahalabia", "Muhalabieh"]
  ]
};

// Gibberish warm-up (the "Easier" level): [nonsense phrase, real phrase, ...alt answers]. The normal level is in gib-hard.js.
export const GIBBERISH = [
  ["Yore Hound Mute", "You're on mute", "You are on mute"],
  ["Weed Own Talk Above Brew No", "We Don't Talk About Bruno"],
  ["Seal Hater Alley Gate Her", "See you later, alligator", "See ya later alligator"],
  ["Don Twirl Rib He Hap He", "Don't worry, be happy"],
  ["Beau Hymn Yen Wrap Sod He", "Bohemian Rhapsody"],
  ["Who Lead Thud Hogs Out", "Who Let the Dogs Out"],
  ["Bay Beach Ark", "Baby Shark"],
  ["Toe Run Tour Rap Tours", "Toronto Raptors"],
  ["High Sock Key", "Ice hockey"],
  ["Pet Rash Or Den", "Petra, Jordan"],
  ["Tour Kiss Cough He", "Turkish coffee"],
  ["Hall Liver Oil", "Olive oil"],
  ["Stuff To Grey Please", "Stuffed grape leaves"],
  ["Nope Aye Know Gain", "No pain, no gain"],
  ["Our Weather Yet", "Are we there yet?"],
  ["Sand Dug Law Says Come In Tooth Own", "Santa Claus Is Coming to Town"],
  ["Spun Jaw Pops Square Pants", "SpongeBob SquarePants"],
  ["Thug Odd Father", "The Godfather", "Godfather"],
  ["Bray King Pad", "Breaking Bad"],
  ["Strain Chair Thinks", "Stranger Things"],
  ["Bray Kale Egg", "Break a leg"],
  ["Won Sup On A Thyme", "Once upon a time"],
  ["Hits Reign Ink Cat Sand Dawgs", "It's raining cats and dogs", "Raining cats and dogs"],
  ["Inner Wile Crock Odd Isle", "In a while crocodile", "In a while, crocodile"],
  ["Hope Hen Says Ah Me", "Open sesame"],
  ["Fern Chef Rise", "French fries"],
  ["Grill Ditch Ease Hand Witch", "Grilled cheese sandwich", "Grilled cheese"],
  ["Pine Hap Pull Peat Suh", "Pineapple pizza"],
  ["Hack Coon Ah Mat Ah Tah", "Hakuna Matata"],
  ["We Love Four Tune", "Wheel of Fortune"],
  ["Shay Kit Tough", "Shake it off"],
  ["Mate The Fours Bee With Chew", "May the force be with you"],
  ["Two Inn Fin Knit Tea Ann Bee Yawned", "To infinity and beyond"],
  ["Hue Stun We Have Up Rob Lamb", "Houston we have a problem", "Houston, we have a problem"],
  ["Mass Edge Inn A Bot Hull", "Message in a bottle"],
  ["Thug Hood Thub Add Andy Ugly", "The good, the bad and the ugly", "Good bad and ugly"],
  ["May Cow Wish", "Make a wish"],
  ["Rink In Thin Ewe Ear", "Ring in the New Year"],
  ["Let Sketch This Par Tea Star Ted", "Let's get this party started"],
  ["Moo Fee Knight", "Movie night"],
  ["Par Tea Pooh Purr", "Party pooper"],
  ["Cow Chop Ate Toe", "Couch potato"],
  ["Bray Infer Ease", "Brain freeze"],
  ["Bet Her Say Fan Sore He", "Better safe than sorry"],
  ["Thub Est Hove Boat Twirls", "The best of both worlds", "Best of both worlds"],
  ["Light Scammer Rack Shun", "Lights, camera, action", "Lights camera action"],
  ["The Whiz Herd Dove Oz", "The Wizard of Oz", "Wizard of Oz"],
  ["Bee Ute Tea Hand The Beast", "Beauty and the Beast"],
  ["Mon Stirs Sink", "Monsters, Inc.", "Monsters Inc"],
  ["Sess Ah Mist Reet", "Sesame Street"],
  ["Peter Bread", "Pita bread"],
  ["Air Rob Bic Cough He", "Arabic coffee"],
  ["Hawk He Stick", "Hockey stick"],
  ["Ha Bee Bee Come Two Dew Buy", "Habibi come to Dubai"],
  ["Sum Wear Rove Err Thor Ain Bough", "Somewhere over the rainbow"],
  ["Thug Ray Tall Love Chai Nah", "The Great Wall of China"],
  ["Stay Chew Off Lib Bur Tea", "Statue of Liberty"],
  ["Lie Fizz Lie Cab Ox Uv Chock Lits", "Life is like a box of chocolates"],
  ["Eye Can Seed Dead Peep Hole", "I can see dead people"],
  ["Hugh Shell Knot Pass", "You shall not pass"],
  ["Wee Arthur Champ Yuns", "We are the champions"],
  ["Win Turn Won Dur Land", "Winter wonderland"],
  ["Hoe Mall Own", "Home Alone"],
  ["Ease He Come He See Go", "Easy come, easy go"],
  ["Coal Turk Key", "Cold turkey"],
  ["Hove Earth A Moon", "Over the moon"],
  ["Coal Lit Ah Day", "Call it a day"],
  ["Coal Deaf Eat", "Cold feet"],
  ["Hid Thus Hack", "Hit the sack"],
  ["Had Duck Art", "Add to cart"],
  ["Coo Gull Map Us", "Google Maps"],
  ["Tick Talked Ants", "TikTok dance"],
  ["Brake In Gnus", "Breaking news"],
  ["Who Burr Heats", "Uber Eats"],
  ["Bub Ill Tee", "Bubble tea"],
  ["Eye Scoff He", "Iced coffee"],
  ["Heir Fry Her", "Air fryer"],
  ["Low Vile And", "Love Island"],
  ["Plaque Pan Fur", "Black Panther"],
  ["Bat Bun He", "Bad Bunny"],
  ["Do A Leaper", "Dua Lipa"],
  ["Head Sheer Run", "Ed Sheeran"],
  ["Hair Ease Tiles", "Harry Styles"],
  ["Brew Gnome Ours", "Bruno Mars"],
  ["Laid He Gag Uh", "Lady Gaga"],
  ["Knot Lie Cuss", "Not Like Us"],
  ["Missed Her Beast", "MrBeast", "Mr. Beast", "Mister Beast"],
  ["Send Day Uh", "Zendaya"],
  ["Lib Run Chains", "LeBron James"],
  ["Reel Mud Rid", "Real Madrid"],
  ["Whirl Cop Fine Hull", "World Cup final"],
  ["Homes We Tome", "Home sweet home"],
  ["Muttering Law", "Mother-in-law"],
  ["Four Wrist Gum", "Forrest Gump"],
  ["Inn Sigh Doubt", "Inside Out"],
  ["Up Risen Brake", "Prison Break"],
  ["Many Highest", "Money Heist"],
  ["Hub Down Thunk", "Uptown Funk"],
  ["Bee Liege In", "Billie Jean"],
  ["Dance Ink Wean", "Dancing Queen"],
  ["Hip Stone Light", "Hips Don't Lie"],
  ["Blind Din Glides", "Blinding Lights"],
  ["Gym Curry", "Jim Carrey"],
  ["Wills Myth", "Will Smith"],
  ["Heel On Mask", "Elon Musk"],
  ["Way Ingrate Ski", "Wayne Gretzky", "Gretzky"],
  ["Whom Cool Tomb", "Umm Kulthum", "Oum Kalthoum", "Om Kalthoum", "Umm Kulthoum", "Um Kulthum", "Om Kolthoum", "أم كلثوم"],
  ["Fay Ruse", "Fairuz", "Fayrouz", "Fairouz", "Fayruz", "فيروز"],
  ["Wad He Room", "Wadi Rum", "وادي رم"],
  ["She Shut Awoke", "Shish tawook", "Shish taouk", "Shish tawouk", "Sheesh tawook", "Shish tawuk"],
  ["Car Lick Bred", "Garlic bread"],
  ["Scram Bull Decks", "Scrambled eggs"],
  ["Eyes Creamed Ruck", "Ice cream truck"],
  ["Syrup Rise Par Tea", "Surprise party"],
  ["Birth Take Ache", "Birthday cake"],
  ["High Dance Eek", "Hide and seek"],
  ["Drew Thor Dare", "Truth or dare"],
  ["Us Know Shove Hull", "Snow shovel"],
  ["Scream Dime", "Screen time"],
  ["Draft Hick Gem", "Traffic jam"],
  ["Park Intricate", "Parking ticket"],
  ["Toil Hit Pay Per", "Toilet paper"],
  ["Ill Arm Cluck", "Alarm clock"],
  ["Crud It Guard", "Credit card"],
  ["Shay Puff Hue", "Shape of You"],
  ["Hole Down Rode", "Old Town Road"],
  ["Thud Head See", "The Dead Sea", "Dead Sea"]
];

// Connections-style groups: each puzzle has 4 groups of 4
export const GROUPS = [
  [["Kinds of party", "SURPRISE", "BLOCK", "SLUMBER", "TEA"], ["___ball", "FOOT", "BASKET", "SNOW", "MEAT"], ["Things with keys", "PIANO", "KEYBOARD", "MAP", "LOCK"], ["Things that sparkle", "GLITTER", "DIAMOND", "SEQUIN", "STAR"]],
  [["Pizza toppings", "OLIVE", "PEPPER", "MUSHROOM", "PINEAPPLE"], ["Planets", "MARS", "VENUS", "JUPITER", "MERCURY"], ["Shades of red", "CRIMSON", "SCARLET", "RUBY", "CHERRY"], ["Things with rings", "TREE", "PHONE", "OLYMPICS", "ONION"]],
  [["___cake", "CUP", "PAN", "CHEESE", "CARROT"], ["___fly", "DRAGON", "FIRE", "HOUSE", "HORSE"], ["Dog breeds", "BOXER", "POODLE", "BEAGLE", "PUG"], ["Sports with a net", "TENNIS", "VOLLEYBALL", "BADMINTON", "PADEL"]],
  [["New Year's Eve", "FIREWORKS", "CONFETTI", "COUNTDOWN", "RESOLUTION"], ["Fruits that are colours", "ORANGE", "LIME", "PLUM", "PEACH"], ["Things with shells", "EGG", "TURTLE", "SNAIL", "TACO"], ["Coffee drinks", "LATTE", "MOCHA", "ESPRESSO", "CAPPUCCINO"]],
  [["Sea animals", "SHARK", "OCTOPUS", "WHALE", "DOLPHIN"], ["Things with teeth", "COMB", "SAW", "ZIPPER", "GEAR"], ["___board", "SKATE", "SURF", "KEY", "CUP"], ["Units of measure", "METRE", "INCH", "MILE", "GRAM"]],
  [["Snow___", "FLAKE", "MAN", "STORM", "ANGEL"], ["Things that tick", "CLOCK", "WATCH", "TIMER", "METRONOME"], ["Winter clothes", "SCARF", "MITTENS", "TOQUE", "PARKA"], ["Things you wish on", "STAR", "WISHBONE", "CANDLES", "DANDELION"]]
];

export const BUZZ = [
  "Name that tune: the host plays a song",
  "Hum it: the host hums, you guess",
  "Finish the lyric",
  "Charades: someone acts out a movie",
  "Quick draw: guess what's being drawn",
  "Name 3 things that are… (host picks)"
];

export const OPENTDB_CATS = [
  [9, "General knowledge"], [17, "Science & nature"], [22, "Geography"], [23, "History"],
  [27, "Animals"], [21, "Sports"], [11, "Film"], [12, "Music"], [14, "Television"],
  [32, "Cartoons & animation"], [25, "Art"], [19, "Mathematics"], [28, "Vehicles"], [15, "Video games"]
];

// Clue Climb: [answer, hardest clue, ..., easiest clue, ...alt answers after '|']
export const CLUES = [
  ["Pizza", ["It was born in Naples", "Its most famous version wears the colours of a flag", "It's baked in a very hot oven", "You can order it by the slice", "Round, cheesy, cut into triangles"]],
  ["Moon", ["It moves about 3.8 cm farther from us every year", "Twelve people have walked on it", "It controls the tides", "It has phases", "It lights up the night sky"]],
  ["Penguin", ["The emperor kind can dive more than 500 metres", "Dads balance the egg on their feet", "Its wings are flippers", "It wears a 'tuxedo'", "A bird that can't fly and loves the cold"]],
  ["Chess", ["A 'Sicilian' is a way to start it", "Its pieces were once called vizier and elephant", "There are 64 squares", "The queen is the strongest piece", "Checkmate!"]],
  ["Coffee", ["Legend says goats in Ethiopia found it first", "Espresso is one form of it", "Its beans are roasted", "Many people need it in the morning", "A hot drink served in a mug, often with milk"]],
  ["Volcano", ["Iceland, Indonesia and Hawaii have many", "Its opening is a crater", "It can be dormant", "It erupts", "A mountain that spits lava"]],
  ["Rainbow", ["It's really a full circle, but we see an arc", "Isaac Newton named its seven parts", "You need sun behind you to see it", "Red is always on the outside", "Colourful arch after the rain"]],
  ["Camel", ["It can drink over 100 litres in minutes", "Bactrian ones have two", "It's called the ship of the desert", "It stores fat, not water, in its hump", "A desert animal with a hump"]],
  ["Snowman", ["Some cities hold contests for the tallest one", "Its nose is often a carrot", "Coal makes its eyes", "It melts in spring", "Three snowballs stacked up"]],
  ["Fireworks", ["They were invented in China over a thousand years ago", "Copper makes them blue", "They go off with a bang", "Big cities light them at midnight", "Colourful explosions in the sky"]],
  ["Football (soccer)", ["A match has two halves of 45 minutes", "Only one player per team can use hands", "The World Cup is its biggest prize", "Goalkeepers wear gloves", "Kick the ball into the net"], "Soccer", "Football"],
  ["Honey", ["Archaeologists found jars of it in Egyptian tombs, still edible", "It never really spoils", "Made from flower nectar", "Bears love it", "Sweet, golden and made by bees"]],
  ["Piano", ["Its full name means 'soft-loud'", "It has 88 keys", "Inside, hammers strike strings", "Black and white keys", "A big instrument you play with both hands"]],
  ["Passport", ["Its cover colour depends on the country", "It gets stamped", "You need it at the airport", "It has your photo and birthday", "The booklet you need to travel abroad"]],
  ["Clock", ["Big Ben is the bell inside one", "It can be analog or digital", "It has hands but no fingers", "It ticks", "It tells the time"]]
];

// Culture Trail: country, lat, lon, hints from hardest to easiest
export const CULTURES = [
  ["Japan", 36.2, 138.25, ["People greet each other with 'Konnichiwa'", "Breakfast might be rice, miso soup and grilled fish", "Kabuki theatre uses bold face paint", "Cherry blossom season is a national event", "Mount Fuji and bullet trains"]],
  ["Brazil", -14.24, -51.93, ["People say 'Olá, tudo bem?'", "Feijoada is the national stew", "Samba and bossa nova come from here", "Rio de Janeiro's carnival is world famous", "Five World Cup titles and the Amazon rainforest"]],
  ["Morocco", 31.79, -7.09, ["People greet with 'Salam' and speak Darija", "Tagine is cooked in a cone-shaped pot", "Gnawa music uses big metal castanets", "The blue city of Chefchaouen", "Marrakech, the Sahara and mint tea"]],
  ["India", 20.59, 78.96, ["People say 'Namaste'", "Biryani and dal are everyday favourites", "The sitar is a famous instrument", "Holi is the festival of colours", "The Taj Mahal and Bollywood"]],
  ["Mexico", 23.63, -102.55, ["People say '¡Hola, qué tal!'", "Mole is a sauce with chocolate and chillies", "Mariachi bands wear wide sombreros", "The Day of the Dead fills streets with marigolds", "Tacos and the pyramids of Chichén Itzá"]],
  ["Italy", 41.87, 12.57, ["People say 'Ciao'", "Risotto in the north, pizza in the south", "Opera was born here", "Venice has canals instead of streets", "The Colosseum and the Leaning Tower"]],
  ["Turkey", 38.96, 35.24, ["People say 'Merhaba'", "Breakfast spreads, simit and strong tea", "Whirling dervishes spin to music", "Cappadocia's hot air balloons", "Istanbul and Turkish delight"]],
  ["Egypt", 26.82, 30.8, ["People greet with 'Ahlan'", "Koshari mixes rice, lentils and pasta", "Umm Kulthum is its most famous singer", "Feluccas sail on its great river", "The pyramids and the Sphinx"]],
  ["Kenya", -0.02, 37.91, ["People say 'Jambo' in Swahili", "Ugali is the everyday staple", "Its runners win so many marathons", "The Maasai Mara's great migration", "Safari land with Mount Kenya"]],
  ["Greece", 39.07, 21.82, ["People say 'Yassou'", "Moussaka and Greek salad with feta", "Plates are sometimes smashed at celebrations", "Whitewashed houses with blue domes", "The Acropolis and the first Olympics"]],
  ["South Korea", 35.91, 127.77, ["People say 'Annyeonghaseyo'", "Every meal comes with kimchi", "Taekwondo comes from here", "K-pop and K-dramas are huge exports", "Seoul and the 2018 Winter Olympics"]],
  ["Peru", -9.19, -75.02, ["People say 'Buenos días' and some speak Quechua", "Ceviche is the national dish", "Pan flutes play Andean music", "Llamas and alpacas everywhere in the mountains", "Machu Picchu"]],
  ["Scotland", 56.49, -4.2, ["People say 'Hello' with a strong accent", "Haggis with neeps and tatties", "Bagpipes and kilts", "Hogmanay is its big New Year party", "Loch Ness and Edinburgh Castle"]],
  ["Thailand", 15.87, 100.99, ["People say 'Sawasdee' with a slight bow", "Pad thai and green curry", "Muay thai is its national sport", "Floating markets and golden temples", "Bangkok and tropical islands like Phuket"]],
  ["Australia", -25.27, 133.78, ["People say 'G'day mate'", "A barbie with shrimps and sausages", "The didgeridoo is an ancient instrument", "Uluru, a giant red rock in the outback", "Kangaroos and the Sydney Opera House"]],
  ["Jordan", 30.59, 36.24, ["People greet with 'Marhaba'", "Mansaf is served at big family gatherings", "You can float in the Dead Sea", "Wadi Rum's red desert", "The rose-red city of Petra"]]
];

// Song Snippet starter list: title, artist. The host plays clips from their own music app or a YouTube link.
// Other accepted answers per song title: Arabic spelling and common transliterations.
export const SONG_ALT = {
  "Tamally Maak": ["تملي معاك", "Tamally Ma'ak", "Tamali Maak", "Tamally Ma3ak", "Tamaly Maak"],
  "Nour El Ain": ["نور العين", "Nour El Ein", "Nour Al Ain", "Noor El Ain", "Nour Al Ein", "Habibi Ya Nour El Ain", "حبيبي يا نور العين"],
  "3 Daqat": ["ثلاث دقات", "تلات دقات", "3 دقات", "٣ دقات", "Talat Daqat", "Thalath Daqat", "Three Daqat", "3 Da2at", "Talat Da'at", "Telat Da2at"],
  "Ya Lili": ["يا ليلي", "Ya Leli", "Ya Lily", "Ya Lili Ya Lila", "يا ليلي ويا ليلة"]
};
export const SONGS = [
  ["Happy", "Pharrell Williams"], ["Uptown Funk", "Mark Ronson ft. Bruno Mars"], ["Let It Go", "Idina Menzel (Frozen)"],
  ["Shape of You", "Ed Sheeran"], ["Waka Waka", "Shakira"], ["Wavin' Flag", "K'naan"], ["Hotline Bling", "Drake"],
  ["Blinding Lights", "The Weeknd"], ["Counting Stars", "OneRepublic"], ["Shake It Off", "Taylor Swift"],
  ["Despacito", "Luis Fonsi ft. Daddy Yankee"], ["Bohemian Rhapsody", "Queen"], ["Believer", "Imagine Dragons"],
  ["Can't Stop the Feeling!", "Justin Timberlake"], ["Hello", "Adele"], ["Dance Monkey", "Tones and I"],
  ["Tamally Maak", "Amr Diab"], ["Nour El Ain", "Amr Diab"], ["3 Daqat", "Abu ft. Yousra"], ["Ya Lili", "Balti ft. Hamouda"],
  ["How Far I'll Go", "Auliʻi Cravalho (Moana)"], ["We Don't Talk About Bruno", "Encanto cast"]
];

// Street Scout: places to look for street photos near (name, lat, lon). Photos come from Wikimedia Commons at game time.
export const STREETS = [
  ["Lyon, France", 45.764, 4.8357], ["Marseille, France", 43.2965, 5.3698], ["Bordeaux, France", 44.8378, -0.5792], ["Strasbourg, France", 48.5734, 7.7521], ["Nice, France", 43.7102, 7.262],
  ["Berlin, Germany", 52.52, 13.405], ["Munich, Germany", 48.1374, 11.5755], ["Barcelona, Spain", 41.3874, 2.1686], ["Madrid, Spain", 40.4168, -3.7038], ["Brussels, Belgium", 50.8503, 4.3517],
  ["Zurich, Switzerland", 47.3769, 8.5417], ["Geneva, Switzerland", 46.2044, 6.1432], ["Vienna, Austria", 48.2082, 16.3738], ["Warsaw, Poland", 52.2297, 21.0122], ["Kraków, Poland", 50.0647, 19.945],
  ["Budapest, Hungary", 47.4979, 19.0402], ["Athens, Greece", 37.9838, 23.7275], ["London, UK", 51.5074, -0.1278], ["Dublin, Ireland", 53.3498, -6.2603], ["Copenhagen, Denmark", 55.6761, 12.5683],
  ["Oslo, Norway", 59.9139, 10.7522], ["Helsinki, Finland", 60.1699, 24.9384], ["Tallinn, Estonia", 59.437, 24.7536], ["Ljubljana, Slovenia", 46.0569, 14.5058], ["Luxembourg", 49.6116, 6.1319],
  ["Tokyo, Japan", 35.6762, 139.6503], ["Osaka, Japan", 34.6937, 135.5023], ["Taipei, Taiwan", 25.033, 121.5654], ["Santiago, Chile", -33.4489, -70.6693], ["Bogotá, Colombia", 4.711, -74.0721],
  ["Lima, Peru", -12.0464, -77.0428], ["Montevideo, Uruguay", -34.9011, -56.1645], ["Quito, Ecuador", -0.1807, -78.4678], ["Casablanca, Morocco", 33.5731, -7.5898], ["Dakar, Senegal", 14.7167, -17.4677],
  ["Saint-Denis, Réunion", -20.8823, 55.4504], ["Fort-de-France, Martinique", 14.6161, -61.0588], ["Nouméa, New Caledonia", -22.2758, 166.458], ["Papeete, Tahiti", -17.5516, -149.5585], ["Melbourne, Australia", -37.8136, 144.9631],
  ["Auckland, New Zealand", -36.8485, 174.7633], ["Mumbai, India", 19.076, 72.8777], ["Manila, Philippines", 14.5995, 120.9842], ["Ottawa, Canada", 45.4215, -75.6972], ["Chicago, USA", 41.8781, -87.6298],
  ["Seattle, USA", 47.6062, -122.3321], ["Washington, D.C., USA", 38.9072, -77.0369], ["Boston, USA", 42.3601, -71.0589],
  ["Istanbul", 41.0082, 28.9784], ["Marrakech", 31.6258, -7.9892], ["Amman", 31.9539, 35.9106], ["Cairo", 30.0444, 31.2357],
  ["Toronto", 43.6532, -79.3832], ["Montreal", 45.5019, -73.5674], ["Quebec City", 46.8123, -71.2145], ["Vancouver", 49.2827, -123.1207],
  ["New York", 40.758, -73.9855], ["Richmond, Virginia", 37.5407, -77.436], ["San Francisco", 37.7749, -122.4194], ["Havana", 23.1136, -82.3666],
  ["Mexico City", 19.4326, -99.1332], ["Rio de Janeiro", -22.9068, -43.1729], ["Buenos Aires", -34.6037, -58.3816], ["Cusco", -13.5319, -71.9675],
  ["Lisbon", 38.7223, -9.1393], ["Seville", 37.3891, -5.9845], ["Paris", 48.8566, 2.3522], ["Amsterdam", 52.3676, 4.9041],
  ["Venice", 45.4408, 12.3155], ["Rome", 41.9028, 12.4964], ["Prague", 50.0755, 14.4378], ["Edinburgh", 55.9533, -3.1883],
  ["Reykjavik", 64.1466, -21.9426], ["Stockholm", 59.3293, 18.0686], ["Dubrovnik", 42.6507, 18.0944], ["Santorini", 36.4166, 25.4318],
  ["Dubai", 25.2048, 55.2708], ["Muscat", 23.588, 58.3829], ["Jaipur", 26.9124, 75.7873], ["Kathmandu", 27.7172, 85.324],
  ["Hanoi", 21.0285, 105.8542], ["Bangkok", 13.7563, 100.5018], ["Kyoto", 35.0116, 135.7681], ["Seoul", 37.5665, 126.978],
  ["Hong Kong", 22.3193, 114.1694], ["Singapore", 1.2838, 103.8591], ["Sydney", -33.8688, 151.2093], ["Wellington", -41.2865, 174.7762],
  ["Cape Town", -33.9249, 18.4241], ["Zanzibar", -6.1659, 39.2026], ["Nairobi", -1.2864, 36.8172], ["Tunis", 36.8065, 10.1815]
];

// ---------- merge in the extra questions from content-more.js ----------
for (const [cat, levels] of Object.entries(MORE_TRIVIA)) {
  TRIVIA[cat] ||= { easy: [], medium: [], hard: [] };
  for (const [L, qs] of Object.entries(levels)) (TRIVIA[cat][L] ||= []).push(...qs);
}
for (const [cat, list] of Object.entries(MORE_PINS)) (PINS[cat] ||= []).push(...list);
HILO.push(...MORE_HILO);
BALLPARK.push(...MORE_BALLPARK);
CLUES.push(...MORE_CLUES);
CULTURES.push(...MORE_CULTURES);
GROUPS.push(...MORE_GROUPS);
SONGS.push(...MORE_SONGS);
Object.assign(SONG_ALT, MORE_SONG_ALT);
BUZZ.push(...MORE_BUZZ);

// Guess the Song: other well-known songs that show up in the pick list as players type,
// so the list always has more than the answer in it.
export const SONG_DECOYS = [
  ['Love Story', 'Taylor Swift'], ['Blank Space', 'Taylor Swift'], ['Anti-Hero', 'Taylor Swift'], ['You Belong with Me', 'Taylor Swift'], ['Bad Blood', 'Taylor Swift'], ['Style', 'Taylor Swift'],
  ['Perfect', 'Ed Sheeran'], ['Thinking Out Loud', 'Ed Sheeran'], ['Bad Habits', 'Ed Sheeran'], ['Photograph', 'Ed Sheeran'],
  ['Someone Like You', 'Adele'], ['Skyfall', 'Adele'], ['Easy on Me', 'Adele'], ['Set Fire to the Rain', 'Adele'],
  ['Beat It', 'Michael Jackson'], ['Smooth Criminal', 'Michael Jackson'], ['Man in the Mirror', 'Michael Jackson'], ['Black or White', 'Michael Jackson'],
  ['24K Magic', 'Bruno Mars'], ['Just the Way You Are', 'Bruno Mars'], ['Grenade', 'Bruno Mars'], ['Locked Out of Heaven', 'Bruno Mars'], ['That\'s What I Like', 'Bruno Mars'],
  ['Whenever, Wherever', 'Shakira'], ['She Wolf', 'Shakira'], ['Try Everything', 'Shakira'],
  ['Starboy', 'The Weeknd'], ['Save Your Tears', 'The Weeknd'], ['Can\'t Feel My Face', 'The Weeknd'],
  ['God\'s Plan', 'Drake'], ['One Dance', 'Drake'],
  ['Thunder', 'Imagine Dragons'], ['Radioactive', 'Imagine Dragons'], ['Demons', 'Imagine Dragons'], ['Bones', 'Imagine Dragons'],
  ['Love Yourself', 'Justin Bieber'], ['Peaches', 'Justin Bieber'], ['Ghost', 'Justin Bieber'],
  ['Teenage Dream', 'Katy Perry'], ['Dark Horse', 'Katy Perry'], ['Hot n Cold', 'Katy Perry'],
  ['Halo', 'Beyoncé'], ['Crazy in Love', 'Beyoncé'],
  ['Chandelier', 'Sia'], ['Titanium', 'David Guetta ft. Sia'], ['Unstoppable', 'Sia'],
  ['Fix You', 'Coldplay'], ['The Scientist', 'Coldplay'], ['Paradise', 'Coldplay'], ['Hymn for the Weekend', 'Coldplay'], ['A Sky Full of Stars', 'Coldplay'],
  ['We Will Rock You', 'Queen'], ['We Are the Champions', 'Queen'], ['Don\'t Stop Me Now', 'Queen'], ['Another One Bites the Dust', 'Queen'],
  ['Mamma Mia', 'ABBA'], ['Waterloo', 'ABBA'], ['Gimme! Gimme! Gimme!', 'ABBA'],
  ['Don\'t Start Now', 'Dua Lipa'], ['New Rules', 'Dua Lipa'], ['Houdini', 'Dua Lipa'],
  ['Watermelon Sugar', 'Harry Styles'], ['Adore You', 'Harry Styles'],
  ['Wrecking Ball', 'Miley Cyrus'], ['Party in the U.S.A.', 'Miley Cyrus'],
  ['Ocean Eyes', 'Billie Eilish'], ['Birds of a Feather', 'Billie Eilish'], ['What Was I Made For?', 'Billie Eilish'],
  ['Please Please Please', 'Sabrina Carpenter'], ['Feather', 'Sabrina Carpenter'],
  ['Shallow', 'Lady Gaga & Bradley Cooper'], ['Poker Face', 'Lady Gaga'], ['Just Dance', 'Lady Gaga'],
  ['Where Is the Love?', 'Black Eyed Peas'], ['Pump It', 'Black Eyed Peas'],
  ['Sexy and I Know It', 'LMFAO'],
  ['Mr. Blue Sky', 'Electric Light Orchestra'], ['Africa', 'Toto'], ['Take On Me', 'a-ha'], ['Eye of the Tiger', 'Survivor'], ['Wake Me Up', 'Avicii'],
  ['Happier', 'Marshmello ft. Bastille'], ['Stay', 'The Kid LAROI & Justin Bieber'], ['Shut Up and Dance', 'Walk the Moon'], ['Pompeii', 'Bastille'],
  ['Sunflower', 'Post Malone & Swae Lee'], ['Circles', 'Post Malone'], ['Old Town Road', 'Lil Nas X'], ['Señorita', 'Shawn Mendes & Camila Cabello'], ['Havana', 'Camila Cabello'],
  ['Calm Down', 'Rema & Selena Gomez'], ['Bailando', 'Enrique Iglesias'], ['La Bamba', 'Ritchie Valens'], ['Macarena', 'Los del Río'],
  ['Dynamite', 'BTS'], ['Butter', 'BTS'], ['How You Like That', 'BLACKPINK'], ['Soda Pop', 'Saja Boys (KPop Demon Hunters)'], ['Your Idol', 'Saja Boys (KPop Demon Hunters)'],
  ['Hey Jude', 'The Beatles'], ['Here Comes the Sun', 'The Beatles'], ['Imagine', 'John Lennon'], ['Stand by Me', 'Ben E. King'], ['What a Wonderful World', 'Louis Armstrong'],
  ['Somebody That I Used to Know', 'Gotye'], ['Riptide', 'Vance Joy'], ['Pumped Up Kicks', 'Foster the People'], ['Somebody Told Me', 'The Killers'],
  ['Habibi', 'Amr Diab'], ['Wayah', 'Amr Diab'], ['Ana Ayesh', 'Amr Diab'],
  ['Akhasmak Ah', 'Nancy Ajram'], ['Sheel Oyoonak Anni', 'Nancy Ajram'], ['Ma Tegi Hena', 'Nancy Ajram'],
  ['Ghazali', 'Saad Lamjarred'], ['Enty', 'Saad Lamjarred'], ['Ana Machi Sahel', 'Saad Lamjarred'],
  ['Alf Leila wa Leila', 'Umm Kulthum'], ['Al Atlal', 'Umm Kulthum'], ['Fakarouni', 'Umm Kulthum'],
  ['Tala Al Badru Alayna', 'Traditional'], ['Ya Taiba', 'Traditional'], ['Assalamu Alayka', 'Maher Zain'], ['Ramadan', 'Maher Zain'], ['Insha Allah', 'Maher Zain'], ['Hasbi Rabbi', 'Sami Yusuf'], ['Al-Mu\'allim', 'Sami Yusuf'],
  ['Do You Want to Build a Snowman?', 'Frozen cast'], ['Show Yourself', 'Idina Menzel (Frozen 2)'],
  ['Circle of Life', 'The Lion King cast'], ['Can You Feel the Love Tonight', 'Elton John (The Lion King)'], ['I Just Can\'t Wait to Be King', 'The Lion King cast'],
  ['Part of Your World', 'The Little Mermaid'], ['Friend Like Me', 'Aladdin'], ['Prince Ali', 'Aladdin'],
  ['Shiny', 'Moana'], ['We Know the Way', 'Moana'], ['Dos Oruguitas', 'Encanto cast'], ['What Else Can I Do?', 'Encanto cast'],
  ['Remember Me', 'Coco'], ['You\'ve Got a Friend in Me', 'Toy Story'], ['Everything Is Awesome', 'The Lego Movie']
];

// ---------- and the third batch from content-more2.js ----------
for (const [cat, levels] of Object.entries(MORE2_TRIVIA)) {
  TRIVIA[cat] ||= { easy: [], medium: [], hard: [] };
  for (const [L, qs] of Object.entries(levels)) (TRIVIA[cat][L] ||= []).push(...qs);
}
for (const [cat, list] of Object.entries(MORE2_PINS)) (PINS[cat] ||= []).push(...list);
HILO.push(...MORE2_HILO);
BALLPARK.push(...MORE2_BALLPARK);
CLUES.push(...MORE2_CLUES);
CULTURES.push(...MORE2_CULTURES);
GROUPS.push(...MORE2_GROUPS);
SONGS.push(...MORE2_SONGS);
for (const s of EXTRA_SONGS) if (!SONGS.some(x => x[0].toLowerCase() === s[0].toLowerCase() && x[1].split(/[ (&]/)[0] === s[1].split(/[ (&]/)[0])) SONGS.push(s);
Object.assign(SONG_ALT, MORE2_SONG_ALT);
