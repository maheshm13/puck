import { getClassNameFactory } from "@/core/lib";

import styles from "./styles.module.css";

const getClassName = getClassNameFactory("Header", styles);
const getClassNameItem = getClassNameFactory("HeaderItem", styles);

const REPO = "https://github.com/maheshm13/puck";
const NPM = "https://www.npmjs.com/package/appscrip-page-builder-core";

const NavItem = ({
  label,
  href,
  external,
  cta,
}: {
  label: string;
  href: string;
  external?: boolean;
  cta?: boolean;
}) => (
  <a
    className={getClassNameItem({ cta })}
    href={href}
    {...(external ? { target: "_blank", rel: "noreferrer" } : undefined)}
  >
    {label}
  </a>
);

const Header = ({ editMode }: { editMode: boolean }) => (
  <div className={getClassName()}>
    <header className={getClassName("inner")}>
      <a className={getClassName("logo")} href={editMode ? "#" : "/"}>
        Page Builder
      </a>
      <nav className={getClassName("items")}>
        <NavItem label="Documentation" href="/documentation" />
        <NavItem label="npm" href={NPM} external />
        <NavItem label="GitHub" href={REPO} external />
        {!editMode && <NavItem label="Edit page" href="/edit" cta />}
      </nav>
    </header>
  </div>
);

export { Header };
