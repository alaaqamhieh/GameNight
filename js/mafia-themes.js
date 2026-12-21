// Mafia themes: each one is its own story world, with its own town, villains, role names, characters,
// scenery, music mood and narrator lines. Lines carry no player names, so each can be recorded once;
// the TV shows the names. Blood is drawn as a stylized ink splash and can be switched off in setup.
// All writing here is original.

export const THEMES = {
  noir: {
    name: 'Noir City', era: '1940s gangsters', town: 'Port Ashford', bad: 'The Syndicate',
    roles: { mafia: 'Gangster', doctor: 'Surgeon', detective: 'Inspector', citizen: 'Citizen' },
    icons: { mafia: 'venetian-mask', doctor: 'stethoscope', detective: 'search', citizen: 'house' },
    colors: { mafia: '#ff4d4d', doctor: '#4fd1c5', detective: '#b388ff', citizen: '#f2c94c' },
    paper: 'The Ashford Herald', out: 'leaves town on the midnight train',
    people: ['the Jazz Singer', 'the Cab Driver', 'the Newsboy', 'the Bartender', 'the Pawnbroker', 'the Florist', 'the Banker', 'the Dock Worker', 'the Shoe Shiner', 'the Photographer', 'the Tailor', 'the Night Nurse', 'the Piano Player', 'the Mayor\'s Clerk', 'the Ice Man', 'the Radio Host', 'the Bookie', 'the Lamplighter'],
    lines: {
      intro: ['Port Ashford. A city of rain, neon, and secrets. Somewhere in this room, the Syndicate is already at work. Look at your phone, and trust no one.'],
      dealt: ['Everybody knows their part. Collars up, hats down. The first night begins.'],
      night: ['The rain picks up. The neon signs buzz and flicker out. Eyes on your own phone, and not a sound.', 'Midnight in Port Ashford. A car with no headlights rolls slowly down the street. Make your moves.', 'Another night. Somewhere a saxophone plays a sad tune, and the Syndicate meets in the back room.'],
      kill: ['Morning. The paper boy is shouting the headline before the sun is up. They found a body in the alley behind the jazz club, and a single ace of spades on the ground.', 'Dawn breaks over the docks. A coat, a hat, and a pair of shoes were found at the end of pier nine. Their owner was not.', 'The milkman found the door wide open and the radio still playing. The Syndicate has struck again.', 'Morning in Port Ashford. A black car was seen leaving the hotel at three in the morning. One room is now very, very quiet.', 'The city wakes up to sirens. A red rose was left on a doorstep, the Syndicate\'s calling card.'],
      saved: ['The sun comes up, and every chair at the diner is full. The Syndicate came calling last night, but a surgeon worked until dawn and saved a life.', 'Gunshots in the night, and yet everyone is here. A steady pair of hands patched someone up just in time.'],
      quiet: ['A quiet night in Port Ashford, which is exactly what makes the Inspector nervous.', 'The rain washed the streets clean. Nobody was hurt. For now.'],
      talk: ['Pull up a chair. Somebody at this table is lying through their teeth. You have a few minutes to find out who.', 'The city wants answers. Ask hard questions, watch for shaking hands, and follow the money.'],
      vote: ['Time is up. Vote on your phones. Who rides the midnight train out of town?'],
      out: ['The verdict is in. The city has chosen.', 'Hands are raised, and the case is closed.'],
      tie: ['The room is split. Nobody leaves town tonight.'],
      wasMafia: ['They were with the Syndicate.'],
      wasTown: ['They were innocent. The real gangsters are still among you.'],
      last: ['Before they go, one last word. Make it count.'],
      winTown: ['The last of the Syndicate is behind bars. For the first time in years, the sun shines on Port Ashford. The citizens win!'],
      winMafia: ['The Syndicate owns every street, every club, and every vote in Port Ashford. The gangsters win!']
    }
  },
  village: {
    name: 'Moonlit Village', era: 'werewolves', town: 'Thornwick', bad: 'The Pack',
    roles: { mafia: 'Werewolf', doctor: 'Healer', detective: 'Seer', citizen: 'Villager' },
    icons: { mafia: 'moon', doctor: 'leaf', detective: 'eye', citizen: 'house' },
    colors: { mafia: '#ff6b5a', doctor: '#6fd08c', detective: '#9ecbff', citizen: '#e8c27a' },
    paper: 'The Village Notice Board', out: 'is walked to the edge of the forest',
    people: ['the Baker', 'the Blacksmith', 'the Miller', 'the Shepherd', 'the Weaver', 'the Innkeeper', 'the Candlemaker', 'the Woodcutter', 'the Beekeeper', 'the Fisher', 'the Potter', 'the Bell Ringer', 'the Herbalist', 'the Tanner', 'the Goose Keeper', 'the Cobbler', 'the Scribe', 'the Hunter'],
    lines: {
      intro: ['Welcome to Thornwick, a village at the edge of a very old forest. When the moon is full, some neighbours are not quite human. Look at your phone, and keep your secret.'],
      dealt: ['The moon is rising. Bolt your doors. The first night begins.'],
      night: ['The full moon rises over Thornwick. Somewhere in the trees, something howls. Keep your eyes on your own phone.', 'The candles go out one by one. The forest is listening. Make your choice in silence.', 'Night again. The dogs will not stop barking, and the Pack is hungry.'],
      kill: ['The rooster crows, and the village gathers at the well. There are claw marks on a cottage door, and one bed is empty.', 'Morning mist hangs over the fields. Wolf tracks lead from the forest to the village square, and back again.', 'The bell ringer sounds the alarm at dawn. A lantern lies broken in the lane, still warm.', 'Sunrise. The sheep are restless and the chickens are silent. Thornwick has lost one of its own.', 'The village wakes to torn curtains and muddy paw prints across a kitchen floor. The Pack was here.'],
      saved: ['The sun rises, and everyone is here. Something prowled the lanes last night, but a healer\'s herbs were stronger.', 'A howl, a scream, and then silence. Yet every villager is here this morning. The Healer was watching.'],
      quiet: ['A peaceful night. Even the wolves were sleeping.', 'Only the wind moved through Thornwick last night. Everyone is safe.'],
      talk: ['Gather in the square. One of these friendly faces grows fur at night. Who is it?', 'Talk it over by the fire. Who was out late? Who smells of the forest?'],
      vote: ['The sun is setting. Vote on your phones. Who will be sent away from Thornwick?'],
      out: ['The village has decided.', 'The torches are lit, and the choice is made.'],
      tie: ['The village cannot agree. Everyone goes home, and bolts the door.'],
      wasMafia: ['They were a werewolf.'],
      wasTown: ['They were only a villager. The wolves are still among you.'],
      last: ['They may say a few last words before they go.'],
      winTown: ['The last wolf is gone, and the forest is quiet at last. Thornwick sleeps soundly. The villagers win!'],
      winMafia: ['The howling never stops now. Thornwick belongs to the Pack. The werewolves win!']
    }
  },
  desert: {
    name: 'Arabian Nights', era: 'thieves of the old bazaar', town: 'the Oasis of Zahra', bad: 'The Forty Thieves',
    roles: { mafia: 'Thief', doctor: 'Healer', detective: 'Vizier', citizen: 'Merchant' },
    icons: { mafia: 'flame', doctor: 'heart', detective: 'eye', citizen: 'gem' },
    colors: { mafia: '#ff7a4d', doctor: '#4fd1c5', detective: '#f6d27a', citizen: '#c8a2ff' },
    paper: 'The Town Crier', out: 'is put on a camel and sent into the desert',
    people: ['the Carpet Seller', 'the Spice Merchant', 'the Coffee Maker', 'the Storyteller', 'the Potter', 'the Camel Driver', 'the Lantern Maker', 'the Silversmith', 'the Baker', 'the Perfumer', 'the Water Carrier', 'the Musician', 'the Calligrapher', 'the Tailor', 'the Date Farmer', 'the Astronomer', 'the Glassblower', 'the Falconer'],
    lines: {
      intro: ['Welcome to the Oasis of Zahra, where the bazaar never sleeps and every lamp hides a story. Tonight, a band of thieves walks among the merchants. Look at your phone, and guard your secret.'],
      dealt: ['The call of the night owl echoes over the dunes. The first night begins.'],
      night: ['The lanterns of the bazaar go dark, and the desert wind sweeps through the empty market. Eyes on your own phone.', 'A crescent moon hangs over the palm trees. Somewhere, a secret door opens in the rock. Make your choice in silence.', 'Night falls on the oasis. The camels kneel, the fires burn low, and the thieves gather.'],
      kill: ['The call to morning wakes the oasis. A merchant\'s tent stands empty, the carpets thrown aside, and a curved dagger left in the sand.', 'Dawn over the dunes. Footprints lead from the well into the desert, and the wind is already covering them.', 'The bazaar opens, but one stall stays shut. Only a broken lantern and a trail of spilled spices remain.', 'Sunrise in Zahra. A camel wandered back to town alone, its saddle empty.', 'The town crier rings his bell at first light. The thieves struck in the night, and a seat by the fountain is empty.'],
      saved: ['Morning comes, and every merchant opens their stall. The thieves crept in last night, but the Healer\'s remedies saved a life.', 'A cry rang out in the night, yet no one is missing. A wise healer was awake and ready.'],
      quiet: ['A calm night. Only the stars moved over the oasis.', 'The desert was silent, and the thieves stayed in their cave. Everyone is safe.'],
      talk: ['Gather by the fountain. Somewhere in this bazaar, a thief is smiling and pouring the tea. Find them.', 'Speak, merchants. Who was seen near the old well? Whose purse grew heavier overnight?'],
      vote: ['The sun sets over the dunes. Vote on your phones. Who will be sent into the desert?'],
      out: ['The elders have spoken.', 'The oasis has made its choice.'],
      tie: ['The council cannot agree. The tea goes cold, and nobody leaves.'],
      wasMafia: ['They were one of the thieves.'],
      wasTown: ['They were an honest merchant. The thieves are still among you.'],
      last: ['They may speak their final words before the caravan leaves.'],
      winTown: ['The last thief is caught, and the treasure is returned. Music fills the bazaar of Zahra once more. The merchants win!'],
      winMafia: ['The thieves now rule the oasis, and every lamp belongs to them. The thieves win!']
    }
  },
  manor: {
    name: 'Masquerade Manor', era: 'a haunted masked ball', town: 'Ravencourt Manor', bad: 'The Phantoms',
    roles: { mafia: 'Phantom', doctor: 'Physician', detective: 'Investigator', citizen: 'Guest' },
    icons: { mafia: 'ghost', doctor: 'stethoscope', detective: 'search', citizen: 'venetian-mask' },
    colors: { mafia: '#ff5c8a', doctor: '#5ed6c0', detective: '#a9b8ff', citizen: '#e9c46a' },
    paper: 'A letter sealed in black wax', out: 'is shown to the front gates, and the doors lock behind them',
    people: ['the Countess', 'the Butler', 'the Opera Singer', 'the Painter', 'the Duke', 'the Governess', 'the Fortune Teller', 'the Gardener', 'the Admiral', 'the Poet', 'the Heiress', 'the Chef', 'the Magician', 'the Professor', 'the Violinist', 'the Maid', 'the Explorer', 'the Clockmaker'],
    lines: {
      intro: ['Welcome to the masquerade at Ravencourt Manor. Behind the masks and the music, some guests are not what they seem. Look at your phone, and do not let your mask slip.'],
      dealt: ['The grandfather clock strikes twelve. The candles dim. The first night begins.'],
      night: ['The orchestra stops mid song. One by one, the candles go out across the ballroom. Eyes on your own phone.', 'A cold draft moves through the long hallway, and the portraits seem to watch you. Make your choice in silence.', 'Midnight at Ravencourt. Somewhere upstairs, a door creaks open by itself.'],
      kill: ['Morning light comes through the stained glass. In the library, a chair sits empty, and a white mask lies cracked on the floor.', 'The guests gather for breakfast. One place setting is untouched, and the candle beside it was snuffed out in the night.', 'Dawn at Ravencourt. A music box is playing alone in the ballroom, and its owner is nowhere to be found.', 'The butler rings the morning bell. The east wing is silent, and a velvet glove lies on the stairs.', 'The fog lifts from the gardens. Footsteps lead into the maze, and none come out.'],
      saved: ['Morning, and every guest is accounted for. A phantom visited a bedroom last night, but the Physician arrived in time.', 'A scream in the night, a slammed door, and yet all the guests are here. Someone was saved.'],
      quiet: ['A strangely quiet night. Even the ghosts kept to themselves.', 'Only the clock moved last night. Every guest is safe.'],
      talk: ['Gather in the drawing room. Behind one of these masks hides a phantom. Who is it?', 'Talk, dear guests. Who left the ballroom early? Whose candle was still burning at three?'],
      vote: ['The clock strikes six. Vote on your phones. Who will be shown the door?'],
      out: ['The guests have decided.', 'The masks turn, and the choice is made.'],
      tie: ['The guests are divided. The ball goes on, for now.'],
      wasMafia: ['Behind the mask, a phantom.'],
      wasTown: ['Behind the mask, an innocent guest. The phantoms remain.'],
      last: ['One final word before the doors close behind them.'],
      winTown: ['The last phantom fades with the dawn. The curtains open, and the music plays again. The guests win!'],
      winMafia: ['The candles will never be lit again. Ravencourt belongs to the Phantoms. The phantoms win!']
    }
  }
};
// Same role names in every theme, so nobody has to learn new words (the stories keep their own flavour).
export const ROLE_NAMES = { mafia: 'Mafia', doctor: 'Doctor', detective: 'Detective', citizen: 'Civilian' };
for (const t of Object.values(THEMES)) t.roles = { ...ROLE_NAMES };
export const THEME_KEYS = Object.keys(THEMES);
export const themeOf = k => THEMES[k] || THEMES.noir;
// every narrator line in every theme, for the recording tool
export const allThemeLines = () => THEME_KEYS.flatMap(k => Object.values(THEMES[k].lines).flat());
