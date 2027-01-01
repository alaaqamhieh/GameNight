// Khalto Says: guess the popular answers, in the spirit of TV survey games.
// Each question is [question, [[answer, points, 'other|ways|to say it'], ...], 1 if real people were asked], most popular first.
//
// How to write one (from how the TV show works, and from real survey answers):
//  - Everyone at the party can answer it in two seconds, from their own life. It is not trivia, and has only one way to read it.
//  - 4 to 8 answers of one to three words, each a thing many people really say first. No jokes of ours on the board: the players are the funny part.
//  - Two different things are two answers. The third column is ONLY the same thing in other words, or something the answer's own name covers
//    ("Milk or cream" covers cream; "Cheese" never covers labneh). If a popular guess has no line, give it one.
//  - Points never add up to more than 100.
// Questions marked 1 were really asked to 100 people by researchers: ProtoQA (Boratko et al., 2020, github.com/iesl/protoqa-data,
// CC BY 4.0), lightly reworded, with their numbers. All other points are ours: an estimate of how popular an answer is, never called a survey.
export const FEUD = [
  // asked to 100 real people
  ['Name a job where you have to be awake at night.', [['Security guard', 63, 'security|guard|watchman|night guard'], ['Doctor or nurse', 13, 'doctor|nurse|surgeon|pharmacist|hospital|paramedic'], ['Bartender or DJ', 8, 'bartender|dj|barman|bar|club'], ['Police officer', 6, 'police|cop|policeman'], ['Fast food or bakery', 5, 'baker|bakery|fast food|mcdonalds|tim hortons']], 1],
  ['Name something you need to make a pizza.', [['Cheese', 47, 'mozzarella|cheddar'], ['Dough or flour', 32, 'dough|flour|crust|bread'], ['Tomato sauce', 13, 'sauce|tomato|tomatoes|pizza sauce'], ['Pepperoni', 2, '']], 1],
  ['Name a reason someone would pull over while driving.', [['Car trouble', 28, 'flat tire|tire|car broke down|engine|breakdown|car problem|no gas'], ['A phone call', 15, 'phone|call|text|texting'], ['An accident', 12, 'accident|crash|car accident'], ['Needs the bathroom', 10, 'bathroom|pee|toilet|washroom'], ['The police', 6, 'police|cops|speeding|ticket|pulled over by police'], ['An ambulance', 3, 'ambulance|emergency|fire truck|siren'], ['Animal on the road', 3, 'animal|deer|cow|dog|cat'], ['Feeling sleepy', 3, 'sleepy|tired|sleep|falling asleep|nap']], 1],
  ['Name a reason someone would change their flight home.', [['Family emergency', 33, 'family|emergency|death in the family|funeral|someone sick in the family'], ['Bad weather', 29, 'weather|storm|snow|snowstorm|blizzard|rain'], ['Getting sick', 7, 'sick|sickness|illness|flu'], ['Forgot something', 6, 'forgot|forgot passport|passport|lost passport'], ['Flight delay', 6, 'delay|delayed|late|missed flight|missed connection'], ['Work', 6, 'job|meeting|boss'], ['Money', 3, 'cheaper flight|cheaper|price|cheaper ticket']], 1],
  ['Name something that could make you lose weight.', [['Exercise', 35, 'gym|sports|sport|running|run|walking|walk|workout|working out'], ['Eating less', 30, 'diet|dieting|not eating|fasting|hunger|healthy food|healthy eating|ramadan'], ['Sadness', 12, 'sad|depression|breakup|heartbreak|grief|death'], ['Getting sick', 6, 'sick|illness|sickness|disease|flu'], ['Stress', 4, 'worry|anxiety'], ['Pills', 4, 'pill|medicine|drugs|supplements|ozempic|herbs|vitamins'], ['Love', 3, 'relationship|sex']], 1],
  ['Name something people do before they leave the house for work.', [['Brush teeth or shower', 43, 'shower|brush teeth|brush their teeth|teeth|bathroom|wash face|wash|toilet'], ['Eat or drink coffee', 30, 'breakfast|coffee|eat|eat breakfast|drink coffee|have breakfast|tea'], ['Get dressed', 7, 'dress|clothes|change clothes|put on clothes'], ['Lock up', 7, 'keys|lock the door|lock door|grab keys|take the keys|close the door'], ['Fix their hair', 5, 'hair|comb hair|brush hair|mirror|look in the mirror'], ['Say goodbye', 4, 'goodbye|kiss|kiss the kids|say bye']], 1],
  ['Name something that gets caught in your hair.', [['Gum', 23, 'chewing gum|bubble gum'], ['Comb or brush', 21, 'comb|brush|hairbrush'], ['Hair tie or earring', 16, 'hair tie|earring|earrings|elastic|hair clip|clip|hat|necklace|chain|jewelry|zipper'], ['Bugs', 10, 'bug|bee|lice|fly|insect|insects|spider'], ['Dust or dirt', 10, 'dust|dirt|sand|smoke'], ['Leaves', 7, 'leaf|branch|twig|tree branch'], ['Dandruff', 6, '']], 1],
  ['Name a popular dish made with cheese.', [['Pizza', 27, ''], ['Mac and cheese', 25, 'macaroni|macaroni and cheese|mac n cheese'], ['Burger or sandwich', 11, 'cheeseburger|burger|sandwich|grilled cheese|hamburger'], ['Cheesecake', 9, 'cheese cake'], ['Pasta or lasagna', 8, 'pasta|lasagna|lasagne|spaghetti|alfredo'], ['Fondue', 3, ''], ['Nachos', 2, 'nacho'], ['Quesadilla', 2, '']], 1],
  ['Name a sport that requires a lot of equipment.', [['American football', 36, 'football|nfl|rugby'], ['Hockey', 23, 'ice hockey'], ['Soccer', 14, ''], ['Baseball', 8, ''], ['Golf', 5, ''], ['Car racing', 4, 'racing|formula 1|f1|motocross|race'], ['Basketball', 2, ''], ['Fencing', 2, '']], 1],

  // travel
  ['Name something people forget to pack for a trip.', [['Toothbrush', 33, 'toothpaste'], ['Phone charger', 26, 'charger|cable|plug|adapter'], ['Underwear', 12, 'socks|boxers'], ['Medicine', 8, 'pills|medication|vitamins'], ['Passport', 7, 'id|ticket|visa'], ['Headphones', 4, 'earphones|airpods|earbuds'], ['Sunscreen', 3, 'sunblock|sunglasses'], ['Razor', 2, 'shaver']]],
  ['Name something you take to the beach.', [['Towel', 33, 'beach towel|blanket'], ['Sunscreen', 23, 'sunblock|sun cream'], ['Umbrella', 11, 'parasol|tent'], ['Swimsuit', 10, 'bathing suit|bikini|swim shorts|swimwear'], ['Food or drinks', 8, 'food|drinks|water|snacks|cooler|watermelon'], ['Sunglasses', 6, 'glasses'], ['Chair', 4, 'beach chair|chairs'], ['Ball', 3, 'beach ball|volleyball|toys']]],
  ['Name something people do to pass the time on a plane.', [['Sleep', 32, 'nap'], ['Watch a movie', 30, 'movie|movies|tv|watch shows|watch tv'], ['Read', 16, 'book|read a book|magazine'], ['Listen to music', 8, 'music|podcast'], ['Eat', 5, 'eat or drink|drink|snack'], ['Play games', 4, 'games|cards|phone games|play on phone'], ['Talk', 3, 'chat|talk to people']]],
  ['Name something annoying a person on a plane might do.', [['Talk too much', 25, 'talk|talking|talk loud'], ['Snore', 20, 'snoring|sleep on you'], ['Kick your seat', 18, 'kick|kicking|kick the seat|kick the chair'], ['Lean the seat back', 11, 'recline|recline the seat|seat back'], ['Smell bad', 9, 'smell|bad breath|take off shoes|shoes off|fart'], ['Take the armrest', 6, 'armrest|take your space|elbow'], ['Let the baby cry', 5, 'baby|crying baby|cry|crying']]],
  ['Name something that can go wrong at the airport.', [['Flight delay', 29, 'delay|delayed|cancelled flight|cancelled|flight cancelled'], ['Lost luggage', 27, 'lose luggage|luggage|lost bag|bags|lose bag|lost baggage'], ['Missing your flight', 20, 'miss flight|missed flight|late|miss the plane'], ['Trouble at security', 9, 'security|searched|stopped by security|customs'], ['Forgotten passport', 7, 'passport|lost passport|no passport|forget passport'], ['Overweight bags', 4, 'overweight|heavy bag|extra luggage|bag too heavy']]],

  // home
  ['Name something that goes bad in the fridge.', [['Milk', 34, 'cream|milk or cream'], ['Vegetables', 19, 'lettuce|cucumber|tomato|tomatoes|salad|vegetable|parsley|onion'], ['Leftovers', 15, 'old food|cooked food|rice|takeout'], ['Meat', 10, 'chicken|fish|beef|deli meat|mortadella'], ['Fruit', 8, 'strawberries|berries|lemon|apple|banana'], ['Yogurt or labneh', 6, 'yogurt|yoghurt|labneh|labne|laban|sour cream'], ['Cheese', 5, ''], ['Eggs', 2, 'egg']]],
  ['Name something you check before you go to bed.', [['The door is locked', 41, 'door|doors|lock|locks|front door'], ['The alarm', 20, 'alarm clock|clock|time'], ['Your phone', 15, 'phone|messages|whatsapp|instagram|social media'], ['The lights', 9, 'light|lights off'], ['The stove', 7, 'oven|gas'], ['The kids', 5, 'children|baby']]],
  ['Name something people lose around the house.', [['Keys', 34, 'key|car keys'], ['TV remote', 22, 'remote|remote control'], ['Phone', 18, 'cell phone'], ['Socks', 9, 'sock'], ['Glasses', 7, 'sunglasses'], ['Wallet', 4, 'purse|money'], ['Hair ties', 2, 'hair tie|hair clip|bobby pins']]],
  ['Name a room or place people clean before guests arrive.', [['Bathroom', 38, 'washroom|toilet'], ['Living room', 31, 'salon|family room|guest room|sitting room'], ['Kitchen', 18, ''], ['Entrance', 5, 'hallway|front door|entry|stairs'], ['Bedroom', 4, 'room'], ['Dining room', 2, 'dining table|table']]],
  ['Name a house chore people hate.', [['Washing dishes', 29, 'dishes|dish'], ['Cleaning the bathroom', 24, 'bathroom|toilet|clean toilet|washroom'], ['Laundry', 17, 'folding clothes|folding|washing clothes'], ['Ironing', 8, 'iron'], ['Vacuuming', 7, 'vacuum|sweeping|sweep'], ['Mopping', 5, 'mop|floors|wash floor'], ['Taking out the garbage', 5, 'garbage|trash'], ['Dusting', 3, 'dust']]],
  ['Besides people, name something you would save from a house fire.', [['Pets', 27, 'pet|dog|cat'], ['Phone', 18, 'cell phone'], ['Photos', 16, 'pictures|photo album|family photos|albums'], ['Passports and papers', 13, 'passport|papers|documents|important papers|id'], ['Money', 11, 'cash|wallet|purse'], ['Jewelry', 8, 'gold|ring'], ['Laptop', 4, 'computer'], ['Clothes', 2, 'jacket']]],
  ['Name something you do when the power goes out.', [['Light candles', 35, 'candles|candle'], ['Find a flashlight', 24, 'flashlight|phone light|torch|light'], ['Go to sleep', 14, 'sleep|nap|go to bed'], ['Check the breaker', 9, 'breaker|fuse|fuse box|electric panel'], ['Call the power company', 7, 'call|electric company|hydro|call hydro'], ['Look at the neighbours', 5, 'neighbours|neighbors|look outside|check neighbors|window'], ['Play games', 3, 'games|cards|board games|talk|tell stories']]],
  ['Name something that wakes people up at night.', [['Needing the bathroom', 27, 'bathroom|pee|toilet|washroom'], ['Baby crying', 19, 'baby|kids|child|children'], ['Loud noise', 16, 'noise|sound|neighbours|neighbors|car alarm|thunder|siren'], ['Bad dream', 13, 'nightmare|dream|nightmares'], ['Snoring', 11, 'snore'], ['Phone', 7, 'phone call|notification|alarm|text'], ['Thirst', 3, 'thirsty|water|hungry|hunger']]],
  ['Name something people put on toast.', [['Butter', 37, 'margarine'], ['Jam', 19, 'jelly|marmalade'], ['Peanut butter', 15, ''], ['Nutella', 9, 'chocolate|chocolate spread'], ['Avocado', 8, ''], ['Eggs', 5, 'egg'], ['Cheese', 4, 'cream cheese'], ['Honey', 2, '']]],
  ['Name something you find in a car glove box.', [['Car papers', 36, 'papers|insurance|registration|ownership|documents|manual'], ['Napkins', 21, 'tissues|tissue|napkin|kleenex'], ['Sunglasses', 11, 'glasses'], ['Gloves', 9, 'glove'], ['Gum or candy', 7, 'gum|candy|mints'], ['Phone charger', 5, 'charger|cable'], ['Pen', 5, 'pens'], ['Flashlight', 3, '']]],
  ['Name something people keep for years but never use.', [['Old clothes', 29, 'clothes|dress|jeans|shoes'], ['Exercise machine', 20, 'treadmill|exercise equipment|weights|bike|gym equipment'], ['Fancy dishes', 15, 'dishes|plates|china|good plates|tea set'], ['Old phones', 13, 'phone|phones|cables|chargers|electronics|wires'], ['Books', 9, 'book'], ['Kitchen gadgets', 6, 'kitchen gadget|blender|juicer|bread maker'], ['Toys', 4, 'toy']]],

  // work, school, money
  ['Name a reason people are late for work.', [['Traffic', 34, 'traffic jam|accident on the road|road'], ['Overslept', 31, 'sleeping|slept in|sleep|alarm|missed alarm'], ['Car trouble', 11, 'car problem|car problems|flat tire|car broke down|no gas'], ['Kids', 8, 'children|school drop off|sick kid'], ['Bad weather', 6, 'weather|snow|rain|snowstorm'], ['Missed the bus', 6, 'bus|train|subway|ttc']]],
  ['Name an excuse kids give for not doing homework.', [['I forgot', 28, 'forgot|forget|forgot it at home|left it at home'], ['The dog ate it', 24, 'dog|dog ate it'], ['I was sick', 15, 'sick|headache'], ['I lost it', 10, 'lost|lost it'], ['I did not understand', 8, 'did not understand|too hard|hard|dont understand'], ['Computer problems', 7, 'computer|internet|wifi|printer|laptop'], ['I was busy', 5, 'busy|no time|tired|too tired']]],
  ['Name something people hate about their job.', [['The boss', 28, 'boss|manager'], ['The pay', 24, 'pay|salary|money|low pay'], ['The hours', 18, 'hours|waking up early|early mornings|long hours|schedule'], ['Co-workers', 11, 'coworkers|colleagues|people'], ['The commute', 7, 'commute|traffic|driving|drive'], ['Meetings', 5, 'meeting|emails'], ['Customers', 4, 'customer|clients']]],
  ['Name something people borrow and never give back.', [['Pen', 30, 'pens|pencil'], ['Money', 27, 'cash'], ['Books', 13, 'book'], ['Clothes', 11, 'shirt|sweater|hoodie|dress|jacket'], ['Food containers', 7, 'tupperware|containers|container|dishes|pot'], ['Phone charger', 6, 'charger'], ['Tools', 4, 'tool|screwdriver|hammer'], ['Umbrella', 2, '']]],
  ['Name something people would do first if they won a million dollars.', [['Buy a house', 31, 'house|home|pay mortgage|mortgage'], ['Travel', 20, 'trip|vacation|go on vacation'], ['Quit their job', 13, 'quit|quit job|stop working|retire'], ['Buy a car', 11, 'car|new car'], ['Pay off debts', 8, 'debt|debts|pay debt|bills'], ['Help their family', 7, 'family|parents|give to family'], ['Give to charity', 5, 'charity|donate'], ['Save or invest it', 4, 'save|invest|bank|save it|invest it']]],
  ['Name something people lie about.', [['Age', 31, 'how old they are'], ['Money', 20, 'salary|income|how much they make'], ['Weight', 18, 'how much they weigh'], ['Where they were', 9, 'where they are|on my way|on the way|being late'], ['Their job', 7, 'job|work|experience'], ['Relationships', 7, 'relationship|being single|cheating|love'], ['Being sick', 4, 'sick|health']]],
  ['Name a place where you have to be quiet.', [['Library', 42, ''], ['Mosque or church', 20, 'mosque|church|temple|masjid|place of worship'], ['Movie theatre', 13, 'movies|cinema|theatre|theater|movie theater'], ['Hospital', 9, 'clinic|doctor'], ['Classroom', 7, 'school|class|exam|test'], ['Funeral', 4, 'cemetery|graveyard'], ['Court', 2, 'courtroom']]],
  ['Name a place where you have to wait in line.', [['Grocery store', 26, 'supermarket|store|cashier|costco|walmart|mall|checkout'], ['Bank', 17, 'atm'], ['Airport', 15, 'security|customs'], ['Amusement park', 12, 'theme park|canadas wonderland|wonderland|disney|roller coaster|rides'], ['Restaurant or cafe', 11, 'restaurant|coffee shop|tim hortons|fast food|cafe|starbucks'], ['Bathroom', 7, 'washroom|toilet'], ['Concert or movies', 6, 'concert|movies|movie theatre|cinema|club'], ['Doctor', 3, 'hospital|clinic|emergency']]],
  ['Name something you hate about going to the doctor.', [['The waiting', 34, 'wait|waiting|waiting room|long wait'], ['Needles', 27, 'needle|shots|blood test|injection'], ['Bad news', 13, 'results|diagnosis|finding out something'], ['The cost', 7, 'money|paying|bill|price'], ['Other sick people', 7, 'sick people|germs'], ['Getting undressed', 5, 'undress|taking off clothes|gown|being naked'], ['Being told to lose weight', 3, 'scale|weight|diet|being weighed']]],

  // people
  ['Name something that makes a bad first date.', [['Talking about an ex', 24, 'ex|talk about ex'], ['Being on the phone', 20, 'phone|texting|on phone'], ['Being late', 15, 'late|not showing up|no show'], ['Smelling bad', 12, 'smell|bad breath|bad smell|body odor|fart'], ['Being rude', 10, 'rude|rude to the waiter|bad manners'], ['Nothing to talk about', 9, 'boring|awkward silence|silence|no conversation'], ['Not paying', 5, 'bill|money|splitting the bill|cheap']]],
  ['Name a reason to leave a party early.', [['Tired', 32, 'sleepy|sleep'], ['Feeling sick', 20, 'sick|headache|not feeling well'], ['Bored', 15, 'boring|party is boring'], ['Kids', 12, 'babysitter|children|kids bedtime'], ['Work tomorrow', 10, 'work|early morning|wake up early|school'], ['Someone you do not like', 5, 'ex|fight|people|argument'], ['Long drive', 3, 'drive|far|snow|weather']]],
  ['Name something guests do at a wedding.', [['Dance', 37, 'dancing|dabke'], ['Eat', 26, 'eat cake|eating'], ['Take photos', 11, 'photos|pictures|selfies|take pictures'], ['Give a gift', 8, 'gift|gifts|give money|money'], ['Cry', 6, 'crying'], ['Talk', 5, 'gossip|socialize|chat'], ['Drink', 4, 'drinking']]],
  ['Name a popular wedding gift.', [['Money', 52, 'cash|cheque|check|envelope'], ['Kitchen appliance', 14, 'toaster|blender|coffee machine|air fryer|mixer|microwave'], ['Dishes', 11, 'plates|china|glasses|cups|pots'], ['Gold or jewelry', 9, 'gold|jewelry|jewellery'], ['Gift card', 5, 'gift certificate'], ['Bedding or towels', 4, 'sheets|towels|blanket|bedding'], ['Home decoration', 3, 'decoration|vase|picture frame|painting']]],
  ["Name something you see at a kid's birthday party.", [['Cake', 32, 'cupcakes|candles'], ['Balloons', 27, 'balloon'], ['Presents', 13, 'gifts|gift|present'], ['Kids', 8, 'children|friends'], ['Clown', 6, 'magician|face painter|face painting'], ['Bouncy castle', 5, 'bouncy house|jumping castle|inflatable'], ['Party hats', 4, 'hat|hats'], ['Pizza', 3, '']]],
  ["Name a gift people buy for Mother's Day.", [['Flowers', 39, 'flower|roses'], ['Jewelry', 15, 'jewellery|necklace|gold|ring|earrings'], ['Chocolate', 12, 'chocolates|candy|cake'], ['Perfume', 11, ''], ['Card', 9, 'greeting card'], ['Dinner out', 6, 'dinner|restaurant|brunch|lunch|breakfast'], ['Clothes', 4, 'dress|pajamas|scarf|purse|bag'], ['Spa day', 2, 'spa|massage']]],
  ['Name something grandmothers love to do.', [['Cook', 37, 'cooking|bake|baking|feed people'], ['Spoil the grandkids', 19, 'spoil|grandkids|play with grandkids|give money|babysit'], ['Knit or sew', 14, 'knit|knitting|sew|sewing|crochet'], ['Tell stories', 10, 'stories|talk|gossip'], ['Watch TV', 7, 'tv|watch shows|soap operas'], ['Garden', 5, 'gardening|plants|flowers'], ['Pray', 4, 'praying|read quran']]],
  ['Name something you often find in a purse.', [['Wallet or money', 27, 'wallet|money|cash|cards|credit card'], ['Makeup', 21, 'lipstick|lip gloss|mirror|lip balm'], ['Phone', 15, 'cell phone'], ['Keys', 12, 'key|car keys'], ['Tissues', 10, 'tissue|kleenex|wipes|napkins'], ['Gum', 6, 'candy|mints'], ['Perfume', 4, ''], ['Medicine', 3, 'pills|advil|tylenol|panadol']]],
  ['Name something people are afraid of.', [['Spiders', 22, 'spider|bugs|insects|cockroaches|cockroach'], ['Heights', 20, 'height|falling'], ['Snakes', 15, 'snake'], ['Death', 12, 'dying'], ['The dark', 11, 'dark|night'], ['Flying', 7, 'plane|planes|airplane'], ['Ghosts', 5, 'ghost|jinn|monsters'], ['Public speaking', 5, 'speaking in public|presentations|speech']]],
  ['Name something people do when they think nobody is watching.', [['Pick their nose', 37, 'nose|pick nose'], ['Dance', 18, 'dancing'], ['Sing', 14, 'singing'], ['Pass gas', 12, 'fart|farting|burp'], ['Scratch', 7, 'scratch themselves|itch'], ['Talk to themselves', 6, 'talk to yourself|talk'], ['Eat junk food', 4, 'eat|snack|eat chocolate']]],
  ['Name something people do while they are stuck in traffic.', [['Listen to music', 35, 'music|radio|podcast|listen to the radio'], ['Talk on the phone', 19, 'phone call|call|call someone'], ['Sing', 13, 'singing'], ['Look at their phone', 12, 'phone|text|texting|scroll'], ['Honk', 9, 'horn|honking'], ['Complain', 6, 'swear|yell|get angry|scream'], ['Eat or drink', 4, 'eat|drink|coffee']]],
  ['Name something couples argue about.', [['Money', 32, 'bills|spending'], ['Kids', 16, 'children|parenting'], ['Housework', 15, 'cleaning|chores|dishes|laundry'], ['In-laws', 12, 'in laws|inlaws|mother in law|family'], ['What to eat', 9, 'food|dinner|where to eat|cooking'], ['Jealousy', 6, 'cheating|jealous|ex|other women'], ['TV', 4, 'remote|what to watch|movies'], ['Driving', 3, 'directions']]],
  ['Name something kids always beg their parents for.', [['Toys', 29, 'toy|lego'], ['Candy', 23, 'chocolate|sweets|ice cream|snacks'], ['A phone or tablet', 17, 'phone|ipad|tablet|screen time'], ['A pet', 12, 'pet|dog|puppy|cat'], ['Money', 7, 'cash'], ['Staying up late', 5, 'stay up|stay up late|later bedtime'], ['Video games', 4, 'games|playstation|xbox|roblox|nintendo|robux']]],
  ['Name something your parents told you again and again as a kid.', [['Clean your room', 31, 'clean|room|tidy your room|clean up'], ['Do your homework', 23, 'homework|study'], ['Go to bed', 13, 'sleep|bedtime|go to sleep'], ['Eat your food', 10, 'eat|finish your food|eat your vegetables|finish your plate'], ['Brush your teeth', 8, 'teeth|brush teeth'], ['Be quiet', 6, 'quiet|stop yelling|shut up'], ['Stop fighting', 5, 'fighting|dont fight|be nice']]],

  // seasons and fun
  ["Name a common New Year's resolution.", [['Lose weight', 35, 'diet|weight'], ['Exercise more', 22, 'gym|exercise|go to the gym|work out'], ['Save money', 13, 'money|save|spend less'], ['Quit smoking', 11, 'smoking|stop smoking|stop vaping'], ['Eat healthy', 8, 'healthy food|eat better|less sugar'], ['Read more', 4, 'read|books|reading'], ['Learn something new', 3, 'learn|learn a language|new language|new skill']]],
  ['Name something people do on a snow day.', [['Build a snowman', 24, 'snowman|snow fort'], ['Shovel', 21, 'shovel snow|shovelling|shoveling'], ['Sleep in', 16, 'sleep|stay in bed|nap'], ['Go sledding', 13, 'sledding|sled|tobogganing|toboggan'], ['Watch movies', 10, 'movie|tv|netflix|watch tv'], ['Drink hot chocolate', 8, 'hot chocolate|hot drink|cocoa'], ['Snowball fight', 5, 'snowball|snowballs|throw snowballs']]],
  ['Name something people wear when it is very cold.', [['Jacket', 34, 'coat|winter coat|parka'], ['Gloves', 18, 'mittens|mitts'], ['Hat', 15, 'toque|beanie|tuque'], ['Scarf', 12, ''], ['Boots', 11, 'winter boots'], ['Sweater', 5, 'hoodie'], ['Long underwear', 3, 'thermals|thermal|long johns'], ['Warm socks', 2, 'socks|wool socks']]],
  ['Name something people bring to a picnic.', [['Food', 33, 'sandwiches|sandwich|snacks|fruit|salad'], ['Blanket', 29, 'mat|rug'], ['Drinks', 13, 'water|juice|pop|tea'], ['Basket', 9, 'picnic basket|cooler'], ['Ball', 5, 'games|football|frisbee|soccer ball'], ['Chairs', 5, 'chair|table'], ['Music', 3, 'speaker']]],
  ['Name a food people cook on the barbecue.', [['Burgers', 27, 'burger|hamburger|hamburgers'], ['Chicken', 20, 'wings|chicken wings|shish tawook|tawook'], ['Kebab', 15, 'kabab|kebabs|kafta|kofta|skewers'], ['Steak', 13, 'steaks|beef'], ['Hot dogs', 9, 'hot dog|sausage|sausages'], ['Ribs', 6, 'rib|lamb chops'], ['Corn', 4, ''], ['Vegetables', 3, 'peppers|onions|tomatoes|onion|mushrooms']]],
  ['Name a food that is messy to eat.', [['Spaghetti', 25, 'pasta|noodles'], ['Ribs', 17, 'rib'], ['Chicken wings', 16, 'wings'], ['Tacos', 13, 'taco|burrito'], ['Burger', 11, 'hamburger|burgers|sloppy joe'], ['Ice cream', 6, 'ice cream cone'], ['Shawarma', 5, 'falafel|wrap'], ['Mango', 3, 'watermelon|pomegranate|fruit']]],
  ['Name something that annoys you in a movie theatre.', [['Talking', 37, 'people talking|noise|talk'], ['Phones', 26, 'phone|cell phone|phone light|phone ringing|texting'], ['Kicking your seat', 11, 'kicking|kick|seat kicking'], ['Loud chewing', 8, 'chewing|eating|loud eating|popcorn noise'], ['Crying baby', 6, 'baby|kids|babies'], ['Tall person in front', 5, 'tall person|tall|big head|cannot see'], ['Expensive popcorn', 4, 'expensive|prices|price|popcorn']]],

  // home culture: things the whole room knows
  ['Name something Canada is famous for.', [['Hockey', 28, 'ice hockey'], ['Maple syrup', 24, 'maple|maple leaf'], ['Cold and snow', 17, 'cold|snow|winter|weather|ice'], ['Niagara Falls', 9, 'niagara'], ['Nice people', 7, 'being nice|saying sorry|sorry|polite|politeness|kindness'], ['Tim Hortons', 6, 'tims|coffee'], ['Poutine', 5, ''], ['Moose', 2, 'beaver|goose|geese|bear']]],
  ['Name something you always find at an Arab wedding.', [['Dabke', 28, 'dabkeh|dancing|dance'], ['Loud music', 22, 'music|singer|dj|drums|tabla|songs'], ['Lots of food', 18, 'food|mansaf|rice|buffet|dinner'], ['Gold', 10, 'jewelry|gold set'], ['Zaghareet', 8, 'zaghrouta|zalghouta|ululation|zaghroota'], ['Big cake', 6, 'cake|wedding cake'], ['Many guests', 5, 'guests|people|relatives|family|big family|kids|cousins']]],
  ['Name something Arab families serve when guests visit.', [['Coffee', 29, 'arabic coffee|qahwa|ahweh|turkish coffee'], ['Tea', 23, 'chai|shai'], ['Sweets', 15, 'baklava|knafeh|kunafa|maamoul|cake|dessert|biscuits'], ['Fruit', 11, 'fruits|watermelon|oranges'], ['Nuts', 9, 'seeds|bizir|bizr|mukassarat'], ['Juice', 5, 'pop|soda|pepsi|cold drink|water'], ['Chocolate', 4, 'candy'], ['Dates', 3, 'date']]],
  ['Name something people put on a manakish.', [['Zaatar', 40, 'zatar|za3tar|thyme'], ['Cheese', 30, 'jibneh|akkawi|halloumi|mozzarella'], ['Meat', 13, 'minced meat|lahmeh|beef|ground beef'], ['Labneh', 7, 'labne'], ['Vegetables', 4, 'tomato|tomatoes|cucumber|mint|olives'], ['Egg', 3, 'eggs'], ['Nutella', 2, 'chocolate']]],
  ['Name a Middle Eastern food everyone loves.', [['Shawarma', 34, 'shawerma|chicken shawarma'], ['Hummus', 20, 'hommos|humus'], ['Falafel', 15, 'felafel'], ['Mansaf', 9, 'mansef'], ['Kebab', 7, 'kabab|kafta|kofta|shish tawook'], ['Knafeh', 5, 'kunafa|kanafeh|knafe'], ['Tabbouleh', 4, 'tabouleh|tabouli'], ['Baklava', 3, 'baklawa']]]
];

