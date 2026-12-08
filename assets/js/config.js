window.SURPRISE_CONFIG = Object.freeze({
  recipient: "Prionty Apu",
  heart: {
    passcode: "prionty",
    heading: "Some secrets have only one key.",
    description: "কিছু তালা খুলতে চাবি লাগে, আর কিছু তালা খুলতে শুধু একটি নামই যথেষ্ট।",
    placeholder: "Enter the secret passcode",
    button: "Unlock the Heart",
    hint: "A name that makes this day special.",
    retry: "চাবিটা তো আপনার নামেই লুকিয়ে আছে!",
    unlockedHeading: "Heart Unlocked!",
    unlockedMessage: "কী অদ্ভুত, একটা নামেই খুলে গেল এতগুলো অনুভূতির দরজা!",
    welcome: "Welcome, Prionty Apu.",
    revealAt: 3050,
    unlockDuration: 5650,
    reducedMotionDuration: 2300
  },
  birthday: {
    display: "03 DECEMBER 2026",
    short: "03 December 2026",
    numeric: "03 / 12 / 26"
  },
  loading: {
    messages: [
      "Initializing a special surprise...",
      "Loading a little happiness...",
      "Preparing something extraordinary...",
      "Recipient identified: Prionty Apu",
      "Special date: 03 December 2026",
      "Surprise ready."
    ],
    stepDuration: 570,
    reducedMotionDuration: 1300,
    captions: ["INITIALIZING", "GATHERING DETAILS", "ALMOST THERE", "READY"]
  },
  welcome: {
    titlePrefix: "Hello, ",
    titleSuffix: "!",
    lines: [
      "আজকের দিনটা একটু বিশেষ।",
      "তাই ভাবলাম, সাধারণভাবে Wish না করে একটু অন্যভাবে করা যাক।",
      "আপনার জন্য ছোট্ট একটা Surprise আছে!"
    ],
    button: "Let's Begin"
  },
  question: {
    prompt: "আপনি কি জানেন, আজকের দিনটা কেন এত বিশেষ?",
    options: [
      {
        label: "কারণ আজ আমার জন্মদিন!",
        response: "একদম ঠিক! তাহলে আজকের দিনটা আপনার মতোই বিশেষ হওয়াই তো উচিত।"
      },
      {
        label: "নিশ্চয়ই কোনো Surprise আছে!",
        response: "আপনার অনুমান একদম ঠিক—একটা ছোট্ট Surprise তো আছেই!"
      },
      {
        label: "আগে Surprise-টা দেখান!",
        response: "বেশ, আর অপেক্ষা নয়। চলুন, Surprise-টা দেখা যাক!"
      }
    ],
    continue: "দেখি তাহলে →"
  },
  portrait: {
    image: "pic.jpg",
    crop: { x: 0.445, y: 0.092, width: 0.162, height: 0.299 },
    message: "In a world full of zeros and ones, you are truly one of a kind.",
    birthdayMessage: "Happy Birthday, Prionty Apu!",
    fallback: "ছবিটি লোড করা যায়নি। তবে আপনার জন্য শুভেচ্ছাটা ঠিকই রইল।",
    replay: "Replay Animation",
    continue: "আরও একটু Surprise বাকি আছে!",
    cellSize: { desktop: 5.6, mobile: 4.8 },
    maxDevicePixelRatio: 1.5
  },
  cake: {
    wishButton: "Make a Wish",
    countdown: ["৩", "২", "১"],
    countdownInterval: 760,
    candleInterval: 360,
    smokeDelay: 1250
  },
  celebration: {
    message: "আপনার জীবনের প্রতিটি দিন সুন্দর হোক, প্রতিটি স্বপ্ন পূরণ হোক, আর আপনার মুখের হাসিটা সবসময় এমনই থাকুক।",
    continue: "The Surprise Isn't Over Yet..."
  },
  letter: {
    openButton: "Open Letter",
    openDelay: 860,
    title: "কিছু অপ্রকাশিত শব্দের অপেক্ষায়...",
    body: [
      "প্রিয়ন্তী আপু,",
      "আপনার ডিকশনারিটা একদিন পড়ে শোনাবেন?",
      "সব শব্দের অর্থ বোধহয় অভিধানে লেখা থাকে না। কিছু শব্দের অর্থ লুকিয়ে থাকে মানুষের নীরবতায়, কিছু অসমাপ্ত বাক্যে, আর কিছু বলতে গিয়েও থেমে যাওয়া কথায়।",
      "আপনার সেই না-বলা শব্দগুলোর গল্প শুনতে আমার ভীষণ মন চায়।",
      "কৌতূহল থেকে নয়, কোনো অধিকারবোধ থেকেও নয়; কেবল একজন মনোযোগী শ্রোতা হয়ে।",
      "কোনো একদিন, আপনার ইচ্ছে হলে, খুলে বসবেন আপনার অপ্রকাশিত শব্দের অভিধান।",
      "আমি অপেক্ষায় থাকব—শব্দের অর্থ জানার জন্য নয়, শব্দের আড়ালে থাকা মানুষটিকে একটু বুঝতে পারার জন্য।"
    ].join("\n\n"),
    signoff: "",
    continue: "শেষের শুভেচ্ছাটা দেখি →"
  },
  ending: {
    replay: "Replay Experience"
  },
  motion: {
    stageTransition: 650,
    matrixDuration: 1550,
    portraitReveal: 3300,
    typingCharacterDelay: 39,
    birthdayMessageDelay: 500,
    matrixColumnsGap: 19,
    matrixTrailLength: 12,
    ambientParticleCount: 72,
    celebrationParticleCount: 150,
    reducedMotion: false
  },
  colors: {
    gold: "#D4AF37",
    goldLight: "#F0D98A",
    olive: "#829C36"
  }
});
