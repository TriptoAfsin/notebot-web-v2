import AppLink from "@/components/atoms/links/app-link";
import StatusScreen from "@/components/molecules/status-screen";
import { Button } from "@/components/ui/button";
import { APP_PATHS } from "@/constants/path-config";

export default function NotFoundPage() {
  return (
    <StatusScreen
      fullPage
      mood="lost"
      title="There’s no page here"
      hint="The link may be old or mistyped. Your notes are still where they were."
    >
      <Button asChild size="lg">
        <AppLink to={APP_PATHS.HOME}>Go to Home</AppLink>
      </Button>
      <Button asChild size="lg" variant="outline">
        <AppLink to={APP_PATHS.NOTES}>Browse notes</AppLink>
      </Button>
    </StatusScreen>
  );
}