// Short ones for the Last Five: two players, five questions, one clock.
export const FEUD_FAST = [
  ['Something you are making if you buy milk, eggs, sugar and cream', [['Cake', 75, 'milk cake|cupcakes'], ['Pie', 9, ''], ['Ice cream or custard', 7, 'ice cream|custard|pudding|flan|dessert|pastry'], ['Pancakes', 6, 'waffles|crepes|pancake']], 1],
  ['A fruit that is red', [['Apple', 36, ''], ['Strawberry', 33, ''], ['Cherry', 13, 'cherries'], ['Watermelon', 8, ''], ['Raspberry', 4, ''], ['Pomegranate', 3, 'rumman']]],
  ['Something you put in tea', [['Sugar', 39, ''], ['Milk', 20, 'cream'], ['Mint', 15, 'nana|na3na3'], ['Honey', 12, ''], ['Lemon', 10, ''], ['Sage', 2, 'maramiyeh|maramia']]],
  ['An animal with a long neck', [['Giraffe', 76, ''], ['Ostrich', 8, ''], ['Swan', 5, ''], ['Camel', 4, ''], ['Llama', 3, 'alpaca'], ['Flamingo', 2, '']]],
  ['A hot country', [['Saudi Arabia', 21, 'saudi|ksa'], ['Egypt', 17, ''], ['Mexico', 12, ''], ['India', 11, ''], ['UAE', 10, 'emirates|dubai|united arab emirates'], ['Brazil', 8, ''], ['Kuwait', 6, ''], ['Jordan', 5, '']]],
  ['A cold country', [['Canada', 41, ''], ['Russia', 23, ''], ['Iceland', 11, ''], ['Norway', 7, ''], ['Greenland', 5, ''], ['Sweden', 4, ''], ['Finland', 4, ''], ['Antarctica', 3, '']]],
  ['Something that is yellow', [['Sun', 33, ''], ['Banana', 31, 'bananas'], ['Lemon', 14, 'lemons'], ['School bus', 7, 'bus'], ['Taxi', 4, 'cab'], ['Corn', 3, ''], ['Flower', 3, 'sunflower|flowers'], ['Egg yolk', 2, 'egg']]],
  ['A pizza topping', [['Pepperoni', 41, ''], ['Cheese', 18, 'mozzarella'], ['Mushrooms', 13, 'mushroom'], ['Olives', 8, 'olive'], ['Pineapple', 7, ''], ['Peppers', 4, 'pepper|green pepper|green peppers'], ['Chicken', 4, ''], ['Onions', 2, 'onion']]],
  ['A famous Arab singer', [['Fairuz', 27, 'fairouz|fayrouz|feiruz'], ['Um Kulthum', 21, 'oum kalthoum|umm kulthum|om kolthom|um kalthoum|om kalthoum'], ['Amr Diab', 18, ''], ['Nancy Ajram', 13, 'nancy'], ['Kadim Al Sahir', 6, 'kazem|kazim|kathem|kadim|kathim'], ['Abdel Halim Hafez', 5, 'abdel halim|abdelhalim'], ['Elissa', 3, ''], ['Haifa Wehbe', 3, 'haifa']]],
  ['Something you take off when you get home', [['Shoes', 52, 'boots|shoe'], ['Jacket', 21, 'coat'], ['Clothes', 9, 'pants|work clothes'], ['Bra', 6, ''], ['Socks', 5, ''], ['Watch or jewelry', 3, 'watch|jewelry|rings'], ['Makeup', 2, '']]],
  ['A sport with a ball', [['Soccer', 34, 'football'], ['Basketball', 30, ''], ['Baseball', 11, ''], ['Tennis', 10, ''], ['Volleyball', 8, ''], ['Golf', 3, ''], ['Table tennis', 2, 'ping pong']]],
  ['Something you find in a bathroom', [['Toilet', 33, ''], ['Toilet paper', 13, ''], ['Soap', 12, 'hand soap'], ['Mirror', 10, ''], ['Towel', 9, 'towels'], ['Sink', 8, ''], ['Shower', 7, 'bath|bathtub|tub'], ['Toothbrush', 6, 'toothpaste']]],
  ['A breakfast food', [['Eggs', 38, 'egg|omelette|omelet'], ['Cereal', 15, 'corn flakes'], ['Pancakes', 14, 'pancake|waffles'], ['Toast', 10, 'bread'], ['Foul', 6, 'ful|fool'], ['Labneh', 5, 'labne'], ['Oatmeal', 4, 'oats'], ['Cheese', 3, '']]],
  ['Something with wheels', [['Car', 42, ''], ['Bicycle', 24, 'bike'], ['Skateboard', 7, ''], ['Bus', 6, ''], ['Truck', 5, ''], ['Shopping cart', 5, 'cart'], ['Scooter', 4, ''], ['Suitcase', 3, 'luggage']]],
  ['A reason to call in sick', [['Flu or cold', 35, 'flu|cold'], ['Fever', 16, ''], ['Headache', 15, 'migraine'], ['Stomach ache', 13, 'stomach|diarrhea|stomach pain'], ['Food poisoning', 7, ''], ['Just tired', 7, 'tired|sleepy|lazy|do not want to work'], ['Sick kid', 4, 'kids|child|kid']]],
  ['Something people eat in Ramadan', [['Dates', 31, 'date'], ['Soup', 24, 'lentil soup|shorba|shorbat adas'], ['Sambousek', 15, 'samosa|sambosa|sambusa|samboosa'], ['Qatayef', 14, 'atayef|katayef|gatayef'], ['Rice and meat', 7, 'rice|mansaf|maqluba|maqlouba|meat'], ['Fattoush', 5, 'salad']]],
  ['Something you have to charge', [['Phone', 64, 'cell phone|iphone'], ['Laptop', 13, 'computer'], ['Watch', 6, 'smart watch|apple watch'], ['Headphones', 5, 'airpods|earbuds'], ['Car', 4, 'electric car|tesla'], ['Tablet', 4, 'ipad'], ['Battery', 2, 'batteries|power bank']]],
  ['A pet people keep at home', [['Dog', 41, 'puppy'], ['Cat', 37, 'kitten'], ['Fish', 8, 'goldfish'], ['Bird', 6, 'parrot|canary'], ['Hamster', 3, 'guinea pig'], ['Rabbit', 2, 'bunny']]],
  ['Something you see in the sky', [['Clouds', 25, 'cloud'], ['Sun', 24, ''], ['Stars', 17, 'star'], ['Birds', 13, 'bird'], ['Moon', 10, ''], ['Airplane', 8, 'plane|planes']]],
  ['A vegetable kids do not like', [['Broccoli', 44, ''], ['Spinach', 17, ''], ['Brussels sprouts', 9, ''], ['Eggplant', 7, ''], ['Okra', 6, 'bamia|bamyeh'], ['Onions', 5, 'onion'], ['Peas', 4, ''], ['Cauliflower', 3, '']]],
  ['A reason to honk at someone', [['Cut you off', 33, 'cut off|bad driver|bad driving'], ['Light is green', 29, 'green light|green|not moving'], ['Driving too slow', 15, 'slow|slow driver'], ['To say hi', 8, 'hello|say hello|hi'], ['About to hit you', 6, 'danger|accident|crash'], ['A wedding', 4, 'wedding']]],
  ['Something you find in a school bag', [['Books', 37, 'book|textbook'], ['Pens and pencils', 20, 'pen|pencil|pencil case|pencils|pens'], ['Lunch', 14, 'lunch box|sandwich|food|snack'], ['Notebook', 11, 'paper|binder'], ['Laptop', 6, 'computer|ipad'], ['Water bottle', 5, 'water'], ['Homework', 3, '']]],
  ['A famous tower or building', [['Eiffel Tower', 40, 'eiffel'], ['CN Tower', 21, ''], ['Burj Khalifa', 15, 'khalifa|burj'], ['Empire State Building', 7, 'empire state'], ['Leaning Tower of Pisa', 6, 'pisa|leaning tower'], ['Big Ben', 4, ''], ['White House', 2, ''], ['Taj Mahal', 2, '']]],
  ['A flavour of ice cream', [['Chocolate', 35, ''], ['Vanilla', 31, ''], ['Strawberry', 14, ''], ['Mint chocolate', 5, 'mint|mint chocolate chip'], ['Cookies and cream', 4, 'oreo'], ['Mango', 3, ''], ['Pistachio', 3, ''], ['Cookie dough', 2, '']]],
  ['Something that smells bad', [['Garbage', 27, 'trash'], ['Feet or socks', 18, 'feet|socks|shoes|foot'], ['Fart', 12, 'gas'], ['Poop or diaper', 12, 'diaper|poop|toilet'], ['Fish', 9, ''], ['Skunk', 8, ''], ['Sweat', 6, 'armpits|body odor|armpit'], ['Garlic or onion', 4, 'garlic|onion|onions']]],
  ['Something you do on your phone', [['Call', 25, 'talk'], ['Text', 24, 'message|whatsapp'], ['Social media', 20, 'instagram|tiktok|facebook|scroll|snapchat'], ['Play games', 10, 'games|game'], ['Take photos', 9, 'selfie|pictures|photo|photos'], ['Watch videos', 8, 'youtube|videos']]],
  ['A spice in the kitchen', [['Salt', 28, ''], ['Pepper', 24, 'black pepper'], ['Cinnamon', 11, ''], ['Cumin', 10, 'kamoun|kammoun'], ['Paprika', 8, ''], ['Turmeric', 6, 'kurkum'], ['Sumac', 4, ''], ['Curry', 3, '']]],
  ['Something you order at a cafe', [['Coffee', 44, 'latte|cappuccino|espresso|americano'], ['Tea', 15, 'chai'], ['Hot chocolate', 9, ''], ['Croissant', 8, ''], ['Cake', 7, 'cheesecake'], ['Muffin', 5, ''], ['Cookie', 4, 'cookies'], ['Sandwich', 4, 'bagel']]],
  ['A reason to cry happy tears', [['Wedding', 32, 'getting married|marriage'], ['New baby', 29, 'baby|birth'], ['Graduation', 14, 'graduating'], ['Seeing family again', 10, 'reunion|family'], ['Winning money', 6, 'lottery|winning'], ['Laughing', 4, 'joke|laugh']]],
  ['An animal at the zoo', [['Lion', 32, 'lions'], ['Monkey', 17, 'gorilla|monkeys'], ['Elephant', 15, ''], ['Giraffe', 11, ''], ['Tiger', 9, ''], ['Zebra', 5, ''], ['Bear', 5, 'panda|polar bear'], ['Penguin', 2, '']]]
];

