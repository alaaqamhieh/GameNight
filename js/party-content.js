import { MORE2_IMPOSTER, MORE2_SKETCH, MORE2_CHARADES, MORE2_HUM } from './content-more2.js';
// Word lists for Imposter, Sketch Relay, Charades and Hum It. All written for this app; family friendly.
// Titles of films, shows and songs are named only so players can act or hum them.

// Imposter: category -> [secret word, a loose hint the imposter may get]
export const IMPOSTER = {
  Food: [['Pizza', 'Oven'], ['Falafel', 'Fried'], ['Shawarma', 'Wrap'], ['Mansaf', 'Rice'], ['Sushi', 'Rice'], ['Pancakes', 'Breakfast'], ['Ice cream', 'Cold'], ['Popcorn', 'Cinema'], ['Hummus', 'Dip'], ['Burger', 'Bun'], ['Kunafa', 'Cheese'], ['Watermelon', 'Summer'], ['Spaghetti', 'Sauce'], ['Dates', 'Sweet'], ['Soup', 'Spoon'], ['Tacos', 'Shell'], ['Croissant', 'Bakery'], ['Maqluba', 'Flip']],
  Animals: [['Camel', 'Desert'], ['Penguin', 'Ice'], ['Elephant', 'Big'], ['Giraffe', 'Tall'], ['Dolphin', 'Sea'], ['Owl', 'Night'], ['Kangaroo', 'Jump'], ['Lion', 'King'], ['Bee', 'Honey'], ['Octopus', 'Arms'], ['Turtle', 'Slow'], ['Parrot', 'Talk'], ['Horse', 'Ride'], ['Shark', 'Teeth'], ['Panda', 'Bamboo'], ['Falcon', 'Fast'], ['Snail', 'Shell'], ['Cat', 'Pet']],
  Places: [['Beach', 'Sand'], ['Airport', 'Travel'], ['Hospital', 'Doctor'], ['Library', 'Quiet'], ['Mosque', 'Prayer'], ['Supermarket', 'Cart'], ['Gym', 'Sweat'], ['Zoo', 'Cages'], ['School', 'Bell'], ['Cinema', 'Screen'], ['Desert', 'Hot'], ['Mountain', 'Climb'], ['Restaurant', 'Menu'], ['Stadium', 'Crowd'], ['Wedding hall', 'Party'], ['Car wash', 'Soap'], ['Barber shop', 'Hair'], ['Theme park', 'Rides']],
  Jobs: [['Doctor', 'Hospital'], ['Pilot', 'Sky'], ['Chef', 'Kitchen'], ['Teacher', 'Class'], ['Firefighter', 'Hose'], ['Engineer', 'Build'], ['Dentist', 'Teeth'], ['Farmer', 'Field'], ['Police officer', 'Badge'], ['Astronaut', 'Space'], ['Barber', 'Scissors'], ['Electrician', 'Wires'], ['Photographer', 'Camera'], ['Plumber', 'Pipes'], ['Lawyer', 'Court'], ['Taxi driver', 'Car'], ['Baker', 'Bread'], ['Nurse', 'Care']],
  Sports: [['Soccer', 'Goal'], ['Basketball', 'Hoop'], ['Tennis', 'Racket'], ['Swimming', 'Pool'], ['Boxing', 'Gloves'], ['Padel', 'Glass'], ['Golf', 'Hole'], ['Skiing', 'Snow'], ['Cycling', 'Wheels'], ['Bowling', 'Pins'], ['Volleyball', 'Net'], ['Surfing', 'Waves'], ['Karate', 'Belt'], ['Running', 'Shoes'], ['Ping pong', 'Paddle'], ['Horse riding', 'Saddle'], ['Chess', 'Board'], ['Darts', 'Board']],
  'At home': [['Fridge', 'Cold'], ['Sofa', 'Sit'], ['Toothbrush', 'Morning'], ['Pillow', 'Bed'], ['Mirror', 'Look'], ['Washing machine', 'Spin'], ['Remote control', 'Buttons'], ['Lamp', 'Light'], ['Microwave', 'Heat'], ['Doorbell', 'Ring'], ['Blanket', 'Warm'], ['Vacuum', 'Floor'], ['Kettle', 'Tea'], ['Umbrella', 'Rain'], ['Clock', 'Time'], ['Keys', 'Door'], ['Prayer rug', 'Soft'], ['Laptop', 'Screen']],
  Celebrations: [['Wedding', 'Dress'], ['Birthday', 'Cake'], ['Eid', 'Morning'], ['Graduation', 'Hat'], ['New Year', 'Countdown'], ['Ramadan', 'Lantern'], ['Baby shower', 'Gifts'], ['Picnic', 'Basket'], ['Fireworks', 'Sky'], ['Henna night', 'Hands'], ['Road trip', 'Car'], ['Barbecue', 'Grill'], ['Sleepover', 'Pyjamas'], ['Camping', 'Tent'], ['Concert', 'Stage'], ['Iftar', 'Sunset']],
  'Around the world': [['Paris', 'Tower'], ['Egypt', 'Pyramids'], ['Japan', 'Sushi'], ['Dubai', 'Tall'], ['Jerusalem', 'Old'], ['London', 'Rain'], ['Brazil', 'Carnival'], ['Mecca', 'Pilgrims'], ['New York', 'Taxi'], ['Italy', 'Pasta'], ['Canada', 'Maple'], ['Morocco', 'Tiles'], ['India', 'Spices'], ['Australia', 'Kangaroo'], ['Istanbul', 'Bridge'], ['Petra', 'Rose'], ['Switzerland', 'Chocolate'], ['Hawaii', 'Volcano']]
};

