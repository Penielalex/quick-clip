import Header from "@/components/Header";
import Clipboard from "@/components/Clipboard";

type RoomPageProps = {
  params: Promise<{ room: string }>;
};

export default async function RoomPage({ params }: RoomPageProps) {
  const { room: rawRoom } = await params;
  const room = decodeURIComponent(rawRoom);

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Header roomName={room} />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-6 sm:px-6">
        <Clipboard room={room} />
      </main>
    </div>
  );
}
