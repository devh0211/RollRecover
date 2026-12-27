import type { Board } from '../types/api';
import { BookingsView } from '../features/bookings';

export default function BookingsPage({ board }: { board: Board }) {
  return <BookingsView board={board} />;
}
