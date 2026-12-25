import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { marks } from "@/components/brand/marks";
import { getCompany, type CompanyId } from "@/content/companies";
import styles from "./brochure-books.module.css";

/** The words on each cover, as on the brochures themselves. */
const line: Record<CompanyId, string> = { swarajya: "The book of masterbatch", jaisan: "Masterbatch and pigment", parashar: getCompany("parashar").line };

/** Left to right as they lie in the fan. The lead company's book lies on top. */
const order: CompanyId[] = ["swarajya", "jaisan", "parashar"];

/** Three printed books that spread out as the section scrolls in. Each one is a link to its brochure. */
export function BrochureBooks() {
  return (
    <ul className={styles.fan}>
      {order.map((id) => {
        const { brochure } = getCompany(id);
        return (
          <li key={id} data-book={id} className={styles.place}>
            <Link href={brochure.path} className={styles.book}>
              <svg viewBox="0 0 96 96" aria-hidden="true" className={styles.art}>{marks[id].accents.map((a) => <path key={a.fill} d={a.d} fill={a.fill} />)}</svg>
              <Logo company={id} mono={id === "swarajya"} className={styles.logo} />
              {id === "swarajya" && <span lang="mr" aria-hidden="true" className={styles.deva}>स्वराज्य</span>}
              <span className={styles.line}>{line[id]}<span className="sr-only">. Open the brochure</span></span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
