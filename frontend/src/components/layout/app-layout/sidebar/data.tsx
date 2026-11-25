import {
  BoxIcon,
  CalendarIcon,
  LayoutGridIcon,
  ListIcon,
  PageIcon,
  PieChartIcon,
  PluginIcon,
  TableIcon,
  UserCircleIcon,
} from "@/icons";
import type { NavItem } from "./types";

export const navItems: NavItem[] = [
  {
    icon: <LayoutGridIcon className="size-6" />,
    key: "dashboard",
    subItems: [{ key: "ecommerceHome", path: "/admin" }],
  },
  {
    icon: <TableIcon className="size-6" />,
    key: "products",
    path: "/admin/products",
  },
  {
    icon: <ListIcon className="size-6" />,
    key: "categories",
    path: "/admin/categories",
  },
  {
    icon: <BoxIcon className="size-6" />,
    key: "manufacturers",
    path: "/admin/manufacturers",
  },
  {
    icon: <CalendarIcon className="size-6" />,
    key: "calendar",
    path: "/admin/calendar",
  },
  {
    icon: <UserCircleIcon className="size-6" />,
    key: "userProfile",
    path: "/admin/profile",
  },
  {
    key: "forms",
    icon: <ListIcon className="size-6" />,
    subItems: [
      { key: "formElements", path: "/admin/form-elements", pro: false },
    ],
  },
  {
    key: "tables",
    icon: <TableIcon className="size-6" />,
    subItems: [{ key: "basicTables", path: "/admin/basic-tables", pro: false }],
  },
  {
    key: "pages",
    icon: <PageIcon className="size-6" />,
    subItems: [{ key: "blankPage", path: "/admin/blank" }],
  },
];

export const othersItems: NavItem[] = [
  {
    icon: <PieChartIcon className="size-6" />,
    key: "charts",
    subItems: [
      { key: "lineChart", path: "/admin/line-chart", pro: false },
      { key: "barChart", path: "/admin/bar-chart", pro: false },
    ],
  },
  {
    icon: <BoxIcon className="size-6" />,
    key: "uiElements",
    subItems: [
      { key: "alerts", path: "/admin/alerts" },
      { key: "avatar", path: "/admin/avatars" },
      { key: "badge", path: "/admin/badge" },
      { key: "buttons", path: "/admin/buttons" },
      { key: "images", path: "/admin/images" },
      { key: "videos", path: "/admin/videos" },
    ],
  },
  {
    icon: <PluginIcon className="size-6" />,
    key: "authentication",
    subItems: [
      { key: "signIn", path: "/login", pro: false },
      { key: "signUp", path: "/register", pro: false },
    ],
  },
];

export const supportItems: NavItem[] = [];
