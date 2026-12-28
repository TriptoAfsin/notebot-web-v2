import {
  BookOpen,
  BrainIcon,
  HandHeart,
  House,
  MessageCircle,
  Phone,
  Settings,
  Smartphone,
  Wrench,
} from "lucide-react";

export const APP_CONFIG = {
  name: "NoteBot Web",
  colorPrimary: "#377fcc",
  colorSecondary: "#000000",
  appLink: "https://play.google.com/store/apps/details?id=com.hawkers.notebot",
  botLink: "https://www.messenger.com/t/103148557940299",
  submitLink: "https://forms.gle/RjPXedjRDim4YE6P8",
  supportEmail: "notebot@t21.dev",
  founder: {
    name: "Afshin Nahian Tripto",
    github: "https://github.com/TriptoAfsin",
    web: "https://www.triptex.me/",
  },
  /** The MCP server's own page: how to connect Claude, ChatGPT and others. */
  mcpLink: "https://ai.butexnotebot.com/",
  analyticsApi: "https://analytics-api.butexnotebot.com",
  limit: {
    texGpt: 10,
  },
  support: {
    /** owner/name — the star count is read live from the GitHub API. */
    githubRepo: "TriptoAfsin/notebot-engine-v1",
    github: "https://github.com/TriptoAfsin/notebot-engine-v1",
    patreon: "https://www.patreon.com/c/triptex",
    supportKori: "https://www.supportkori.com/triptex",
  },
};

export const APP_HEADER_MENU = [
  {
    id: 0,
    icon: <House size={20} strokeWidth={1.5} />,
    label: "Home",
    href: "/",
  },
  {
    id: 1,
    icon: <BrainIcon size={20} strokeWidth={1.5} />,
    label: "TexGPT",
    href: "/tex-gpt",
  },
  {
    id: 12121,
    icon: <Smartphone size={20} strokeWidth={1.5} />,
    label: "NoteBot App",
    href: APP_CONFIG.appLink,
    isExternal: true,
  },
  {
    id: 1,
    icon: <MessageCircle size={20} strokeWidth={1.5} />,
    label: "NoteBot Messenger",
    href: APP_CONFIG.botLink,
    isExternal: true,
  },
  {
    id: 3,
    icon: <HandHeart size={20} strokeWidth={1.5} />,
    label: "Submit Notes",
    href: APP_CONFIG.submitLink,
    isExternal: true,
  },
  {
    id: 2,
    icon: <Phone size={20} strokeWidth={1.5} />,
    label: "BUTEX PhoneBook",
    href: "https://triptoafsin.github.io/butex-phonebook-v2/",
    isExternal: true,
  },
  {
    id: 2434,
    icon: <Wrench size={20} strokeWidth={1.5} />,
    label: "Count Converter",
    href: "https://triptoafsin.github.io/CountKoto-/",
    isExternal: true,
  },
  {
    id: 9000,
    icon: <BookOpen size={20} strokeWidth={1.5} />,
    label: "Our Story",
    href: "/about",
  },
  // Last on purpose: it is the only destination here that changes how the app behaves rather
  // than where you are, and it is what someone reaches for when content looks out of date.
  {
    id: 9001,
    icon: <Settings size={20} strokeWidth={1.5} />,
    label: "Settings",
    href: "/settings",
  },
];