// What Abu Shanab says when he hosts. Each moment has a few lines, and one is picked. Change a line: record it again (tools/voice).
export const FEUD_SAY = {
  buzz: ['Hands on your buzzers!', 'Two players. One buzzer. No mercy.'],
  top: ['Number one answer!', 'Top of the board! The khaltos are proud of you.', 'Number one! Did you call your mother?'],
  hit: ["It's on the board!", 'Yes! The khaltos agree.', 'Good answer, habibi!', 'Correct! Somebody listens to their mother.'],
  miss: ['That is not on the board, habibi.', 'I looked and I looked. It is not there.', 'No, habibi. No.', 'My ears hurt. Wrong!'],
  two: ['Two strikes. One more, and they steal it all.', 'Two strikes! Now I can smell the fear.'],
  slow: ['Too slow! That is a strike.'],
  dup: ['We already have that one. Listen, habibi!'],
  choose: ['Will you play, or will you pass?'],
  again: ['Nobody got it. Next two, come here.'],
  steal: ['Three strikes! Now the others can steal it. One answer. Whisper!', "Three strikes, you're out! Who wants to steal?"],
  stole: ['Stolen! Right from their hands!', 'Thieves! Beautiful thieves!'],
  safe: ['No steal! The points stay at home.'],
  sweep: ['The whole board! Every single answer!'],
  double: ['From now on, points are doubled.'],
  triple: ['This question is worth triple points.'],
  sudden: ['Sudden death! Only the number one answer counts. Say it first, and you win the game.'],
  last5: ['The Last Five! Only the winning team plays. Two players, five questions each. Two hundred points makes you legends.'],
  second: ['Bring back the second player! Same five questions. And no repeating.'],
  legend: ['Two hundred! You are legends!'],
  nolegend: ['So close to being legends. So close to being nobody.'],
  flop: ['The khaltos are very, very disappointed in you.'],
  win: ['We have our winners! The khaltos will talk about this for years.']
};
export const feudLines = () => [...Object.values(FEUD_SAY).flat(), ...FEUD.map(q => q[0])];

