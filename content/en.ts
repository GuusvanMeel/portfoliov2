/**
 * All user-facing English text. Components read their texts from here so that another language
 * can be added later by providing an object of the same `Messages` shape.
 */
export const messages = {
  site: {
    title: "Guus van Meel | Software Developer Portfolio",
    titleTemplate: "%s | Guus van Meel",
    description:
      "Portfolio of Guus van Meel, software developer specialising in web development, C#, JavaScript, Next.js and backend development.",
    author: "Guus van Meel",
    profession: "Software Developer",
    linkPreviewAlt: "A Windows XP desktop with one window: Guus van Meel, Software Developer",
    intro: {
      heading: "Guus van Meel - Software Developer Portfolio",
      summary:
        "Portfolio of Guus van Meel, software developer specialising in web development, Next.js, React, TypeScript, JavaScript, C# and backend development.",
      navigation:
        "View my projects, experience and contact information through the interactive desktop interface.",
    },
  },
  desktop: {
    iconSuffix: ".exe",
    doNotPress: "DO NOT PRESS",
    minimizeWindow: "Minimize",
    closeWindow: "Close",
  },
  taskbar: {
    startButton: "GuusOS",
    startMenu: {
      apps: {
        "theme-switcher": "Theme switcher",
        about: "About me",
        contact: "Contact",
      },
      adminLogin: "Admin login",
    },
    closeWindow: "Close",
  },
  apps: {
    themeSwitcher: {
      title: "Switch the theme!",
      currentTheme: "Current theme:",
      families: {
        windows: "Windows",
        macintosh: "Mac",
        linux: "Linux",
        other: "Various",
      },
    },
    about: {
      title: "About Me",
      body: "About me content",
    },
    contact: {
      title: "Contact",
      nameLabel: "Your name:",
      emailLabel: "Your email:",
      messageLabel: "Your message:",
      send: "Send",
      sending: "Sending...",
      sent: "Message sent.",
      sendFailed: "Message could not be sent.",
      error: "Something went wrong. Please try again.",
    },
    notepad: {
      title: "Notepad",
      // For screen readers.
      fieldLabel: "Text",
    },
    error: {
      title: "Error",
      ok: "OK",
    },
    pinball: {
      title: "Space Cadet",
      loading: "Loading the table...",
      failed: "Space Cadet could not be loaded.",
      tryAgain: "Try again",
      soundOn: "Sound: on",
      soundOff: "Sound: off",
      hint: "Hold Space to launch. Press Esc for the menu.",
      cheated: (points: string) => `Game over: ${points}, with a cheat code`,
      controlKeys: [
        { keys: "Space", action: "Hold it to pull the plunger, and let go to launch the ball." },
        { keys: "Z or left arrow", action: "Left flipper." },
        { keys: "/ or right arrow", action: "Right flipper." },
        { keys: "X, . or up arrow", action: "Push the table. Too much, and it tilts." },
        {
          keys: "Mouse",
          action: "Left and right button for the flippers, middle button for the plunger.",
        },
        { keys: "Esc", action: "Pause, and open this menu." },
        { keys: "Tab", action: "Leave the table." },
      ],
      // For screen readers.
      fieldLabel: "Pinball table",
      menuLabel: "Menu of Space Cadet",
    },
    minesweeper: {
      title: "Minesweeper",
      status: (mines: number, seconds: number) => `Mines: ${mines} · Time: ${seconds}`,
      won: (time: string) => `You won in ${time}`,
      lost: "You hit a mine",
      controlKeys: [
        { keys: "Goal", action: "Open every square that has no mine." },
        { keys: "A number", action: "How many of the squares around it have a mine." },
        { keys: "Click, Enter or Space", action: "Open a square." },
        { keys: "Right-click or F", action: "Set a flag, or take it away." },
        { keys: "Arrows", action: "Go to another square." },
      ],
      // For screen readers.
      fieldLabel: (columns: number, rows: number) =>
        `Field of ${columns} by ${rows} squares. Move with the arrow keys.`,
      square: (row: number, column: number, state: string) =>
        `Row ${row}, column ${column}: ${state}`,
      states: {
        closed: () => "closed",
        flag: () => "flag",
        mine: () => "mine",
        empty: () => "no mines around it",
        number: (mines: number) => (mines === 1 ? "1 mine around it" : `${mines} mines around it`),
      },
    },
    snake: {
      title: "Snake",
      start: "Press an arrow to start",
      fullField: (points: string) => `The field is full, you won: ${points}`,
      controlKeys: [
        { keys: "Goal", action: "Eat the rings. Do not hit the wall or yourself." },
        { keys: "Arrows or W, A, S, D", action: "Start, and turn." },
        { keys: "Speed", action: "Goes up after every 5 points." },
      ],
      // For screen readers.
      fieldLabel: "Field of Snake",
    },
    project: {
      title: "Projects",
      techUsed: "Tech used",
      timeSpent: "Time spent",
      viewSource: "◈ View source on GitHub",
      pictureFailed: "This picture could not be loaded.",
      previousPicture: "Previous picture",
      nextPicture: "Next picture",
      playGif: "Play GIF",
      stopGif: "Stop GIF",
      // For screen readers.
      versionsOf: (title: string) => `Versions of ${title}`,
      picturesOf: (title: string) => `Pictures of ${title}`,
      pictureName: (title: string, position: number, total: number) =>
        `${title}, picture ${position} of ${total}`,
      pictureShown: (description: string, position: number, total: number) =>
        `Picture ${position} of ${total}: ${description}`,
      description: "Description",
    },
  },
  /** The same in every game. */
  games: {
    newGame: "New game",
    highScores: "High scores",
    controls: "Controls",
    closePanel: "Close",
    paused: "Paused",
    continue: "Continue",
    ended: (result: string) => `Game over: ${result}`,
    noResults: "No high scores yet. Finish a game to set the first one.",
    newResult: "New!",
    points: (points: number) =>
      points === 1 ? "1 point" : `${points.toLocaleString("en-US")} points`,
    seconds: (seconds: string) => `${seconds} s`,
    levels: {
      normal: "",
      beginner: "Beginner",
      intermediate: "Intermediate",
      expert: "Expert",
    } as Record<string, string>,
    highScoresOf: (title: string, level: string) =>
      level ? `High scores of ${title}: ${level}` : `High scores of ${title}`,
    controlsOf: (title: string) => `How to play ${title}`,
  },
  /** What the windows of the DO NOT PRESS icon say. */
  errors: {
    general: [
      { title: "Error", body: "You pressed it. Why did you press it?" },
      { title: "Reading error", body: 'The user could not read "DO NOT PRESS".' },
      { title: "Error 418", body: "This computer is a teapot." },
      { title: "Keyboard not found", body: "Press any key to continue." },
      { title: "Success", body: "The operation failed successfully." },
      { title: "coffee.exe", body: "Out of coffee. The developer cannot continue." },
      { title: "Error", body: "Something happened." },
      {
        title: "Unknown error",
        body: "We know exactly what went wrong, but we would rather not say.",
      },
      {
        title: "Works on my machine",
        body: "This error does not occur on the computer of the developer.",
      },
      { title: "Error 404", body: "The error message was not found." },
      {
        title: "Low patience",
        body: "The system is running out of patience. Close some error messages.",
      },
      { title: "Printer", body: "PC LOAD LETTER. Nobody knows what it means." },
      { title: "Loop error", body: 'To fix this error, see "Loop error".' },
      { title: "Semicolon", body: "A semicolon is missing. It was last seen on line 42." },
      { title: "Time error", body: "This error was planned for tomorrow." },
      {
        title: "Duck not found",
        body: "The rubber duck did not answer. Explain the problem again.",
      },
      { title: "Update", body: "Installing update 1 of 4,096. Do not turn off your chair." },
      { title: "Too many windows", body: "Have you tried opening a door?" },
      { title: "Button", body: "The button has reported you to the other buttons." },
      { title: "Error", body: "This error has no message. Please think of one yourself." },
      {
        title: "Permission needed",
        body: "You need permission from Guus to press this button. Guus said no.",
      },
      { title: "Task failed", body: "Could not stop you from pressing the button." },
    ],
    /** Added in the styles of one kind of system. */
    own: {
      windows: [
        {
          title: "Illegal operation",
          body: "This program has performed an illegal operation. The police are not coming.",
        },
        { title: "Blue screen", body: "The blue screen is being painted. Please wait." },
        { title: "Missing file", body: "fun.dll was not found. Please install more fun." },
        {
          title: "Restart needed",
          body: "You moved the mouse. Restart Windows to apply this change.",
        },
        { title: "Not responding", body: "This error message is not responding." },
        {
          title: "Assistant",
          body: "It looks like you are pressing a button. Would you like help with that?",
        },
      ],
      macintosh: [
        { title: "Bomb", body: "Sorry, a system error occurred. The bomb is only a drawing." },
        { title: "Think different", body: "You did. That was the problem." },
        { title: "Error -39", body: "End of file. The file had a good life." },
        { title: "Beach ball", body: "The beach ball has gone to the beach." },
        { title: "It just works", body: "Except this time." },
        { title: "Wrong mouse button", body: "Please use the only mouse button." },
      ],
      linux: [
        {
          title: "Kernel panic",
          body: "The kernel panicked. It is breathing into a paper bag now.",
        },
        {
          title: "Permission denied",
          body: "You are not in the sudoers file. This incident will be reported.",
        },
        { title: "Segmentation fault", body: "Core dumped. Please clean the floor." },
        { title: "Dependencies", body: "This error needs libregret 2.0, but 1.9 is installed." },
        { title: "Manual", body: 'No manual entry for "do not press".' },
        { title: "vim", body: "You are in vim now. Good luck getting out." },
      ],
      other: [],
    },
  },
  notFound: {
    pageTitle: "Page not found",
    windowTitle: "Error",
    heading: "This page was not found",
    body: "The address may be wrong, or the page no longer exists.",
    home: "Go to the desktop",
  },
  admin: {
    pageDescription: "Private page to manage the projects of this portfolio.",
    header: {
      eyebrow: "Dashboard",
      title: "Admin – Projects",
      logout: "Logout",
      github: "My GitHub",
      back: "Back",
    },
    list: {
      listView: "List",
      gridView: "Grid",
      empty: "No projects yet. Create your first one.",
      create: "Create New Project",
    },
    item: {
      visible: "Visible",
      hidden: "Hidden",
      openGithub: "Open GitHub repo",
      hide: "Hide",
      show: "Show",
      edit: "Edit",
      delete: "Delete",
      imageAlt: "Project preview",
      versionCount: (total: number) => `${total} versions`,
      confirmDelete: "Are you sure you want to delete this project?",
      visibilityFailed: "Could not update project visibility.",
      deleteFailed: "Could not delete project. Please try again.",
    },
    form: {
      close: "Close",
      editTitle: "Edit Project",
      createTitle: "Create Project",
      title: "Title",
      versions: "Versions",
      versionsHint: "Visitors see them in this order, from the newest to the oldest.",
      addVersion: "Add empty version",
      versionWithoutName: "Version without a name",
      versionAt: (position: number) => `version ${position}`,
      versionOpen: "Open below",
      newestVersion: "Newest: visitors see this first",
      versionProblems: (total: number) => (total === 1 ? "1 mistake" : `${total} mistakes`),
      moveVersionUp: (name: string) => `Move ${name} up`,
      moveVersionDown: (name: string) => `Move ${name} down`,
      copyVersion: (name: string) => `Make a copy of ${name}`,
      removeVersion: (name: string) => `Remove ${name}`,
      confirmRemoveVersion: (name: string) =>
        `Remove ${name}? Its text and pictures are gone after saving.`,
      versionFields: (name: string) => `Content of ${name}`,
      versionName: "Version name",
      versionNameHint: (longest: number) =>
        `Visitors see it when there are more versions. At most ${longest} characters.`,
      versionNameProblems: {
        empty: () => "Give this version a name. It is needed when there are more versions.",
        tooLong: (longest: number) => `This name is too long. Use at most ${longest} characters.`,
        taken: () => "Another version has this name too.",
      },
      confirmEmptyVersions: (names: string[]) =>
        `${names.join(", ")} ${names.length === 1 ? "has" : "have"} no description and no pictures. Visitors of a visible project will see ${names.length === 1 ? "it" : "them"}. Save anyway?`,
      description: "Description",
      tags: "Tags (comma-separated)",
      duration: "Duration",
      layout: "Layout",
      layouts: {
        landscape: "Landscape (wide pictures)",
        block: "Block (square pictures)",
        mobile: "Mobile (tall phone screenshots)",
      },
      pictures: "Pictures",
      picturesHint: "Visitors see them in this order. The first one is the cover.",
      addPicture: "Add picture",
      pictureUrl: (position: number) => `Address of picture ${position}`,
      pictureDescription: (position: number) =>
        `Description of picture ${position} for screen readers (optional)`,
      picturePreview: (position: number) => `Preview of picture ${position}`,
      movePictureUp: (position: number) => `Move picture ${position} up`,
      movePictureDown: (position: number) => `Move picture ${position} down`,
      removePicture: (position: number) => `Remove picture ${position}`,
      pictureNotLoaded:
        "This picture does not load, so visitors will not see it. You can still save.",
      pictureProblems: {
        empty: () => "Fill in an address, or remove this picture.",
        invalid: () => "This address is not complete. It must start with https://",
        notAllowed: (hosts: readonly string[]) =>
          `The site cannot load pictures from this place. It can only use ${hosts.join(" and ")}.`,
      },
      githubLink: "GitHub Link",
      visibility: "Visibility",
      visibleOnPortfolio: "Visible on portfolio",
      hiddenOnPortfolio: "Hidden on portfolio",
      save: "Save Changes",
      saving: "Saving...",
      saveFailed: "Could not save the project. Please try again.",
      confirmDiscard: "Close without saving? Your changes will be lost.",
    },
  },
  login: {
    title: "Admin login",
    pageDescription: "Private sign-in page for the owner of this portfolio.",
    email: "Email",
    password: "Password",
    invalidCredentials: "Invalid email or password.",
    notAdmin: "This account has no admin access. Sign in with an admin account.",
    submitting: "Logging in...",
    submit: "Login",
  },
} as const;

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer Item)[]
    ? readonly Widen<Item>[]
    : { readonly [Key in keyof T]: Widen<T[Key]> };

/** Shape every language file must satisfy (same keys, any string values). */
export type Messages = Widen<typeof messages>;