// Sketch Relay: things that are fun to draw and to misread
// Sketch Relay words by difficulty. Easy is one simple thing anyone can draw in a minute.
export const SKETCH = {
  easy: [
    'A cat', 'A dog', 'A house', 'The sun', 'A tree', 'A car', 'A fish', 'A flower', 'A star', 'An apple',
    'A banana', 'A pizza', 'A cake', 'A ball', 'A hat', 'A boat', 'A bird', 'A snowman', 'A moon', 'A heart',
    'An ice cream cone', 'A rainbow', 'A cup of tea', 'A bicycle', 'A rocket', 'A clock', 'A key', 'A book', 'A door', 'A phone',
    'A shoe', 'Glasses', 'A camel', 'A spider', 'A snake', 'A turtle', 'An umbrella', 'A balloon', 'A kite', 'A candle',
    'A crown', 'A cloud', 'A mountain', 'A train', 'A plane', 'A duck', 'A cookie', 'A lamp', 'A chair', 'A bed',
    'A guitar', 'A drum', 'A gift box', 'A watermelon', 'A carrot', 'A burger', 'A mouse', 'A frog', 'A butterfly', 'A palm tree',
    'A sandwich', 'A toothbrush', 'A ladder', 'A tent', 'A castle', 'A fire', 'A bee', 'An egg', 'A lollipop', 'A ghost'
  ],
  medium: [
    'A cat wearing a crown', 'A snowman at the beach', 'Pizza delivery', 'A dog on a skateboard', 'A camel in the snow',
    'A haunted house', 'A dancing banana', 'A shark in a bathtub', 'Fireworks over the city', 'A robot making tea',
    'A very tall giraffe', 'A traffic jam', 'Breakfast in bed', 'A soccer goal', 'Ice cream on a hot day', 'A pirate ship',
    'A sleepy owl', 'A volcano erupting', 'A bee making honey', 'Camping under the stars', 'A broken umbrella', 'A penguin on holiday',
    'A wedding cake', 'A fish riding a bike', 'A crescent moon', 'A cozy fireplace', 'A magic carpet', 'A tiny elephant',
    'A big family dinner', 'A spaceship landing', 'A smiling sun', 'A spider on its web', 'A heavy backpack', 'A treasure map',
    'A kite stuck in a tree', 'A birthday party', 'A cat chasing a mouse', 'A man fishing', 'A sandcastle', 'A hot air balloon',
    'Building a snowman', 'A bird in a cage', 'A monkey eating a banana', 'A rainy day', 'A train in a tunnel', 'Brushing your teeth'
  ],
  hard: [
    'A rocket made of cheese', 'Grandma playing video games', 'Lost in the desert', 'An alien at the supermarket', 'A lion at the dentist',
    'Rainy Monday morning', 'A superhero doing laundry', 'The tallest tower in the world', 'Hide and seek', 'Running late',
    'Learning to swim', 'A haircut gone wrong', 'Coffee with friends', 'Stuck in an elevator', 'Missing the bus',
    'A cat that thinks it is a dog', 'Too much homework', 'Waiting for the food to arrive', 'A dinosaur at a wedding',
    'Losing your keys', 'Dancing in the rain', 'A snowball fight', 'Eid morning', 'A selfie gone wrong', 'Burnt toast',
    'Falling asleep in class', 'A noisy neighbour', 'The last slice of pizza', 'Monday traffic', 'A surprise party'
  ]
};

