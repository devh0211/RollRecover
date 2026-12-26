import type { Board } from '../types/api';
import { request } from './http';

export const getBoard = () => request<Board>('/api/board');