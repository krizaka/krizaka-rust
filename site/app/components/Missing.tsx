import { Button } from "@krizaka/ui/button";
import { ErrorPage } from "@krizaka/ui/error-page";
import { getDictionary } from "@/lib/i18n";
import { homePath, type Locale } from "@/lib/locale";

/* Gap S8 (it ends with krizaka-internal#8094): `ErrorPage` is written around a bird and draws its code as a large outline, centred.
   Here it has no bird, the code is a small figure in ink above the title, and the block starts on the frame's left edge
   (`.lib-missing`, globals.css). */
export default function Missing({ locale }: Readonly<{ locale: Locale }>) {
  const { title, body, back } = getDictionary(locale).notFound;
  return (
    <ErrorPage
      className="lib-missing"
      code="404"
      title={title}
      text={body}
      actions={
        <Button asChild variant="primary" size="lg" className="mt-4">
          <a href={homePath(locale)}>{back}</a>
        </Button>
      }
    />
  );
}
