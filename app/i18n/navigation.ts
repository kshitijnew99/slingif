import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

export const { Link: IntlLink, redirect: intlRedirect, usePathname: useIntlPathname, useRouter: useIntlRouter, getPathname } =
  createNavigation(routing);
