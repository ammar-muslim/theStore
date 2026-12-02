import StoreLayout from "./(store)/layout";
import HomePage from "./(store)/HomePage";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <StoreLayout>
      <HomePage />
    </StoreLayout>
  );
}