// Charades: category -> level -> list. Points: easy 1, medium 2, hard 3.
export const CHARADES = {
  Movies: {
    easy: ['The Lion King', 'Finding Nemo', 'Frozen', 'Toy Story', 'Spider-Man', 'Jaws', 'Cars', 'Shrek', 'Aladdin', 'Harry Potter'],
    medium: ['Titanic', 'Jurassic Park', 'The Karate Kid', 'Home Alone', 'Up', 'Ratatouille', 'Kung Fu Panda', 'The Jungle Book', 'Ice Age', 'Back to the Future'],
    hard: ['Inception', 'Cast Away', 'The Message', 'Forrest Gump', 'Lion of the Desert', 'Paddington', 'The Truman Show', 'Mrs. Doubtfire', 'Interstellar', 'Coco']
  },
  'TV & cartoons': {
    easy: ['SpongeBob', 'Tom and Jerry', 'Mr. Bean', 'Pokemon', 'Peppa Pig', 'Sesame Street', 'Scooby-Doo', 'The Simpsons'],
    medium: ['Friends', 'Grendizer', 'Captain Majid', 'Masterchef', 'Who Wants to Be a Millionaire', 'Ben 10', 'Dora the Explorer', 'Avatar: The Last Airbender'],
    hard: ['Bab Al-Hara', 'The Office', 'Shark Tank', 'Sherlock', 'Detective Conan', 'Top Gear', 'Planet Earth', 'Ertugrul']
  },
  'Famous people': {
    easy: ['Mohamed Salah', 'Cristiano Ronaldo', 'Lionel Messi', 'Albert Einstein', 'Michael Jackson', 'Mr. Bean', 'Muhammad Ali', 'Spider-Man'],
    medium: ['Usain Bolt', 'Charlie Chaplin', 'Elon Musk', 'Serena Williams', 'Steve Jobs', 'Neil Armstrong', 'Leonardo da Vinci', 'Amr Diab'],
    hard: ['Ibn Battuta', 'Isaac Newton', 'Bruce Lee', 'Fairuz', 'Gordon Ramsay', 'Mo Amer', 'Hasan Minhaj', 'Marie Curie']
  },
  'Animals': {
    easy: ['Monkey', 'Elephant', 'Kangaroo', 'Snake', 'Chicken', 'Penguin', 'Frog', 'Cat', 'Dog', 'Fish'],
    medium: ['Camel', 'Octopus', 'Peacock', 'Flamingo', 'Crab', 'Gorilla', 'Owl', 'Bat', 'Squirrel', 'Turtle'],
    hard: ['Chameleon', 'Jellyfish', 'Sloth', 'Woodpecker', 'Platypus', 'Seahorse', 'Hedgehog', 'Scorpion', 'Ostrich', 'Mosquito']
  },
  'Actions': {
    easy: ['Brushing teeth', 'Swimming', 'Sleeping', 'Driving', 'Eating spaghetti', 'Dancing', 'Taking a selfie', 'Riding a bike', 'Crying', 'Clapping'],
    medium: ['Changing a tyre', 'Making tea', 'Ironing a shirt', 'Walking a dog', 'Climbing a ladder', 'Flying a kite', 'Building a sandcastle', 'Washing dishes', 'Playing guitar', 'Fishing'],
    hard: ['Parallel parking', 'Assembling furniture', 'Waking up late for work', 'Losing your keys', 'Skydiving', 'Untangling headphones', 'Stepping on a toy', 'Bargaining at the souq', 'Catching a fly', 'Stuck in traffic']
  },
  'Jobs': {
    easy: ['Doctor', 'Chef', 'Teacher', 'Pilot', 'Firefighter', 'Police officer', 'Farmer', 'Singer'],
    medium: ['Dentist', 'Astronaut', 'Barber', 'Photographer', 'Lifeguard', 'Magician', 'Mechanic', 'Waiter'],
    hard: ['Electrician', 'Air traffic controller', 'Beekeeper', 'Lion tamer', 'News reporter', 'Surgeon', 'Referee', 'Sculptor']
  },
  'Sports': {
    easy: ['Soccer', 'Basketball', 'Swimming', 'Boxing', 'Tennis', 'Running', 'Bowling', 'Golf'],
    medium: ['Padel', 'Weightlifting', 'Karate', 'Surfing', 'Skiing', 'Archery', 'Volleyball', 'Horse riding'],
    hard: ['Fencing', 'Figure skating', 'Rowing', 'Pole vault', 'Synchronized swimming', 'Curling', 'Javelin', 'Gymnastics']
  },
  'Middle East favourites': {
    easy: ['Dabke', 'Camel ride', 'Eating falafel', 'Pouring Arabic coffee', 'Eid morning', 'Making tea with mint'],
    medium: ['Making mansaf', 'Flipping maqluba', 'Belly laugh at a wedding', 'Haggling at the souq', 'Lighting a Ramadan lantern', 'Playing backgammon'],
    hard: ['Rolling grape leaves', 'Sand dune bashing', 'Waiting for the iftar cannon', 'Smoking shisha (just pretend)', 'Henna night', 'Grandma feeding you more']
  }
};

