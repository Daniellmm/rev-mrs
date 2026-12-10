import type { GlobalConfig } from "payload";
import { About } from "./About";
import { Contact } from "./Contact";
import { EventsPage } from "./EventsPage";
import { Home } from "./Home";
import { MediaPage } from "./MediaPage";
import { ShopPage } from "./ShopPage";
import { SiteSettings } from "./SiteSettings";
import { WordForToday } from "./WordForToday";

/** In sidebar order: the Pages group, then Site (spec §5). */
export const globals: GlobalConfig[] = [Home, About, Contact, EventsPage, ShopPage, MediaPage, SiteSettings, WordForToday];
