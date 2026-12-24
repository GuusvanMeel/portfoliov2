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
    projectIconSuffix: ".exe",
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
