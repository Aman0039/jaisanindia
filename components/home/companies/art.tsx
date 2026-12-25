import { marks } from "@/components/brand/marks";
import type { CompanyId } from "@/content/companies";
import styles from "./doors.module.css";

/** The accent of each company's mark, drawn as large as the panel. It folds up while the panel is closed. */
export function DoorArt({ company }: { company: CompanyId }) {
  return (
    <div aria-hidden="true" className={styles.stage}>
      <svg viewBox="0 0 96 96" className={styles.art} data-art={company}>
        {marks[company].accents.map((a) => <path key={a.fill} d={a.d} fill={a.fill} />)}
      </svg>
      {company === "swarajya" && <span lang="mr" className={styles.deva}>स्वराज्य</span>}
    </div>
  );
}
