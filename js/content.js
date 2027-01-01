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

// Emoji decode, grouped by topic and level (easy, medium, hard): [emojis, answer, hint, ...alt answers]
// The hint shows on phones as "It's a <hint>": make it narrow ("Canadian city", not "place") so only one answer fits.
// Leave out anything that could be several answers, like a desert and a camel for Wadi Rum (Alaa). No flags: Windows shows letters.
// Food clues avoid the dish's own emoji and lean on puns (🥛🤝 = milk + shake).
export const EMOJI = {
  "Movies": {
    easy: [
      ["🦁👑", "The Lion King", "Disney movie", "Lion King"],
      ["❄️👸⛄", "Frozen", "Disney movie"],
      ["🧞‍♂️🪔", "Aladdin", "Disney movie"],
      ["🐠🔍", "Finding Nemo", "Pixar movie", "Nemo", "Finding Dory"],
      ["🧊🚢💔", "Titanic", "movie"],
      ["🐼🥋", "Kung Fu Panda", "cartoon movie"],
      ["🐀👨‍🍳", "Ratatouille", "Pixar movie"],
      ["🏠🎈🎈", "Up", "Pixar movie"],
      ["🕷️🧑", "Spider-Man", "superhero movie", "Spiderman"],
      ["🦖🏝️", "Jurassic Park", "movie", "Jurassic World"],
      ["👻🚫", "Ghostbusters", "movie"],
      ["🧸🤠🚀", "Toy Story", "Pixar movie"],
      ["🧜‍♀️🌊", "The Little Mermaid", "Disney movie", "Little Mermaid"],
      ["🌹👸👹", "Beauty and the Beast", "Disney movie"],
      ["🦈🌊", "Jaws", "movie"],
      ["⚡👓🧙", "Harry Potter", "movie"],
      ["🦇👨", "Batman", "superhero movie"],
      ["🟢👹🧅", "Shrek", "cartoon movie"],
      ["👸🍎💤", "Snow White", "Disney movie", "Snow White and the Seven Dwarfs"],
      ["😊😢😡", "Inside Out", "Pixar movie"],
      ["🏠👦🎄", "Home Alone", "Christmas movie"],
      ["🐻🍯🎈", "Winnie the Pooh", "Disney movie", "Pooh", "Winnie-the-Pooh"],
      ["🐦📦🙈", "Bird Box", "scary movie"],
      ["🪐🐒🦍", "Planet of the Apes", "movie"],
      ["🥋👦", "The Karate Kid", "movie", "Karate Kid"],
      ["🐧🦶🎶", "Happy Feet", "cartoon movie"],
      ["🐝🎥", "Bee Movie", "cartoon movie"],
      ["🪵👦🤥", "Pinocchio", "Disney movie"],
      ["🦁🦓🦒🦛🏝️", "Madagascar", "cartoon movie"],
      ["👸🐸💋", "The Princess and the Frog", "Disney movie", "Princess and the Frog"],
      ["🧊🦣🐿️", "Ice Age", "cartoon movie"],
      ["🍫🏭🎫", "Charlie and the Chocolate Factory", "movie", "Willy Wonka", "Wonka"],
      ["1️⃣2️⃣😡👨👨", "12 Angry Men", "classic movie", "Twelve Angry Men"]
    ],
    medium: [
      ["🦍🏙️", "King Kong", "movie", "Kong"],
      ["🧙‍♂️💍🌋", "The Lord of the Rings", "movie", "Lord of the Rings", "LOTR", "The Hobbit"],
      ["🌊🛶🐔", "Moana", "Disney movie"],
      ["💀🎸🌼", "Coco", "Pixar movie"],
      ["🐉👦🏫", "How to Train Your Dragon", "cartoon movie"],
      ["👽📞🏠", "E.T.", "classic movie", "ET", "E.T. the Extra-Terrestrial"],
      ["🤫🐑🐑", "The Silence of the Lambs", "scary movie", "Silence of the Lambs"],
      ["🏃‍♂️🍫🪶🦐", "Forrest Gump", "movie"],
      ["🔴💊🔵💊", "The Matrix", "movie", "Matrix"],
      ["👊👊♣️🤫", "Fight Club", "movie"],
      ["🔪🧾", "Kill Bill", "movie"],
      ["😈👗👠", "The Devil Wears Prada", "movie", "Devil Wears Prada"],
      ["🐺💵🧱🛣️", "The Wolf of Wall Street", "movie", "Wolf of Wall Street"],
      ["🍊⏰", "A Clockwork Orange", "classic movie", "Clockwork Orange"],
      ["🩸💎", "Blood Diamond", "movie"],
      ["👱‍♀️💗⚖️🐕", "Legally Blonde", "movie"],
      ["🌃🏛️🦖🗿", "Night at the Museum", "movie"],
      ["👨‍👩‍👧‍👧🪤", "The Parent Trap", "movie", "Parent Trap"],
      ["👦👀👻6️⃣", "The Sixth Sense", "scary movie", "Sixth Sense"],
      ["🏝️🏐🧔📦", "Cast Away", "movie", "Castaway"],
      ["📅🦫🔁", "Groundhog Day", "movie"],
      ["🐷🕷️🕸️", "Charlotte's Web", "kids' movie"],
      ["🧑‍🚀🔴🥔", "The Martian", "movie", "Martian"],
      ["🦇🌑♞🃏", "The Dark Knight", "superhero movie", "Dark Knight"],
      ["☁️🌧️🍝🍔", "Cloudy with a Chance of Meatballs", "cartoon movie"],
      ["🐰👮🦊🦥", "Zootopia", "Disney movie"],
      ["👁️🟢👹🚪😱", "Monsters, Inc.", "Pixar movie", "Monsters Inc", "Monster Inc"],
      ["👧🐇🕳️🎩", "Alice in Wonderland", "Disney movie"],
      ["👨‍👩‍👧‍👦🦸‍♂️🦸‍♀️🔴", "The Incredibles", "Pixar movie", "Incredibles"],
      ["🦁🧙‍♀️🚪❄️", "The Chronicles of Narnia", "movie", "Narnia", "The Lion, the Witch and the Wardrobe"],
      ["🔙🚗⚡⏰", "Back to the Future", "movie"],
      ["🌪️👧🐕👠", "The Wizard of Oz", "classic movie", "Wizard of Oz"],
      ["👧🔴🐼", "Turning Red", "Pixar movie"],
      ["🔥❤️💧", "Elemental", "Pixar movie"]
    ],
    hard: [
      ["🚪🪓❄️🏨", "The Shining", "scary movie", "Shining"],
      ["😴💭😴💭🌀", "Inception", "movie"],
      ["👰👰👰👰⚰️", "Four Weddings and a Funeral", "movie"],
      ["🤫📍👹", "A Quiet Place", "scary movie", "Quiet Place"],
      ["👽🌽⭕", "Signs", "scary movie"],
      ["🏃‍♂️💨👮✈️💵", "Catch Me If You Can", "movie"],
      ["🎹💃🌆🌠", "La La Land", "musical movie"],
      ["👴⏪👶", "The Curious Case of Benjamin Button", "movie", "Benjamin Button"],
      ["👨‍🚀🌽🕳️⏳", "Interstellar", "space movie"]
    ]
  },
  "TV shows": {
    easy: [
      ["🦑🎮🔺⭕", "Squid Game", "TV show"],
      ["🍍🏠🧽⭐", "SpongeBob SquarePants", "cartoon show", "SpongeBob", "Sponge Bob"],
      ["🐱🔨🐭🧀", "Tom and Jerry", "cartoon show"],
      ["🐷👧💦👢", "Peppa Pig", "cartoon show"],
      ["💃🕺⭐⭐", "Dancing with the Stars", "TV show"],
      ["🧛📔", "The Vampire Diaries", "TV show", "Vampire Diaries"]
    ],
    medium: [
      ["🐕👻🚐🔍", "Scooby-Doo", "cartoon show", "Scooby Doo", "Scooby"],
      ["🎡🔤💰", "Wheel of Fortune", "game show"],
      ["🧪👨‍🏫🚐🏜️", "Breaking Bad", "TV show"],
      ["🪑⚔️🐉❄️", "Game of Thrones", "TV show", "GOT"],
      ["👫👫👫☕🛋️", "Friends", "TV show"],
      ["📄🏢🎥😐", "The Office", "TV show", "Office"],
      ["🚲🔦🧇👧🙃", "Stranger Things", "TV show"],
      ["💰🏦🎭🔴", "Money Heist", "TV show", "La Casa de Papel"],
      ["👍📞⚖️", "Better Call Saul", "TV show"],
      ["✈️💥🏝️❓", "Lost", "TV show"],
      ["🐻🥪👨‍🍳", "The Bear", "TV show", "Bear"],
      ["👨‍👩‍👧‍👦🟡🍩🍺", "The Simpsons", "cartoon show", "Simpsons"],
      ["🕵️🎻🔎🎩", "Sherlock", "TV show", "Sherlock Holmes"],
      ["🏝️🔥🗳️🏆", "Survivor", "reality show"],
      ["🌌💥🧠🛋️", "The Big Bang Theory", "TV show", "Big Bang Theory"]
    ],
    hard: [
      ["🚪🏘️🧔🌙", "Bab Al-Hara", "Ramadan show", "Bab el Hara", "Bab Al Harah", "باب الحارة"],
      ["👨‍👧‍👦🗣️👩🟡☂️", "How I Met Your Mother", "TV show", "HIMYM"],
      ["👩‍⚕️🫀🧠🏥", "Grey's Anatomy", "TV show"]
    ]
  },
  "Songs": {
    easy: [
      ["👁️🐅", "Eye of the Tiger", "song"],
      ["🌧️👨👨👨", "It's Raining Men", "song", "Raining Men"],
      ["🚫👩🚫😭", "No Woman, No Cry", "song", "No Woman No Cry"],
      ["🟣🌧️", "Purple Rain", "song"],
      ["💔🏨", "Heartbreak Hotel", "song"],
      ["🧊🧊👶", "Ice Ice Baby", "song"],
      ["👶🦈🎶", "Baby Shark", "kids' song"],
      ["🍉🍬", "Watermelon Sugar", "song"],
      ["🚀👨", "Rocket Man", "song"],
      ["🎹👨", "Piano Man", "song"]
    ],
    medium: [
      ["☂️☂️☂️👩‍🎤", "Umbrella", "song"],
      ["🕊️😢", "When Doves Cry", "song"],
      ["🪜☁️😇", "Stairway to Heaven", "song"],
      ["🏨🌴☀️🎸", "Hotel California", "song"],
      ["🟡🚢⬇️🌊", "Yellow Submarine", "song"],
      ["💃🚫🤥", "Hips Don't Lie", "song"],
      ["🕯️💨", "Candle in the Wind", "song"],
      ["🚶☀️😎", "Walking on Sunshine", "song"],
      ["💍🚫👯‍♀️", "Single Ladies", "song"],
      ["🌑☀️❤️", "Total Eclipse of the Heart", "song"],
      ["🌉🌊😣", "Bridge Over Troubled Water", "song"],
      ["🤠🐴🛣️🏘️", "Old Town Road", "song"]
    ],
    hard: [
      ["👶☝️➕⏰", "Baby One More Time", "song", "Hit Me Baby One More Time"],
      ["👥🚫🔥", "We Didn't Start the Fire", "song"],
      ["👂🍇🌿", "I Heard It Through the Grapevine", "song", "Heard It Through the Grapevine"],
      ["🔪👤🪶🎶", "Killing Me Softly", "song"]
    ]
  },
  "Celebrities": {
    easy: [
      ["🪨🤨💪", "The Rock", "movie star", "Dwayne Johnson"],
      ["🔴🔥🌶️🎸", "Red Hot Chili Peppers", "band", "Chili Peppers"],
      ["👨‍🍳🤬🔥", "Gordon Ramsay", "chef", "Gordon Ramsey"],
      ["🧂🥩🕶️", "Salt Bae", "chef"],
      ["🔫🌹🎸", "Guns N' Roses", "band", "Guns and Roses"],
      ["⚽7️⃣🐐", "Cristiano Ronaldo", "soccer player", "Ronaldo", "CR7"],
      ["🏃‍♂️⚡🥇", "Usain Bolt", "runner", "Bolt"]
    ],
    medium: [
      ["💵🚪🚪💻", "Bill Gates", "tech billionaire"],
      ["🍏👨‍💼📱", "Steve Jobs", "tech founder"],
      ["🎤🐝👑", "Beyoncé", "singer", "Beyonce"],
      ["🐶🎤💨", "Snoop Dogg", "rapper", "Snoop Dog"],
      ["🥶▶️🎶", "Coldplay", "band"],
      ["🪲🪲🪲🪲🎸", "The Beatles", "band", "Beatles"],
      ["🦆🍁🎤", "Drake", "rapper"],
      ["⚽🔟🐐", "Lionel Messi", "soccer player", "Messi"],
      ["🚀🚗🐦", "Elon Musk", "tech billionaire"],
      ["🏀🐂👟2️⃣3️⃣", "Michael Jordan", "basketball player", "Jordan"],
      ["👑🎸🕺", "Elvis Presley", "singer", "Elvis"],
      ["🧊🎤🎬", "Ice Cube", "rapper"],
      ["👂✂️🌻🎨", "Vincent van Gogh", "painter", "Van Gogh"],
      ["🍎⬇️🤕👨‍🔬", "Isaac Newton", "scientist", "Newton"],
      ["🧤✨🕺🌙", "Michael Jackson", "singer", "MJ"],
      ["🎩👨🦯🎞️", "Charlie Chaplin", "silent movie star"]
    ],
    hard: [

    ]
  },
  "Sayings": {
    easy: [
      ["🫖💦", "Spill the tea", "phrase", "Spilling the tea", "Spilled tea"],
      ["🚩🚩🚩", "Red flag", "phrase", "Red flags"],
      ["👆🌿", "Touch grass", "phrase", "Go touch grass"],
      ["✨🆙", "Glow up", "phrase"],
      ["🛋️🥔", "Couch potato", "phrase"],
      ["🕛🌙🥪", "Midnight snack", "phrase"],
      ["🧠🥶", "Brain freeze", "phrase"],
      ["🧠🌩️", "Brainstorm", "word", "Brainstorming"],
      ["📶🔑❓", "What's the Wi-Fi password?", "phrase", "Wi-Fi password", "Wifi password"],
      ["🐛📚", "Bookworm", "word"],
      ["🌃🦉", "Night owl", "phrase"],
      ["🎭👸", "Drama queen", "phrase"],
      ["🎉💩", "Party pooper", "phrase"],
      ["👥💬", "Group chat", "phrase", "Group text"],
      ["🔥🪑", "Hot seat", "phrase", "The hot seat"],
      ["💵🌧️", "Make it rain", "phrase"],
      ["🏠🍬🏠", "Home sweet home", "phrase"],
      ["🔝🌍", "On top of the world", "phrase", "Top of the world"],
      ["🪡🌾🔍", "Needle in a haystack", "saying", "A needle in a haystack", "Finding a needle in a haystack"],
      ["💪🦵💵", "Costs an arm and a leg", "saying", "An arm and a leg"],
      ["🤏🌍", "It's a small world", "saying", "Small world"],
      ["🐦🐦🪨", "Kill two birds with one stone", "saying", "Two birds one stone", "Two birds with one stone"],
      ["💸🌳🚫", "Money doesn't grow on trees", "saying"],
      ["👄🔒🔑", "My lips are sealed", "saying", "Lips are sealed"],
      ["👁️4️⃣👁️", "An eye for an eye", "saying", "Eye for an eye"],
      ["🎵👂👂", "Music to my ears", "saying"],
      ["🚫🔥🌉", "Don't burn your bridges", "saying", "Burning bridges", "Burn bridges"],
      ["🐦⏰🪱", "The early bird gets the worm", "saying", "The early bird catches the worm", "Early bird"],
      ["🐵👀🐵👇", "Monkey see, monkey do", "saying"],
      ["🪣🦵", "Kick the bucket", "saying"],
      ["🥶🦃", "Cold turkey", "saying"],
      ["🐜👖", "Ants in your pants", "saying"],
      ["🦶👄", "Put your foot in your mouth", "saying", "Foot in mouth"],
      ["⏰💰", "Time is money", "saying", "Time equals money"],
      ["🍰☝️", "Piece of cake", "saying", "A piece of cake"],
      ["🌧️🐱🐶", "Raining cats and dogs", "saying", "It's raining cats and dogs"],
      ["🐘🛋️", "Elephant in the room", "saying", "The elephant in the room"],
      ["🤥👖🔥", "Liar liar pants on fire", "saying", "Pants on fire"],
      ["☝️🔵🌙", "Once in a blue moon", "saying", "Blue moon"],
      ["🧊🔨", "Break the ice", "saying", "Icebreaker", "Breaking the ice"],
      ["⏰✈️", "Time flies", "saying", "Time flies when you're having fun"],
      ["☁️9️⃣", "On cloud nine", "saying", "Cloud nine", "Cloud 9", "On cloud 9"],
      ["🥶🦶", "Cold feet", "saying", "Getting cold feet"],
      ["🐷✈️", "When pigs fly", "saying", "Pigs fly"]
    ],
    medium: [
      ["🙋🔇💻", "You're on mute", "phrase", "You are on mute", "On mute"],
      ["📖🌪️", "Plot twist", "phrase"],
      ["👻📱", "Ghosted", "slang word", "Ghosting", "Ghost"],
      ["🙌👨‍🍳🍳", "Let him cook", "phrase", "Let them cook", "Let her cook"],
      ["📸😳4️⃣", "Caught in 4K", "phrase"],
      ["💬👀🚫↩️", "Left on read", "phrase", "Seen"],
      ["💄💤", "Beauty sleep", "phrase"],
      ["👥🪫", "Social battery", "phrase", "My social battery is dead", "Low social battery"],
      ["📺🧊", "Netflix and chill", "phrase"],
      ["🏢🚪📧🏖️", "Out of office", "phrase"],
      ["⏭️🎬", "Skip intro", "phrase", "Skip the intro"],
      ["🆕📅🆕🙋", "New year, new me", "phrase"],
      ["⚫🛒📅", "Black Friday", "shopping day"],
      ["🦵💥🎭", "Break a leg", "phrase"],
      ["❤️🥇👀", "Love at first sight", "phrase"],
      ["🚫⚖️📕", "Don't judge a book by its cover", "saying"],
      ["🐺🐑👕", "A wolf in sheep's clothing", "saying", "Wolf in sheep's clothing"],
      ["🧂🩹", "Salt in the wound", "saying", "Rub salt in the wound", "Salt on the wound"],
      ["🥰🦋🦋", "Butterflies in my stomach", "saying", "Butterflies in your stomach", "Butterflies"],
      ["🧬🎁🍋", "When life gives you lemons", "saying", "When life gives you lemons make lemonade"],
      ["🚇➡️💡", "Light at the end of the tunnel", "saying"],
      ["🐦✋ = 🐦🐦🌳", "A bird in the hand is worth two in the bush", "saying", "Bird in the hand"],
      ["🧊🏔️🔝", "Tip of the iceberg", "saying", "The tip of the iceberg"],
      ["🐟🐠🐡🐟🌊", "Plenty of fish in the sea", "saying", "There are plenty of fish in the sea"],
      ["🚫🥚🥚🥚🧺", "Don't put all your eggs in one basket", "saying", "All your eggs in one basket", "Eggs in one basket"],
      ["🐢🐇🏁🏆", "Slow and steady wins the race", "saying", "The tortoise and the hare", "Tortoise and the hare"],
      ["🔪⏰", "Killing time", "saying", "Kill time"],
      ["👨‍🍳👨‍🍳👨‍🍳🍲🤢", "Too many cooks spoil the broth", "saying", "Too many cooks in the kitchen", "Too many cooks"],
      ["🤔🔪🐱", "Curiosity killed the cat", "saying"],
      ["🚫👶🛁🗑️", "Don't throw the baby out with the bathwater", "saying"],
      ["👶🥄👄🪙", "Born with a silver spoon in your mouth", "saying", "Silver spoon", "Born with a silver spoon"],
      ["💀🚪👔", "Skeletons in the closet", "saying", "Skeleton in the closet"],
      ["⛽🔥", "Add fuel to the fire", "saying", "Fuel to the fire", "Fuel the fire"],
      ["⚡🚫2️⃣📍", "Lightning never strikes twice", "saying", "Lightning doesn't strike twice"],
      ["🐟🏜️", "Fish out of water", "saying", "A fish out of water"],
      ["🌑🐴", "Dark horse", "saying"],
      ["🚫🔢🐣🥚", "Don't count your chickens before they hatch", "saying", "Don't count your chickens"],
      ["🐱👜", "Let the cat out of the bag", "saying", "Cat out of the bag"],
      ["🍎👁️", "Apple of my eye", "saying", "The apple of my eye"],
      ["✋🐴🐴", "Hold your horses", "saying"],
      ["🍎🌳🤏", "The apple doesn't fall far from the tree", "saying", "Apple doesn't fall far from the tree"],
      ["🐂🏪🍽️", "Bull in a china shop", "saying", "Like a bull in a china shop"],
      ["💰🐷🌧️📅", "Save for a rainy day", "saying", "Saving for a rainy day"]
    ],
    hard: [
      ["🧠🛏️💵🚫", "Living rent free", "phrase", "Rent free", "Living in my head rent free", "Living rent free in my head"],
      ["📱👇💀", "Doomscrolling", "slang word", "Doom scrolling"],
      ["🏠🪟🚫🪨", "People in glass houses shouldn't throw stones", "saying", "People who live in glass houses shouldn't throw stones", "Glass houses"],
      ["🎂🍰✋🍽️", "Have your cake and eat it too", "saying", "Have your cake and eat it"]
    ]
  },
  "Places": {
    easy: [
      ["🗼🥐", "Paris", "city"],
      ["🗽🍎", "New York", "city", "New York City", "NYC"],
      ["🦘🐨", "Australia", "country"],
      ["🍁💦⬇️", "Niagara Falls", "landmark", "Niagara"],
      ["🐫🔺🏜️", "Egypt", "country", "Cairo", "Giza", "The Pyramids", "Pyramids"],
      ["🐼🥟🐉", "China", "country"],
      ["🍣🗻🌸", "Japan", "country", "Tokyo"],
      ["🎰🎲🌵", "Las Vegas", "city", "Vegas"],
      ["🏒🍁🦫", "Canada", "country"],
      ["🌋🏄🌺", "Hawaii", "group of islands"],
      ["🌵🌮🎺", "Mexico", "country"],
      ["🦃🗺️", "Turkey", "country", "Türkiye", "Turkiye"],
      ["🌶️🗺️", "Chile", "country"],
      ["🦬🍗🏈", "Buffalo", "city"],
      ["🗿🐣🏝️", "Easter Island", "island"],
      ["🔴🌊", "Red Sea", "sea", "Aqaba"],
      ["💀🌊🧂", "Dead Sea", "sea", "The Dead Sea"],
      ["💂🕰️🎡🚌", "London", "city"],
      ["🌴🐭🏰🎆", "Disney World", "theme park", "Walt Disney World", "Disneyland", "Orlando"],
      ["🌷🚲🧀", "Netherlands", "country", "Holland", "Amsterdam"],
      ["🧀🍫⌚⛷️", "Switzerland", "country"],
      ["🔺🚢✈️❓", "Bermuda Triangle", "mystery place", "Bermuda"]
    ],
    medium: [
      ["🍕🏛️🛵", "Rome", "city", "Italy"],
      ["🐘🌶️🛕", "India", "country"],
      ["🍁🏙️🗼🦝", "Toronto", "Canadian city"],
      ["🧊🌋♨️", "Iceland", "country"],
      ["🐋🐋🗺️", "Wales", "country"],
      ["🐂🚗🎓", "Oxford", "city"],
      ["🍔🏰", "Hamburg", "city"],
      ["🍕🌬️🏙️", "Chicago", "city"],
      ["🎬⭐🌴", "Hollywood", "famous place", "Los Angeles"],
      ["🐘🕌🤍", "Taj Mahal", "landmark"],
      ["🧱🧱🐉🏔️", "Great Wall of China", "landmark", "Great Wall"],
      ["🚣🌉🎭🍝", "Venice", "city"],
      ["🥔🦞👧🏝️", "Prince Edward Island", "Canadian province", "PEI"],
      ["🌲🏔️🌊🌧️", "Vancouver", "Canadian city", "British Columbia", "BC"],
      ["✝️⛰️🏖️💃", "Rio de Janeiro", "city", "Rio", "Brazil"],
      ["🦁👨🔺🏜️", "The Sphinx", "landmark", "Sphinx", "Great Sphinx", "Giza"],
      ["🌲🧆🎶⛷️", "Lebanon", "Middle Eastern country", "Beirut"],
      ["🛺🐘🥊🏝️", "Thailand", "country", "Bangkok", "Phuket"],
      ["🌹🪨🐪", "Petra", "wonder of the world"],
      ["🌉🌫️🚋", "San Francisco", "city"],
      ["🏔️🐻♨️🍁", "Banff", "Canadian park"],
      ["🌴🏝️🏗️🍫", "Dubai", "Gulf city"],
      ["🦘🎭⛵", "Sydney", "city"],
      ["🏰🍁❄️🥖", "Quebec City", "Canadian city", "Quebec"],
      ["🕌🌉🐈", "Istanbul", "city"],
      ["🏛️🫒🏃", "Athens", "city", "Greece"],
      ["🌷🏛️🍁⛸️", "Ottawa", "Canadian city"],
      ["🏝️🐢🦎", "Galápagos Islands", "group of islands", "Galapagos"]
    ],
    hard: [
      ["🎷🎭📿🐊", "New Orleans", "city"]
    ]
  },
  "Food": {
    easy: [
      ["🔥🐶", "Hot dog", "fast food", "Hotdog"],
      ["🧀🎂", "Cheesecake", "dessert", "Cheese cake"],
      ["🐟🍟", "Fish and chips", "British dish", "Fish n chips"],
      ["🧈🐔", "Butter chicken", "Indian dish"],
      ["🧅💍", "Onion rings", "snack", "Onion ring"],
      ["🌽🐶", "Corn dog", "fair food", "Corn dogs", "Corndog"],
      ["🍁🍯", "Maple syrup", "Canadian food", "Syrup"],
      ["🐻🍬", "Gummy bears", "candy", "Gummies", "Gummy bear"],
      ["🥛🤝", "Milkshake", "drink", "Milk shake"],
      ["🍍🍕", "Hawaiian pizza", "kind of pizza", "Pineapple pizza", "Pineapple on pizza"],
      ["🌽💥🎬", "Popcorn", "snack"],
      ["🍋🥤", "Lemonade", "drink"],
      ["😈🥚", "Deviled eggs", "snack", "Devilled eggs", "Deviled egg"],
      ["🐸🦵", "Frog legs", "French dish", "Frogs legs", "Frog leg"],
      ["🐉🍎", "Dragon fruit", "fruit", "Dragonfruit"],
      ["☀️⬆️🍳", "Sunny side up eggs", "breakfast food", "Sunny side up"],
      ["🐔👆", "Chicken fingers", "snack", "Chicken finger", "Chicken tenders"],
      ["🐟👆", "Fish fingers", "snack", "Fish sticks", "Fish finger"],
      ["🦫🍩", "BeaverTails", "Canadian dessert", "Beaver tail", "Beavertail"],
      ["🍩🕳️", "Timbits", "Tim Hortons snack", "Timbit", "Donut holes", "Doughnut holes", "Donut hole"],
      ["🍍🥥🍹", "Piña colada", "drink", "Pina colada"],
      ["🥙🔥🔪", "Shawarma", "Middle Eastern sandwich", "Shwarma", "Shawerma", "Chicken shawarma", "Gyro", "Doner", "Donair"],
      ["🍚🐑🥛", "Mansaf", "Jordanian dish"],
      ["🍟🧀🟤", "Poutine", "Canadian dish"],
      ["🐷🛌", "Pigs in a blanket", "snack", "Pig in a blanket", "Pigs in blankets"],
      ["🌋🍫🎂", "Lava cake", "dessert", "Chocolate lava cake", "Molten lava cake", "Molten cake"],
      ["🍌🪓🍨", "Banana split", "dessert"],
      ["2️⃣2️⃣☕", "Double double", "Tim Hortons drink"],
      ["🦐🍸", "Shrimp cocktail", "snack"],
      ["🍯🧄🍗", "Honey garlic wings", "snack", "Honey garlic chicken", "Wings"]
    ],
    medium: [
      ["🗼🍞", "French toast", "breakfast food"],
      ["🥚🧻", "Egg roll", "snack", "Egg rolls"],
      ["🍝🥩⚽", "Spaghetti and meatballs", "dish", "Spaghetti", "Spaghetti meatballs"],
      ["🧈🥧", "Butter tarts", "Canadian dessert", "Butter tart"],
      ["👼🍰", "Angel food cake", "dessert", "Angel cake"],
      ["👩👆🍪", "Ladyfingers", "dessert", "Lady fingers", "Lady finger"],
      ["🧊⛰️🥬", "Iceberg lettuce", "vegetable", "Iceberg"],
      ["🚢⬇️🥪", "Submarine sandwich", "sandwich", "Sub", "Submarine", "Sub sandwich"],
      ["🧵🧀", "String cheese", "snack"],
      ["🔑🟢🥧", "Key lime pie", "dessert", "Key lime"],
      ["🌳⬇️🍺", "Root beer", "drink"],
      ["🧅🟣🐔🫓", "Musakhan", "Palestinian dish", "Msakhan", "Mosakhan", "Mousakhan", "Musakhen", "مسخن"],
      ["🟢🥣🌿🍚", "Molokhia", "Middle Eastern dish", "Mulukhiyah", "Molokhiya", "Mloukhieh", "Mlokhiyeh", "Mloukhiyeh", "ملوخية"],
      ["🥶🐶🥤", "Slush puppie", "drink", "Slush puppy", "Slushie", "Slushy"],
      ["👨👨👨👨👨🍔🍟", "Five Guys", "burger place"],
      ["🐵🍞", "Monkey bread", "dessert"],
      ["🐄🌊🥩🦞", "Surf and turf", "dish"],
      ["🫘🍋🫓🥣", "Hummus", "dip", "Hommus", "Houmous", "Hummous", "Humus", "Hommos"],
      ["🐑👨‍🌾🥧", "Shepherd's pie", "British dish", "Shepherds pie"],
      ["🏛️👑🥗", "Caesar salad", "salad", "Caesar"],
      ["🍓🩳🍰", "Strawberry shortcake", "dessert"],
      ["💻🧀", "Mac and cheese", "dish", "Mac n cheese", "Macaroni and cheese", "Macaroni"],
      ["🧀🍯🟠🍰", "Knafeh", "Middle Eastern dessert", "Kunafa", "Kanafeh", "Knafe", "Kunafeh", "Kenafeh", "Kanafa"],
      ["🍆🍚🙃", "Maqluba", "Middle Eastern dish", "Maqloubeh", "Makloubeh", "Maqlooba", "Makluba", "Maqlouba", "Maqlubah"],
      ["📄📄📄🍯🥜", "Baklava", "Middle Eastern dessert", "Baklawa"],
      ["🌿🍅🍋🧅", "Tabbouleh", "salad", "Tabouli", "Tabouleh", "Tabbouli", "Taboule"],
      ["🌿🫒🫓", "Manakish", "Middle Eastern breakfast", "Manaeesh", "Manakeesh", "Manaqish", "Manoushe", "Zaatar", "Zaatar manakish"],
      ["🥜🧈🍇🥪", "Peanut butter and jelly", "sandwich", "PB and J", "PBJ", "Peanut butter and jam", "Peanut butter jelly"],
      ["🥔🌶️🔺", "Samosa", "fried snack", "Samosas"],
      ["🍇🍃🍚", "Stuffed grape leaves", "Middle Eastern dish", "Waraq enab", "Warak enab", "Dolma", "Dolmas", "Wara2 3enab"],
      ["🍳🍅🌶️", "Shakshuka", "breakfast food", "Shakshouka"],
      ["🫘🍋🧄🥣", "Foul", "Middle Eastern breakfast", "Ful", "Ful medames", "Foul medames"],
      ["🥟🧀🌙", "Sambousek", "Ramadan snack", "Sambousa", "Sambusek", "Samosa", "Samboosa"],
      ["🌰🍪🌙", "Ma'amoul", "Middle Eastern cookie", "Maamoul", "Mamoul"],
      ["🍋🥧☁️", "Lemon meringue pie", "dessert", "Lemon meringue"]
    ],
    hard: [
      ["🐜🪵🥜", "Ants on a log", "kids' snack"],
      ["🍚🍗🌶️🐪", "Kabsa", "Saudi dish"],
      ["🍝🍚🫘🧅", "Koshari", "popular Egyptian dish", "Kushari", "Koshary"],
      ["🍮🌹🥛", "Muhallabia", "Middle Eastern pudding", "Mahalabia", "Muhalabieh"]
    ]
  }
};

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