// a guess that is already on the board: always says which answer it counted as
const esc = v => v.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
export const dupText = (d, tail) => { const as = String(d.as || ''), t = String(d.text || ''), same = bare(as) === bare(t); return `${t && !same ? `<b>${esc(t)}</b> counts as <b>${esc(as)}</b>, which` : `<b>${esc(as || 'That')}</b>`} ${tail} Try again!`; };

// ---------- judging a typed answer ----------
// The same idea said another way counts ("waking up early" is "wake up early", "kids" is "children"); a different thing never does.
const bare = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\b(a|an|the|my|your|their|his|her|our|some|to|of|is|are|and|or)\b/g, ' ').replace(/\s+/g, ' ').trim();
const words = s => bare(s).split(' ').filter(Boolean);
// words that carry no meaning of their own in an answer; only ignored when something else is left
const SMALL = new Set('i im am we you me it its they he she them this that these those up in on at for with from by out off down into over when while if so very really too more most much many lot lots always just also be being been get gets getting got go goes going do does doing did have has having had make makes making take takes taking people person someone somebody something thing things stuff everyone'.split(' '));
const SAME = {}; // one meaning, several words
`wake woke woken awake|eat ate eaten|buy bought purchase|sleep slept asleep|lose lost losing|forget forgot forgotten|break broke broken|drive drove driven|drink drank drunk|sing sang sung|speak spoke|talk talked|steal stole stolen|throw threw thrown|write wrote written|fight fought|tell told|fall fell fallen|wear wore worn|run ran|swim swam|leave left|pay paid|spend spent|send sent|think thought|teach taught|hide hid hidden|bite bit bitten|see saw seen|give gave given|sit sat|build built|dream dreamt|quit quitting|lie lying
child children kid kids|man men|woman women|foot feet|tooth teeth|mouse mice|person persons|wife wives|knife knives|leaf leaves|goose geese
mom mother mum mama mommy|dad father baba daddy|grandma grandmother teta|grandpa grandfather|tv television telly|phone cellphone mobile smartphone|photo picture photograph pic|bike bicycle|sofa couch|garbage trash rubbish|movie film|pajama pyjama pj|doctor dr|fridge refrigerator|neighbor neighbour|color colour|favorite favourite|mold mould moldy mouldy|snooze snoozing|exercise exercising`
  .split(/[|\n]/).forEach(g => { const w = g.trim().split(' '); w.forEach(x => SAME[x] = w[0]); });
