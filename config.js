/* EDIT ME, UTSAV. This is the only file you need to touch. */
const CONFIG = {
  from: "Utsav",
  to: "Sneha",

  // The opening. The first line waits for her, the next two appear while she holds the heart, the last when the sun is up.
  opening: [
    "Sneha, I have something to ask you.",
    "I've been carrying this question for a long time.",
    "Stay with me. Almost there.",
    "But first, let me make you laugh."
  ],

  // The big one.
  question: "Will you marry me?",

  // The line just above the big question.
  askIntro: "You said yes once, at TCS. Now for the permanent position.",

  // How you happened, oldest first. Each one is a stop on the drive. date is year-month-day.
  // Use when instead of date for something that has no single day.
  // {days} in a line turns into the number of days since that date, and keeps counting.
  story: [
    { scene: "call", date: "2022-08-17", title: "First call", line: "You were the intern. It was strictly a work call. Allegedly." },
    { scene: "eyes", date: "2022-09-07", title: "First eye contact", line: "Forgot my own employee ID." },
    { scene: "dinner", date: "2022-09-23", title: "First dinner", place: "Legends Of Punjab, Gandhi Nagar", line: "The food was great. Probably. I was looking at you." },
    { scene: "bunk", date: "2022-09-30", title: "First bunk", place: "Urban Chowk", line: "Dear manager, we were in a very important meeting." },
    { scene: "garba", date: "2022-10-01", title: "First garba date", line: "Everyone was going in circles. I was falling in a straight line." },
    { scene: "yes", date: "2022-10-25", title: "Proposal accepted", place: "TCS", line: "Best approval I ever got at TCS. {days} days and still celebrating." },
    { scene: "match", when: "Every match since", title: "The Virat situation", line: "No. 18 is my favourite cricketer. No. 1 is you. Sorry, Virat." }
  ],

  // The scratch card is an offer letter. First the terms, then the note.
  offer: [
    ["Position", "Partner for life"],
    ["Joining date", "The second you say yes"],
    ["Work location", "Wherever you are"],
    ["Notice period", "Not available"]
  ],

  // Swap these for your own words: one real memory beats ten nice lines.
  letter: [
    "We met at TCS, so the best thing I ever got from work was never on a salary slip.",
    "You're the person I want to tell things to first. The good news, the bad news, and the completely useless news.",
    "I don't only want the big days with you. I want the boring ones: the groceries, the traffic, the “what should we eat” debate that never ends. All of them, for life.",
    "The next part isn't a joke. Keep scrolling."
  ],

  // What Utsav confesses, one per bonk. Make them true (or at least funny).
  secrets: [
    "I reread our chats. For research.",
    "I practised this in the mirror. Twice.",
    "I laugh at your memes before opening them.",
    "Those long tea breaks at TCS? You were the reason.",
    "I act chill around you. I have never been chill.",
    "Virat is the king of the chase. I've only ever chased you.",
    "My favourite notification is still your name."
  ],

  // The skyline, from Utsav's own caption. [company, what it says when she taps it]
  city: [
    ["TCS", "TCS. Where I actually found you. Best day of my career."],
    ["Infosys", "Agar TCS mein nahi milti, to Infosys mein milti."],
    ["Microsoft", "Agar Infosys mein nahi milti, to Microsoft mein milti."],
    ["Genpact", "Genpact? I'd have joined for the canteen. And stayed for you."],
    ["Deloitte", "Deloitte? I'd have booked fake meetings just to sit next to you."],
    ["Capgemini", "Capgemini? Found you by the coffee machine."],
    ["Accenture", "Accenture? Kahin se bhi dhundh nikalta."]
  ],
  kismat: "Kyun ki tum kismat ho meri.",

  // Signs on the drive: the first is at the start, the last at the end, the rest stand between the stops.
  signs: ["TCS: 0 km", "Eye contact ahead. Stay calm.", "Hungry? Nervous? Both.", "Office: that way. Us: this way.", "Slow down. Dandiya crossing.", "No U-turns. Ever.", "Match day. Phones on silent.", "Forever: ∞ km"],

  // Appears when the sky turns into the two of you.
  us: "Turns out the whole sky was just practising how to draw us.",

  // One for every lantern she sends up, and for every shooting star after that.
  wishes: ["every boring Monday with you", "bad singing on long drives", "one blanket, constant war", "growing old, staying silly", "you, in every version of my life"],

  // Appears when all the lanterns make a heart.
  stars: "In every sky, in every lifetime, I'd still go looking for you.",

  // One word per balloon. Popping them all spells the sentence.
  balloons: ["You", "are", "my", "favourite", "person", "to", "annoy", "forever"]
};
