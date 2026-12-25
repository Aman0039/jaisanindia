import type { PageProps } from "../../pages/parts";
import { Tab } from "./plate";

/** Gives a shared page this book's thumb tab. */
export const withTab = (Page: (props: PageProps) => React.ReactNode) => function TabbedPage(props: PageProps) {
  return <>{Page(props)}<Tab folio={props.folio} /></>;
};