// every base form a word could come from: "waking" -> wak, wake; "shopping" -> shopp, shopp(e), shop
const formCache = new Map();
function forms(w) {
  let f = formCache.get(w); if (f) return f;
  f = new Set([w]); const add = x => { if (x.length > 1) f.add(x); };
  if (w.length > 3 && w !== 'news' && /[^su]s$/.test(w)) { add(w.slice(0, -1)); if (/(ch|sh|x|ss|z|o)es$/.test(w)) add(w.slice(0, -2)); if (/ies$/.test(w)) add(w.slice(0, -3) + 'y'); }
  else if (/sses$/.test(w)) add(w.slice(0, -2)); else if (/^[^aeiouy][^aeiouy]s$/.test(w)) add(w.slice(0, -1)); // tvs, djs
  const m = w.length > 4 && w !== 'tired' && /^(.*[aeiouy].*)(ing|ed)$/.exec(w);
  if (m) { add(m[1]); add(m[1] + 'e'); if (/([bcdfgklmnprtv])\1$/.test(m[1])) add(m[1].slice(0, -1)); if (m[2] === 'ed' && /i$/.test(m[1])) add(m[1].slice(0, -1) + 'y'); if (m[2] === 'ing' && /y$/.test(m[1])) add(m[1].slice(0, -1) + 'ie'); }
  [...f].forEach(x => SAME[x] && f.add('=' + SAME[x]));
  formCache.set(w, f); return f;
}
const kin = (a, b) => { const B = forms(b); for (const x of forms(a)) if (B.has(x)) return true; return false; };
function dist(a, b) {
  let pp = null, p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1); }
    pp = p; p = c;
  }
  return p[b.length];
}
// words the game itself uses: one of these is never taken for a typo of another ("money" is not "monkey")
let vocab = null;
const known = w => (vocab ||= new Set(['monkey', 'money', 'horse', 'house', 'mouse', 'bread', 'break', ...[...FEUD, ...FEUD_FAST].flatMap(q => q[1].flatMap(a => words(a[0] + ' ' + String(a[2] || '').replaceAll('|', ' '))))])).has(w);
const bones = w => w.replace(/[aeiouy]/g, ''); // shawerma and shawarma are one word, password and passport are not
// spelling slips are forgiven in longer words only, so "cat" is never "car"
const near = (a, b) => Math.min(a.length, b.length) >= 5 && a[0] === b[0] && !(known(a) && (a.length < 7 || bones(a) !== bones(b))) && dist(a, b) <= (b.length >= 8 ? 2 : 1);
// how well two words agree: 3 the same, 2 another form of it, 1 a typo, 0 no
const agree = (a, b) => a === b ? 3 : kin(a, b) ? 2 : near(a, b) ? 1 : 0;
// index of the answer a guess means, or -1. The closer the words, the better; a whole match beats one found inside a longer sentence.
export function feudMatch(text, answers) {
  const g = words(text); if (!g.length) return -1;
  const big = l => { const k = l.filter(x => !SMALL.has(x)); return k.length ? k : l; };
  const plain = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, ''), raw = plain(text), joined = g.join(''), core = big(g); let best = -1, score = 0;
  // every word of b has a partner in a; the value says how close they are on average
  const inside = (a, b) => { let t = 0; for (const x of b) { const v = Math.max(...a.map(y => agree(y, x))); if (!v) return 0; t += v; } return t / b.length; };
  answers.forEach(([name, , also], i) => {
    for (const alt of [name, ...String(also || '').split('|')]) {
      const w = words(alt); if (!w.length) continue;
      const j = w.join(''), k = big(w); let s = 0, v;
      if (joined === j || raw === plain(alt)) s = 1000;
      else if ((v = inside(g, w)) && inside(w, g)) s = 800 + v * 10;
      else if (near(joined, j)) s = 700 - dist(joined, j);
      else if ((v = inside(core, k)) && inside(k, core)) s = 600 + v * 10;
      else if (inside(g, w)) s = 100 + inside(g, w) * 10 + j.length;
      else if (v && k.length > 1) s = 90 + v; // all its real words are in there, with others around them
      if (s > score) { score = s; best = i; }
    }
  });
  return best;
}
