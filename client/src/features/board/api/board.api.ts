import type { Board } from '../../../types/api';
import { request } from '../../../lib/http';

export const getBoard = () => request<Board>('/api/board');