// Hum It: category -> level -> [title, who it is by]
export const HUM = {
  'Kids & cartoons': {
    easy: [['Happy Birthday', 'Traditional'], ['Twinkle Twinkle Little Star', 'Nursery rhyme'], ['Baby Shark', 'Pinkfong'], ['Old MacDonald Had a Farm', 'Nursery rhyme'], ['Let It Go', 'Frozen'], ['The Wheels on the Bus', 'Nursery rhyme']],
    medium: ['Hakuna Matata', 'Under the Sea', 'You\'ve Got a Friend in Me', 'How Far I\'ll Go', 'A Whole New World', 'SpongeBob theme'].map(t => [t, 'Kids favourite']),
    hard: [['Circle of Life', 'The Lion King'], ['Remember Me', 'Coco'], ['Grendizer theme', 'Cartoon'], ['Captain Majid theme', 'Cartoon'], ['Pokemon theme', 'Cartoon'], ['Ducktales theme', 'Cartoon']]
  },
  'Movie & TV themes': {
    easy: [['Star Wars theme', 'Film'], ['Pink Panther theme', 'Film'], ['Mission Impossible theme', 'Film'], ['James Bond theme', 'Film'], ['Super Mario theme', 'Video game'], ['Tetris theme', 'Video game']],
    medium: [['Harry Potter theme', 'Film'], ['Jurassic Park theme', 'Film'], ['Pirates of the Caribbean theme', 'Film'], ['Ghostbusters', 'Film'], ['Friends theme', 'TV'], ['Jaws theme', 'Film']],
    hard: [['Game show thinking music', 'TV'], ['Indiana Jones theme', 'Film'], ['Rocky theme', 'Film'], ['Titanic: My Heart Will Go On', 'Film'], ['Inception: Time', 'Film'], ['Who Wants to Be a Millionaire theme', 'TV']]
  },
  'English pop': {
    easy: [['Shape of You', 'Ed Sheeran'], ['Happy', 'Pharrell Williams'], ['Waka Waka', 'Shakira'], ['Uptown Funk', 'Bruno Mars'], ['Billie Jean', 'Michael Jackson'], ['We Will Rock You', 'Queen']],
    medium: [['Rolling in the Deep', 'Adele'], ['Blinding Lights', 'The Weeknd'], ['Shake It Off', 'Taylor Swift'], ['Despacito', 'Luis Fonsi'], ['Counting Stars', 'OneRepublic'], ['Believer', 'Imagine Dragons']],
    hard: [['Bohemian Rhapsody', 'Queen'], ['Take On Me', 'a-ha'], ['Africa', 'Toto'], ['Dancing Queen', 'ABBA'], ['As It Was', 'Harry Styles'], ['Viva la Vida', 'Coldplay']]
  },
  'Arabic hits': {
    easy: [['Tamally Maak', 'Amr Diab'], ['Habibi Ya Nour El Ain', 'Amr Diab'], ['Ah W Noss', 'Nancy Ajram'], ['Boshret Kheir', 'Hussain Al Jassmi'], ['Aicha', 'Khaled'], ['Didi', 'Khaled']],
    medium: [['Helwa Ya Baladi', 'Dalida'], ['Salma Ya Salama', 'Dalida'], ['Ya Rayah', 'Rachid Taha'], ['Ah Ya Leil', 'Sherine'], ['Nour El Ain', 'Amr Diab'], ['3 Daqat', 'Abu and Yousra']],
    hard: [['Nassam Alayna El Hawa', 'Fairuz'], ['Zahrat Al Madaen', 'Fairuz'], ['Enta Omri', 'Umm Kulthum'], ['Lamma Bada Yatathanna', 'Classic muwashah'], ['Ya Msafer Wahdak', 'Mohammed Abdel Wahab'], ['Mawtini', 'Anthem of many']]
  },
  'Nasheeds': {
    easy: [['Tala\'a al-Badru Alayna', 'Traditional'], ['Ramadan', 'Maher Zain'], ['Insha Allah', 'Maher Zain'], ['Hasbi Rabbi', 'Sami Yusuf']],
    medium: [['Assalamu Alayka', 'Maher Zain'], ['Ya Nabi Salam Alayka', 'Maher Zain'], ['Al-Mu\'allim', 'Sami Yusuf'], ['Thank You Allah', 'Maher Zain']],
    hard: [['Rahman Ya Rahman', 'Mishary Alafasy'], ['Palestine Will Be Free', 'Maher Zain'], ['Hasbunallah', 'Traditional'], ['Eid Song', 'Various']]
  },
  'Throwbacks': {
    easy: [['Thriller', 'Michael Jackson'], ['Hey Jude', 'The Beatles'], ['Sweet Caroline', 'Neil Diamond'], ['Macarena', 'Los del Rio']],
    medium: [['Don\'t Stop Believin\'', 'Journey'], ['Livin\' on a Prayer', 'Bon Jovi'], ['Eye of the Tiger', 'Survivor'], ['I Will Survive', 'Gloria Gaynor']],
    hard: [['Yesterday', 'The Beatles'], ['Imagine', 'John Lennon'], ['Stayin\' Alive', 'Bee Gees'], ['Hotel California', 'Eagles']]
  }
};
export const LEVEL_PTS = { easy: 1, medium: 2, hard: 3 };

// extra words from content-more2.js
for (const [cat, list] of Object.entries(MORE2_IMPOSTER)) (IMPOSTER[cat] ||= []).push(...list);
for (const [lv, list] of Object.entries(MORE2_SKETCH)) (SKETCH[lv] ||= []).push(...list);
for (const [cat, levels] of Object.entries(MORE2_CHARADES)) { CHARADES[cat] ||= {}; for (const [lv, list] of Object.entries(levels)) (CHARADES[cat][lv] ||= []).push(...list); }
for (const [cat, levels] of Object.entries(MORE2_HUM)) { HUM[cat] ||= {}; for (const [lv, list] of Object.entries(levels)) (HUM[cat][lv] ||= []).push(...list); }
