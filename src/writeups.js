// the text files on each project page, by slug
const writeups = {
  "echo-2-2": {
    how: [
      "Geometry Dash runs its physics in fixed steps, a few hundred per second, on a different clock from the one that draws the screen. Echo hooks that loop and records which buttons were pressed or released on each step. On playback it replays those inputs on the exact same steps, so the level plays out the same way.",
      "To keep runs from drifting, Echo takes over how the game calculates the number of physics steps per frame so your frame rate can't affect the outcome. Screen shake and random triggers also pull from Echo's own seeded RNG so they land the same every time.",
      "Backstep saves the full game state each step, letting you rewind one step at a time and re-record from there. Converters translate between Echo's format and seven other bot formats. The menu runs on Dear ImGui inside the game, and Luau scripts can drive its themes.",
    ],
    hardest: [
      "Legacy physics took the longest. I wanted Echo 2.2 to play old 2.1 macros, which meant making Geometry Dash 2.2 move the player the same way vanilla 2.1 did. 2.2 runs four smaller substeps per tick where 2.1 ran one, and dozens of small rules changed between versions: player collision, slopes, spider teleports, rotation, the ground, and how move triggers and easing advance. I rebuilt all of that for 2.1 mode, about 5,400 lines of code, over two and a half weeks.",
      "I tracked down every difference the same way: record a macro in 2.1, play it in 2.2 with legacy physics on, find the exact frame where it dies, and log both games until the cause shows up. Tax Evasion died on the first frame and A Peaceful Death died at 4%, each because of a different rule. On Mac I hit one more wall: the compiler inlines some of the functions I hook, so my hooks never ran and I had to catch them one call later.",
      "Cross-platform accuracy was a close second. The strangest bug showed up on a level with three objects stacked in the same spot: Apple's and Android's sort functions break ties differently, so on Android a spider landed one block lower than on a Mac. I ended up porting Apple's sort routine into Echo so Android would match it.",
    ],
    fun: "I spent more time on Echo's look than on almost anything else: 18 themes, six of them animated, and later a scripting system so you can build your own.",
    learned: [
      "A game's physics loop inside out, and what it takes to make it deterministic: fixed timesteps, seeded randomness, and platform quirks down to how qsort breaks ties.",
      "Reverse engineering the game across four platforms, patching ARM64 code by hand on mobile, and shipping one C++ codebase to Windows, macOS, Android, and iOS.",
      "Embedding Luau and sandboxing a scripting language inside a mod running in someone else's game.",
    ],
  },

  "echo-2-1": {
    how: [
      "Echo 2.1 is a Windows DLL for Geometry Dash 2.113, a version with no mod loader. The installer drops in a stand-in for XInput9_1_0.dll, a small Windows file the game loads at startup. It forwards calls to the real DLL, waits for the game to finish loading, and loads the latest Echo DLL.",
      "From there Echo hooks the game's functions with MinHook, including its clock functions, which is how speedhack and frame advance work. Inputs are stored against physics steps, the same way Echo 2.2 does.",
    ],
    hardest: [
      "Keeping playback accurate while adding new features was the hardest part. Version 1.6 put years-old code next to a brand-new menu, and at one point the new build broke macros that older versions and Echo 2.2's 2.1 physics mode played fine. Tracking down regressions like that without a mod loader or official hooks took a lot of debugging.",
      "Randomness was another problem: levels with random triggers used to break recorded macros, so Echo 2.1 now seeds its RNG the same way Echo 2.2 does.",
    ],
    fun: "Bringing a 2023 project back in 2026 and giving it Echo 2.2's menu and themes so the two bots feel like one tool.",
    learned: [
      "The Windows DLL loading order, well enough to slip a proxy DLL in front of the game.",
      "Hooking functions with MinHook and cross-compiling for Windows from Linux with clang-cl.",
      "How much work a mod loader saves you, which is what pushed me to build Echo 2.2 on Geode.",
    ],
  },

  glint: {
    how: [
      "Glint maps each Geometry Dash version to a specific build of the game on Steam. When you install one, Glint runs DepotDownloader with your Steam login to fetch that build and copies over any files your other instances already have. Each instance gets its own folder with its own saves, settings, and mods.",
      "On Linux Glint runs the game through Proton, and on macOS through Wine, which it sets up for you. For versions before 2.2 it installs its own loader, a stand-in for a system DLL like the one Echo 2.1 uses, so .dll mods load without Mega Hack. We built the interface on weft, the UI library I made alongside it with AI.",
    ],
    hardest: [
      "Getting old versions and mods to cooperate was a constant fight. Steam's DRM wraps several old releases, and each version has its own rules for how Mega Hack and Echo load. Early builds crashed on 2.113, flashed Mega Hack for a single frame, or claimed Mega Hack wasn't logged in before I got each combination working.",
      "Making it feel good to use was just as hard: the first versions worked, but I didn't enjoy using them, so I redesigned the UI from scratch more than once.",
    ],
    fun: "I loved designing Glint's look: the cardboard-box icon, the gold wordmark, the website, and the feel of clicking around the launcher.",
    learned: [
      "How Steam stores and serves old builds, and how to drive DepotDownloader from inside an app.",
      "Shipping a desktop app across three operating systems, complete with Wine and Proton setup, self-updates, and a macOS bundle that moves itself into Applications.",
      "Building a real app on weft exposed its gaps fast.",
    ],
  },

  "impossible-levels-list": {
    how: [
      "The website runs on a .NET API and PostgreSQL, with a Nuxt (Vue) frontend. Players vote on head-to-head matchups (\"this level is harder than that one\"), and a rating algorithm turns those votes into the order of the list. A level's rank sets its points on an exponential curve, from about 2,500 at #1 down to 10.",
      "Recalculating ratings took the most time, so I moved that math into a native C++ library that the .NET API calls through P/Invoke, keeping the old C# code as a fallback. ILLBot (Node and discord.js) runs community votes, a level guesser game, and moderation, talking to the site's API. ILL Browser, a Geode mod, reads the same API and shows the list in-game.",
    ],
    hardest: "The ranking system is the hardest part to get right. We have to turn thousands of opinions about impossible levels into one order people trust. An older approach, Bradley-Terry, often got the order wrong and shuffled levels so much that two people checking a few days apart could argue over whether a level sat in the top 500 or the top 600. People still argue most about the middle of the list.",
    fun: "Working on ILL Browser: bringing the whole list into Geometry Dash's own UI style so you can browse levels, records, and leaderboards without leaving the game.",
    learned: [
      "Calling native C++ from C# with P/Invoke and speeding up a bottleneck without changing a single result.",
      "Working inside a codebase other people own, and keeping a Discord bot reliable for an active community.",
    ],
  },

  weft: {
    how: [
      "weft is split into layers. The core crate has zero dependencies and holds math, geometry, colors, and input events. The graphics crate records drawing commands into a display list, and a CPU renderer turns that list into pixels: paths, strokes, gradients, shadows, and images, blended in premultiplied alpha.",
      "The text crate parses OpenType fonts, rasterizes and caches glyphs, and shapes text with the GSUB and GPOS tables that handle ligatures and kerning. It also supports right-to-left text and line breaking. The UI crate is immediate-mode: your code describes the interface each frame, and weft remembers hover, focus, animations, and last frame's layout so it can tell you what you clicked.",
      "C bindings let you call weft from C or C++, and golden-image tests compare rendered output against reference PNGs.",
    ],
    hardest: "Text took the longest. Fonts, shaping, right-to-left scripts, and line breaking make up a field of their own, and I spent hours chasing pixel-level misalignments, like labels sitting a pixel off from the profile pictures beside them.",
    fun: "I wanted to see how far AI could take a project this big. My goal for weft is a UI library you'd want to use on any platform, simple enough for a beginner and capable enough for a real app. I also had fun naming it: weft stands for \"What Everyone Finally Tries\".",
    learned: [
      "How 2D rendering works underneath the libraries everyone uses: path rasterization, antialiasing, and blending.",
      "Text rendering end to end, from parsing font files to shaping and right-to-left layout.",
      "AI agents can carry a large codebase a long way if you steer them, and keeping their work organized takes real planning and review.",
    ],
  },

  medminder: {
    how: [
      "MedMinder is a React single-page app talking to an Express API, with PostgreSQL storing the data. Patients and prescribers sign up as separate account types and land on separate dashboards.",
      "A prescriber adds medications through a form that searches openFDA's drug label database as they type. Each prescription records dose, frequency, and supply. Each time a patient logs a dose, MedMinder counts down the remaining supply and reads the frequency (daily, every few hours, or as needed) to calculate when the next dose is due. A scheduled job sends reminder emails through Mailjet each morning.",
    ],
    hardest: "Security took the most care. Even as a prototype, MedMinder handles health information, so we added password hashing, rate limiting, security headers, and CORS rules, along with security and deployment docs.",
    fun: "Building both sides with Alex and watching them connect: a prescriber adds a medication, and it appears on the patient's dashboard, ready to log.",
    learned: [
      "Designing one app for two types of users with different permissions.",
      "Working with a public API (openFDA), scheduled jobs, and transactional email for the first time.",
      "Deploying the full stack with Docker behind HTTPS.",
    ],
  },

  texlang: {
    how: [
      "You write math inside a LaTeX file using TeXLang's package, and the CLI evaluates it before LaTeX compiles the PDF. A lexer splits the source into tokens, a parser builds a syntax tree, and an interpreter runs it.",
      "The computer algebra system manipulates expressions symbolically: derivatives (including generalized power rules like u^v), integrals by substitution, by parts, and partial fractions, plus limits, series, differential equations, and linear algebra. TeXLang writes the results back into your document as typeset math.",
    ],
    hardest: "Integration took the most work. Derivatives follow clear rules, but for an integral the program has to pick a technique, try it, and simplify the answer into something you'd write by hand.",
    fun: "Feeding in a full calculus problem set and getting every answer back typeset, from limits and integrals to Calculus 3 and a proof.",
    learned: [
      "Building a language end to end: lexer, parser, and interpreter.",
      "Representing and simplifying math symbolically in a computer algebra system.",
    ],
  },

  "imgui-to-img": {
    how: [
      "imgui-to-img compiles Echo's real menu code as-is and replaces everything around it (Geode and the game) with small shims. It runs the same startup code the game would and drives Dear ImGui frame by frame on an offscreen OpenGL surface, with no window open.",
      "Once the menu settles, it saves the frame as a PNG, or captures each frame into a GIF of the menu opening. It applies themes, including downloaded theme files and Lua theme scripts, through the same functions Echo calls in the game.",
    ],
    hardest: "I wanted a render you couldn't tell apart from a real screenshot, so every shim for textures, fonts, settings, and the logo had to match the game.",
    fun: "The first render outside the game matched Geometry Dash pixel for pixel.",
    learned: [
      "Running code outside its original host by shimming its dependencies.",
      "Setting up headless OpenGL rendering with EGL.",
    ],
  },

  "cryptography-workshop": {
    how: "It's a single menu-driven C program. Each cipher has its own file, and a comment at the top explains the math and what the cipher preserves (case, spaces, and so on). I built AES-128 in CBC mode and SHA-256 from their specifications, and a self-test mode checks them against published test vectors.",
    hardest: "AES and SHA-256 took the most care. A tiny bug in either one silently produces wrong output instead of crashing, so I verified every step against the official test vectors byte for byte.",
    fun: "I liked writing the Caesar cracker. It scores each possible shift on how close the result looks to English and hands you the winner.",
    learned: [
      "Tracing ciphers from pen-and-paper puzzles to modern block ciphers, and seeing why the one-time pad is provably unbreakable.",
      "Implementing a cryptographic spec to the letter and verifying against official test vectors.",
    ],
  },

  wordlebot: {
    how: "WordleBot scores the words in its list and suggests the best opener. After each guess you type in the colors Wordle gave you (gray, yellow, or green), and it drops the words that no longer fit. Then it compares the letters the remaining words share and picks the guess that narrows the field most.",
    hardest: "Picking the most informative guess: sometimes a word that can't be the answer still rules out more possibilities than one that can.",
    fun: "I played along with it: after RAISE and PLUMB, it named GHOST with 96% confidence and one word left.",
    learned: "WordleBot was one of my first Rust projects, so I learned ownership, collections, and how to build a small command-line tool.",
  },
};

export default writeups;
