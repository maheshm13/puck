import { getClassNameFactory } from "@/core/lib";

import styles from "./styles.module.css";

const getClassName = getClassNameFactory("Footer", styles);

const REPO = "https://github.com/maheshm13/puck";
const NPM = "https://www.npmjs.com/package/appscrip-page-builder-core";

const Footer = () => {
  return (
    <footer className={getClassName()}>
      <div className={getClassName("inner")}>
        <div className={getClassName("grid")}>
          <div>
            <p className={getClassName("brand")}>Page Builder</p>
            <p className={getClassName("blurb")}>
              Appscrip&apos;s visual editor for React — bring your own
              components, own your data, ship pages without vendor lock-in.
            </p>
          </div>

          <div>
            <p className={getClassName("heading")}>Product</p>
            <ul className={getClassName("list")}>
              <li>
                <a href="/">Home</a>
              </li>
              <li>
                <a href="/documentation">Documentation</a>
              </li>
              <li>
                <a href="/edit">Open editor</a>
              </li>
            </ul>
          </div>

          <div>
            <p className={getClassName("heading")}>Resources</p>
            <ul className={getClassName("list")}>
              <li>
                <a href={NPM} target="_blank" rel="noreferrer">
                  npm package
                </a>
              </li>
              <li>
                <a href={REPO} target="_blank" rel="noreferrer">
                  GitHub repository
                </a>
              </li>
              <li>
                <a href={`${REPO}#readme`} target="_blank" rel="noreferrer">
                  README
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className={getClassName("bottom")}>
          <span>© {new Date().getFullYear()} Appscrip · MIT License</span>
          <span>
            Based on{" "}
            <a
              href="https://github.com/puckeditor/puck"
              target="_blank"
              rel="noreferrer"
            >
              Puck
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
};

export { Footer };
